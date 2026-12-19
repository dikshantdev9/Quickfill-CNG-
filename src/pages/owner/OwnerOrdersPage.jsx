import React, { useEffect, useMemo, useState } from 'react'
import { Download, Search } from 'lucide-react'
import OwnerLayout from '../../components/OwnerLayout'
import {
  formatShortOrderId,
  loadOwnerOrders,
} from '../../utils/bookingStore'

const STATUS_FILTERS = ['All', 'Placed', 'CNG Filled', 'Cancelled']

export default function OwnerOrdersPage() {
  const [orders, setOrders] = useState(loadOwnerOrders)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  useEffect(() => {
    const syncOrders = () => setOrders(loadOwnerOrders())
    syncOrders()

    window.addEventListener('cng-bookings-updated', syncOrders)
    window.addEventListener('storage', syncOrders)
    return () => {
      window.removeEventListener('cng-bookings-updated', syncOrders)
      window.removeEventListener('storage', syncOrders)
    }
  }, [])

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === 'All' ||
        order.status === statusFilter ||
        (statusFilter === 'CNG Filled' && order.status === 'Completed')

      if (!matchesStatus) return false
      if (!q) return true

      return (
        order.id.toLowerCase().includes(q) ||
        order.userName.toLowerCase().includes(q) ||
        (order.vehicleNumber || '').toLowerCase().includes(q) ||
        (order.vehicleName || '').toLowerCase().includes(q) ||
        order.stationName.toLowerCase().includes(q) ||
        order.status.toLowerCase().includes(q) ||
        String(order.amount).includes(q)
      )
    })
  }, [orders, searchQuery, statusFilter])

  const handleExportCsv = () => {
    const headers = [
      'Order ID',
      'User Name',
      'Vehicle',
      'Station Name',
      'Slot Start',
      'Slot End',
      'Amount',
      'Status',
    ]
    const escapeCell = (val) =>
      `"${String(val ?? '').replace(/"/g, '""')}"`

    const rows = filteredOrders.map((o) =>
      [
        formatShortOrderId(o.id),
        o.userName,
        o.vehicleNumber ? `${o.vehicleNumber} ${o.vehicleName || ''}`.trim() : '',
        o.stationName,
        o.slotStart,
        o.slotEnd,
        o.amount,
        o.status,
      ]
        .map(escapeCell)
        .join(',')
    )

    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'quickfill-orders.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <OwnerLayout>
      <div className="-m-3.5 sm:-m-5 md:-m-8 min-h-full flex flex-col">
        {/* Top White Page Title Strip */}
        <div className="bg-white border-b border-[#EEF0F4] px-4 sm:px-6 md:px-8 py-3.5 sm:py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h1 className="text-[21px] font-bold text-[#111827]">Order</h1>
            <span className="text-[12.5px] font-semibold bg-[#F3F6FA] text-[#4B5563] px-3 py-1 rounded-full">
              {filteredOrders.length}{' '}
              {filteredOrders.length === 1 ? 'Order' : 'Orders'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredOrders.length === 0}
            className="inline-flex items-center gap-1.5 h-[36px] px-3.5 rounded-[8px] border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] disabled:opacity-50 text-[#374151] text-[13px] font-medium cursor-pointer transition-colors"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
        </div>

        {/* Orders Table Card */}
        <div className="p-3.5 sm:p-5 md:p-6">
          <div className="bg-white rounded-[12px] shadow-[0_2px_12px_rgba(15,23,42,0.04)] border border-[#EEF0F4] p-4 sm:p-5 md:p-6">
            {/* Search & Status Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div className="relative w-full md:max-w-[280px]">
                <Search
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF] pointer-events-none"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search..."
                  aria-label="Search orders"
                  className="w-full h-[38px] rounded-[8px] border border-[#E5E7EB] pl-9 pr-3.5 text-[13.5px] text-[#374151] placeholder:text-[#9CA3AF] focus:border-[#2FB974] focus:outline-none transition-colors"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {STATUS_FILTERS.map((status) => {
                  const active = statusFilter === status
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`px-3 py-1.5 rounded-full text-[12.5px] font-semibold border cursor-pointer transition ${
                        active
                          ? 'bg-[#2FB974] border-[#2FB974] text-white'
                          : 'bg-white border-[#E5E7EB] text-[#4B5563] hover:border-[#2FB974]'
                      }`}
                    >
                      {status}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Mobile Cards View */}
            <div className="md:hidden divide-y divide-[#F1F3F5]">
              {filteredOrders.length === 0 ? (
                <p className="py-8 text-center text-[13.5px] text-[#9CA3AF]">
                  No orders found.
                </p>
              ) : (
                filteredOrders.map((order) => {
                  const isFilled =
                    order.status === 'CNG Filled' ||
                    order.status === 'Completed'
                  const isCancelled = order.status === 'Cancelled'
                  const vehicleLabel = order.vehicleNumber
                    ? `${order.vehicleNumber}${order.vehicleName ? ` (${order.vehicleName})` : ''}`
                    : '—'
                  return (
                    <div key={order.id} className="py-3.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13.5px] font-bold text-[#111827]">
                          {formatShortOrderId(order.id)}
                        </span>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold ${
                            isFilled
                              ? 'bg-[#EAF9F1] text-[#1F7A4F]'
                              : isCancelled
                                ? 'bg-neutral-200 text-[#4B5563]'
                                : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="text-[13px] font-medium text-[#374151]">
                        {order.userName} •{' '}
                        <span className="text-[#2563EB]">{vehicleLabel}</span>
                      </p>
                      <p className="text-[12px] text-[#6B7280] leading-snug">
                        {order.stationName}
                      </p>
                      <div className="flex items-center justify-between text-[12.5px] pt-0.5">
                        <span className="text-[#6B7280]">
                          Slot: {order.slotStart} - {order.slotEnd}
                        </span>
                        <span className="font-bold text-[#111827]">
                          ₹{order.amount}
                        </span>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* Laptop / Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[780px] text-left border-collapse">
                <thead>
                  <tr className="bg-[#F9FAFB] text-[11px] font-bold uppercase tracking-wider text-[#374151]">
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-4">User Name</th>
                    <th className="py-3 px-4">Vehicle</th>
                    <th className="py-3 px-4">Station Name</th>
                    <th className="py-3 px-4">Slot Start Time</th>
                    <th className="py-3 px-4">Slot End Time</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F3F5] text-[13px] text-[#4B5563]">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-[#9CA3AF]">
                        No orders found.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => {
                      const isFilled =
                        order.status === 'CNG Filled' ||
                        order.status === 'Completed'
                      const isCancelled = order.status === 'Cancelled'
                      const vehicleLabel = order.vehicleNumber
                        ? `${order.vehicleNumber}${order.vehicleName ? ` (${order.vehicleName})` : ''}`
                        : '—'
                      return (
                        <tr key={order.id} className="hover:bg-[#FAFBFC] transition-colors">
                          <td className="py-4 px-4 whitespace-nowrap font-semibold text-[#111827]">
                            {formatShortOrderId(order.id)}
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap">{order.userName}</td>
                          <td className="py-4 px-4 whitespace-nowrap font-medium text-[#2563EB]">
                            {vehicleLabel}
                          </td>
                          <td className="py-4 px-4 max-w-[230px] leading-[1.4]">
                            {order.stationName}
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap">{order.slotStart}</td>
                          <td className="py-4 px-4 whitespace-nowrap">{order.slotEnd}</td>
                          <td className="py-4 px-4 whitespace-nowrap font-semibold text-[#111827]">
                            ₹{order.amount}
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-semibold ${
                                isFilled
                                  ? 'bg-[#EAF9F1] text-[#1F7A4F]'
                                  : isCancelled
                                    ? 'bg-neutral-200 text-[#4B5563]'
                                    : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </OwnerLayout>
  )
}
