import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  CalendarCheck2,
  Fuel,
  Gauge,
  IndianRupee,
  Power,
  Users,
} from 'lucide-react'
import OwnerLayout from '../../components/OwnerLayout'
import { loadOwnerWorkers } from '../../data/ownerData'
import {
  formatShortOrderId,
  loadOwnerOrders,
} from '../../utils/bookingStore'
import {
  getOwnerFuelAvailable,
  getOwnerFuelPrice,
  getOwnerStationOnline,
  getStationTankStock,
} from '../../utils/stationStatusStore'

export default function OwnerDashboardPage() {
  const navigate = useNavigate()
  const [orders, setOrders] = useState(loadOwnerOrders)
  const [workerCount, setWorkerCount] = useState(() => loadOwnerWorkers().length)
  const [fuelAvailable, setFuelAvailable] = useState(getOwnerFuelAvailable)
  const [stationOnline, setStationOnline] = useState(getOwnerStationOnline)
  const [fuelPrice, setFuelPrice] = useState(getOwnerFuelPrice)
  const [tankStock, setTankStock] = useState(getStationTankStock)

  useEffect(() => {
    const syncData = () => {
      setOrders(loadOwnerOrders())
      setWorkerCount(loadOwnerWorkers().length)
      setFuelAvailable(getOwnerFuelAvailable())
      setStationOnline(getOwnerStationOnline())
      setFuelPrice(getOwnerFuelPrice())
      setTankStock(getStationTankStock())
    }
    syncData()

    window.addEventListener('cng-bookings-updated', syncData)
    window.addEventListener('cng-workers-updated', syncData)
    window.addEventListener('cng-station-status-updated', syncData)
    window.addEventListener('storage', syncData)
    return () => {
      window.removeEventListener('cng-bookings-updated', syncData)
      window.removeEventListener('cng-workers-updated', syncData)
      window.removeEventListener('cng-station-status-updated', syncData)
      window.removeEventListener('storage', syncData)
    }
  }, [])

  const totalBookings = orders.length
  const filledOrders = useMemo(
    () =>
      orders.filter(
        (b) => b.status === 'CNG Filled' || b.status === 'Completed'
      ),
    [orders]
  )
  const placedCount = useMemo(
    () => orders.filter((b) => b.status === 'Placed').length,
    [orders]
  )
  const cancelledCount = useMemo(
    () => orders.filter((b) => b.status === 'Cancelled').length,
    [orders]
  )

  const totalRevenue = filledOrders.reduce(
    (sum, b) => sum + Number(b.amount || 0),
    0
  )

  const tankPercent =
    tankStock.capacityKg > 0
      ? Math.min(
          100,
          Math.round((tankStock.remainingKg / tankStock.capacityKg) * 100)
        )
      : 0
  const isLowFuel = tankPercent < 20

  return (
    <OwnerLayout>
      {/* Header Row + Live Station Status Quick Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 sm:mb-6">
        <h1 className="text-[20px] sm:text-[22px] font-bold text-[#1F2937]">
          Dashboard Overview
        </h1>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/owner/update/status')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold border cursor-pointer transition ${
              stationOnline
                ? 'bg-[#EAF9F1] border-[#2FB974]/30 text-[#1F7A4F]'
                : 'bg-red-50 border-red-200 text-[#D9433D]'
            }`}
          >
            <Power size={13} />
            <span>Station: {stationOnline ? 'Online' : 'Offline'}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/owner/update/fuel')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold border cursor-pointer transition ${
              fuelAvailable
                ? 'bg-[#EAF9F1] border-[#2FB974]/30 text-[#1F7A4F]'
                : 'bg-amber-50 border-amber-200 text-amber-700'
            }`}
          >
            <Fuel size={13} />
            <span>Fuel: {fuelAvailable ? 'Available' : 'Unavailable'}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/owner/update/pricing')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[12px] font-semibold bg-blue-50 border border-blue-200 text-[#1677FF] cursor-pointer transition"
          >
            <span>Price: ₹{fuelPrice}/kg</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-5 mb-5 sm:mb-6">
        <div className="bg-white rounded-[12px] px-4 py-4 sm:px-6 sm:py-5 shadow-[0_2px_12px_rgba(15,23,42,0.05)] border border-[#EEF0F4] flex items-center justify-between">
          <div>
            <p className="text-[13.5px] font-medium text-[#4B5563]">
              Total Bookings
            </p>
            <p className="text-[26px] font-bold text-[#2563EB] mt-1">
              {totalBookings}
            </p>
          </div>
          <span className="w-11 h-11 rounded-[10px] bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
            <CalendarCheck2 size={21} />
          </span>
        </div>

        <div className="bg-white rounded-[12px] px-4 py-4 sm:px-6 sm:py-5 shadow-[0_2px_12px_rgba(15,23,42,0.05)] border border-[#EEF0F4] flex items-center justify-between">
          <div>
            <p className="text-[13.5px] font-medium text-[#4B5563]">
              Available Workers
            </p>
            <p className="text-[26px] font-bold text-[#D97706] mt-1">
              {workerCount}
            </p>
          </div>
          <span className="w-11 h-11 rounded-[10px] bg-amber-50 text-[#D97706] flex items-center justify-center shrink-0">
            <Users size={21} />
          </span>
        </div>

        <div className="bg-white rounded-[12px] px-4 py-4 sm:px-6 sm:py-5 shadow-[0_2px_12px_rgba(15,23,42,0.05)] border border-[#EEF0F4] flex items-center justify-between">
          <div>
            <p className="text-[13.5px] font-medium text-[#4B5563]">Revenue</p>
            <p className="text-[26px] font-bold text-[#5B5CE6] mt-1">
              ₹{totalRevenue}
            </p>
          </div>
          <span className="w-11 h-11 rounded-[10px] bg-indigo-50 text-[#5B5CE6] flex items-center justify-center shrink-0">
            <IndianRupee size={21} />
          </span>
        </div>
      </div>

      {/* Analytics Row: Tank Stock & Order/Slot Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
        {/* CNG Tank Stock & Dispensed Summary */}
        <div className="bg-white rounded-[12px] px-6 py-5 shadow-[0_2px_12px_rgba(15,23,42,0.05)] border border-[#EEF0F4]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Gauge size={18} className="text-[#2FB974]" />
              <h2 className="text-[15.5px] font-bold text-[#1F2937]">
                CNG Tank Stock &amp; Dispensed
              </h2>
            </div>
            {isLowFuel && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold bg-red-50 text-[#DC2626]">
                <AlertTriangle size={12} />
                Low Stock
              </span>
            )}
          </div>

          <div className="flex items-baseline justify-between text-[13.5px] mb-2">
            <span className="text-[#4B5563]">
              Remaining:{' '}
              <strong className="text-[#111827]">
                {tankStock.remainingKg} / {tankStock.capacityKg} kg
              </strong>
            </span>
            <span
              className={`font-bold ${
                isLowFuel ? 'text-[#DC2626]' : 'text-[#2FB974]'
              }`}
            >
              {tankPercent}%
            </span>
          </div>

          <div className="w-full h-2.5 rounded-full bg-[#F3F4F6] overflow-hidden mb-3">
            <div
              style={{ width: `${tankPercent}%` }}
              className={`h-full rounded-full transition-all ${
                isLowFuel ? 'bg-[#EF4444]' : 'bg-[#2FB974]'
              }`}
            />
          </div>

          <div className="flex items-center justify-between text-[12.5px] text-[#6B7280]">
            <span>
              Used CNG:{' '}
              <strong className="text-[#111827]">{tankStock.usedKg} kg</strong>
            </span>
            <button
              type="button"
              onClick={() => navigate('/owner/update/fuel')}
              className="font-semibold text-[#1677FF] hover:underline bg-transparent border-0 p-0 cursor-pointer"
            >
              Manage Tank →
            </button>
          </div>
        </div>

        {/* Order Breakdown */}
        <div className="bg-white rounded-[12px] px-6 py-5 shadow-[0_2px_12px_rgba(15,23,42,0.05)] border border-[#EEF0F4] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15.5px] font-bold text-[#1F2937]">
                Order Breakdown
              </h2>
              <button
                type="button"
                onClick={() => navigate('/owner/analytics')}
                className="text-[12.5px] font-semibold text-[#1677FF] hover:underline bg-transparent border-0 p-0 cursor-pointer"
              >
                View Analytics →
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-[8px] bg-[#EAF9F1] px-3 py-2.5 text-center">
                <p className="text-[11px] font-semibold text-[#1F7A4F]">CNG Filled</p>
                <p className="text-[18px] font-bold text-[#1F7A4F]">
                  {filledOrders.length}
                </p>
              </div>
              <div className="rounded-[8px] bg-amber-50 px-3 py-2.5 text-center">
                <p className="text-[11px] font-semibold text-amber-700">Placed</p>
                <p className="text-[18px] font-bold text-amber-700">{placedCount}</p>
              </div>
              <div className="rounded-[8px] bg-[#F3F4F6] px-3 py-2.5 text-center">
                <p className="text-[11px] font-semibold text-[#4B5563]">Cancelled</p>
                <p className="text-[18px] font-bold text-[#4B5563]">
                  {cancelledCount}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Latest Bookings */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[20px] font-bold text-[#1F2937]">Latest Bookings</h2>
        {orders.length > 0 && (
          <button
            type="button"
            onClick={() => navigate('/owner/orders')}
            className="text-[13px] font-semibold text-[#2FB974] hover:underline bg-transparent border-0 p-0 cursor-pointer"
          >
            View All Orders →
          </button>
        )}
      </div>

      <div className="bg-white rounded-[12px] shadow-[0_2px_12px_rgba(15,23,42,0.05)] border border-[#EEF0F4] overflow-hidden">
        {orders.length === 0 ? (
          <p className="py-8 text-center text-[13.5px] text-[#9CA3AF]">
            No bookings yet.
          </p>
        ) : (
          <>
            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-[#F1F3F5]">
              {orders.map((booking) => {
                const isFilled =
                  booking.status === 'CNG Filled' ||
                  booking.status === 'Completed'
                const isCancelled = booking.status === 'Cancelled'
                const vehicleLabel = booking.vehicleNumber
                  ? `${booking.vehicleNumber}${booking.vehicleName ? ` (${booking.vehicleName})` : ''}`
                  : '—'
                return (
                  <div key={booking.id} className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13.5px] font-semibold text-[#111827] truncate">
                        by {booking.userName}
                      </span>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold shrink-0 ${
                          isFilled
                            ? 'bg-[#EAF9F1] text-[#1F7A4F]'
                            : isCancelled
                              ? 'bg-neutral-200 text-[#4B5563]'
                              : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {booking.status}
                      </span>
                    </div>
                    <p className="text-[12.5px] font-medium text-[#2563EB] truncate">
                      {vehicleLabel}
                    </p>
                    <div className="flex items-center justify-between text-[13px] pt-0.5">
                      <span className="font-bold text-[#111827]">
                        ₹{booking.amount}
                      </span>
                      <span className="text-[12px] font-medium text-[#9CA3AF]">
                        {formatShortOrderId(booking.id)}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Laptop / Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <div className="min-w-[650px]">
                <div className="grid grid-cols-[1.2fr_1.3fr_0.75fr_0.9fr_0.9fr] gap-3 px-6 py-3 bg-[#F9FAFB] border-b border-[#EEF0F4] text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                  <span>Customer</span>
                  <span>Vehicle</span>
                  <span>Amount</span>
                  <span>Status</span>
                  <span className="text-right">Order ID</span>
                </div>

                <div className="divide-y divide-[#F1F3F5]">
                  {orders.map((booking) => {
                    const isFilled =
                      booking.status === 'CNG Filled' ||
                      booking.status === 'Completed'
                    const isCancelled = booking.status === 'Cancelled'
                    const vehicleLabel = booking.vehicleNumber
                      ? `${booking.vehicleNumber}${booking.vehicleName ? ` (${booking.vehicleName})` : ''}`
                      : '—'
                    return (
                      <div
                        key={booking.id}
                        className="grid grid-cols-[1.2fr_1.3fr_0.75fr_0.9fr_0.9fr] items-center gap-3 px-6 py-3.5 text-[13.5px] hover:bg-[#FAFBFC] transition-colors"
                      >
                        <span className="text-[#374151] font-medium truncate">
                          by {booking.userName}
                        </span>
                        <span className="text-[13px] font-medium text-[#2563EB] truncate">
                          {vehicleLabel}
                        </span>
                        <span className="font-bold text-[#111827]">
                          ₹{booking.amount}
                        </span>
                        <span>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-semibold ${
                              isFilled
                                ? 'bg-[#EAF9F1] text-[#1F7A4F]'
                                : isCancelled
                                  ? 'bg-neutral-200 text-[#4B5563]'
                                  : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {booking.status}
                          </span>
                        </span>
                        <span className="text-[12.5px] font-medium text-[#9CA3AF] text-right truncate">
                          {formatShortOrderId(booking.id)}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </OwnerLayout>
  )
}
