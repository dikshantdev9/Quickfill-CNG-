import React, { useEffect, useMemo, useState } from 'react'
import { Activity, Search, Trash2, UserPlus } from 'lucide-react'
import OwnerLayout from '../../components/OwnerLayout'
import {
  loadOwnerWorkers,
  loadWorkerActivity,
  saveOwnerWorkers,
} from '../../data/ownerData'
import { formatShortOrderId } from '../../utils/bookingStore'

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}

export default function OwnerWorkersPage() {
  const [workers, setWorkers] = useState(loadOwnerWorkers)
  const [activity, setActivity] = useState(loadWorkerActivity)
  const [searchQuery, setSearchQuery] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [passcode, setPasscode] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const syncWorkers = () => {
      setWorkers(loadOwnerWorkers())
      setActivity(loadWorkerActivity())
    }
    syncWorkers()
    window.addEventListener('cng-workers-updated', syncWorkers)
    window.addEventListener('storage', syncWorkers)
    return () => {
      window.removeEventListener('cng-workers-updated', syncWorkers)
      window.removeEventListener('storage', syncWorkers)
    }
  }, [])

  const filteredWorkers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return workers
    return workers.filter(
      (w) =>
        w.name.toLowerCase().includes(q) ||
        w.phone.toLowerCase().includes(q) ||
        w.passcode.toLowerCase().includes(q)
    )
  }, [workers, searchQuery])

  const handleAddWorker = (e) => {
    e.preventDefault()
    const cleanName = name.trim()
    const cleanPhone = phone.replace(/\D/g, '').slice(-10)
    const cleanPasscode = passcode.replace(/\D/g, '').slice(0, 4)

    if (!cleanName || cleanPhone.length < 10 || cleanPasscode.length < 4) {
      setError('Enter worker name, 10-digit phone number, and 4-digit passcode.')
      return
    }

    const nextWorkers = [
      ...workers,
      {
        id: `WK-${Date.now().toString().slice(-6)}`,
        name: cleanName,
        phone: cleanPhone,
        passcode: cleanPasscode,
        qrScans: 0,
        revenueCollected: 0,
      },
    ]

    setWorkers(nextWorkers)
    saveOwnerWorkers(nextWorkers)
    setName('')
    setPhone('')
    setPasscode('')
    setError('')
    setShowAddModal(false)
  }

  const handleRemoveWorker = (workerId) => {
    const nextWorkers = workers.filter((w) => w.id !== workerId)
    setWorkers(nextWorkers)
    saveOwnerWorkers(nextWorkers)
  }

  return (
    <OwnerLayout>
      <div className="-m-3.5 sm:-m-5 md:-m-8 min-h-full flex flex-col">
        {/* Top White Centered Header Strip */}
        <div className="bg-white border-b border-[#EEF0F4] px-4 sm:px-6 md:px-8 py-3.5 sm:py-4 flex items-center justify-between gap-2">
          <span className="hidden sm:inline-block w-[76px]" />
          <h1 className="text-[19px] sm:text-[21px] font-bold text-[#111827] sm:text-center">
            Worker Management
          </h1>
          <span className="text-[12px] sm:text-[12.5px] font-semibold bg-[#F3F6FA] text-[#4B5563] px-3 py-1 rounded-full shrink-0">
            {filteredWorkers.length}{' '}
            {filteredWorkers.length === 1 ? 'Worker' : 'Workers'}
          </span>
        </div>

        {/* Worker Table Card */}
        <div className="p-3.5 sm:p-5 md:p-6 space-y-5 sm:space-y-6">
          <div className="bg-white rounded-[12px] shadow-[0_2px_12px_rgba(15,23,42,0.04)] border border-[#EEF0F4] p-4 sm:p-5 md:p-6">
            {/* Search & Add Worker Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div className="relative flex-1 min-w-[170px] sm:max-w-[270px]">
                <Search
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF] pointer-events-none"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search..."
                  aria-label="Search workers"
                  className="w-full h-[38px] rounded-[8px] border border-[#E5E7EB] pl-9 pr-3.5 text-[13.5px] text-[#374151] placeholder:text-[#9CA3AF] focus:border-[#16A34A] focus:outline-none transition-colors"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowAddModal(true)
                  setError('')
                }}
                className="h-[38px] px-4 rounded-[8px] bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.98] text-white text-[13.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer border-0 transition"
              >
                <UserPlus size={15} />
                <span>Add Worker</span>
              </button>
            </div>

            {/* Mobile Worker Cards */}
            <div className="md:hidden divide-y divide-[#F1F3F5]">
              {filteredWorkers.length === 0 ? (
                <p className="py-8 text-center text-[13.5px] text-[#9CA3AF]">
                  No matching workers found.
                </p>
              ) : (
                filteredWorkers.map((worker) => (
                  <div key={worker.id} className="py-3.5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[14.5px] font-semibold text-[#111827]">
                          {worker.name}
                        </p>
                        <p className="text-[12.5px] text-[#6B7280] mt-0.5">
                          {worker.phone} • PIN: {worker.passcode}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveWorker(worker.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-[12px] font-medium text-[#DC2626] bg-red-50 hover:bg-red-100 border border-red-200 cursor-pointer transition-colors shrink-0"
                      >
                        <Trash2 size={12} />
                        <span>Remove</span>
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-semibold bg-[#EAF9F1] text-[#1F7A4F]">
                        {worker.qrScans ?? 0} QR Scans
                      </span>
                      <span className="font-semibold text-[#111827]">
                        Revenue: ₹{worker.revenueCollected ?? 0}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Laptop / Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full min-w-[700px] text-left border-collapse">
                <thead>
                  <tr className="bg-[#F9FAFB] text-[11px] font-bold uppercase tracking-wider text-[#374151]">
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Phone Number</th>
                    <th className="py-3 px-4">Passcode</th>
                    <th className="py-3 px-4">QR Scans</th>
                    <th className="py-3 px-4">Revenue</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F3F5] text-[13.5px] text-[#4B5563]">
                  {filteredWorkers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-[#9CA3AF]">
                        No matching workers found.
                      </td>
                    </tr>
                  ) : (
                    filteredWorkers.map((worker) => (
                      <tr key={worker.id} className="hover:bg-[#FAFBFC] transition-colors">
                        <td className="py-4 px-4 font-medium">{worker.name}</td>
                        <td className="py-4 px-4">{worker.phone}</td>
                        <td className="py-4 px-4">{worker.passcode}</td>
                        <td className="py-4 px-4">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[12.5px] font-semibold bg-[#EAF9F1] text-[#1F7A4F]">
                            {worker.qrScans ?? 0}
                          </span>
                        </td>
                        <td className="py-4 px-4 font-semibold text-[#111827]">
                          ₹{worker.revenueCollected ?? 0}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveWorker(worker.id)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-[6px] text-[12.5px] font-medium text-[#DC2626] bg-red-50 hover:bg-red-100 border border-red-200 cursor-pointer transition-colors"
                          >
                            <Trash2 size={13} />
                            <span>Remove</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Worker Fill Activity Log */}
          <div className="bg-white rounded-[12px] shadow-[0_2px_12px_rgba(15,23,42,0.04)] border border-[#EEF0F4] p-5 md:p-6">
            <div className="flex items-center gap-2 mb-4">
              <Activity size={18} className="text-[#2FB974]" />
              <h2 className="text-[16px] font-bold text-[#111827]">
                Recent Worker Fill Activity
              </h2>
            </div>

            {activity.length === 0 ? (
              <p className="py-4 text-center text-[13px] text-[#9CA3AF]">
                No verified QR fills recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-[#F1F3F5]">
                {activity.slice(0, 10).map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-2 text-[13px]"
                  >
                    <div>
                      <span className="font-semibold text-[#111827]">
                        {item.workerName}
                      </span>{' '}
                      <span className="text-[#4B5563]">filled CNG for</span>{' '}
                      <span className="font-medium text-[#2563EB]">
                        {item.vehicleNumber || item.customer}
                      </span>{' '}
                      <span className="text-[#9CA3AF]">
                        ({formatShortOrderId(item.bookingId)})
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-[#2FB974]">
                        ₹{item.amount}
                      </span>
                      <span className="text-[12px] text-[#9CA3AF]">
                        {formatTime(item.filledAt)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Worker Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/35 flex items-center justify-center p-4">
          <div className="w-full max-w-[390px] bg-white rounded-[12px] shadow-xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-[18px] font-bold text-[#111827]">Add Worker</h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setShowAddModal(false)}
                className="text-[#6B7280] hover:text-[#111827] bg-transparent border-0 text-[18px] leading-none cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddWorker} className="space-y-4">
              <div>
                <label
                  htmlFor="worker-name"
                  className="block text-[13px] font-semibold text-[#1F2937] mb-1.5"
                >
                  Name
                </label>
                <input
                  id="worker-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    if (error) setError('')
                  }}
                  placeholder="Enter worker name"
                  className="w-full h-[40px] rounded-[6px] border border-[#D1D5DB] px-3 text-[14px] text-[#111827] focus:border-[#16A34A] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="worker-phone"
                  className="block text-[13px] font-semibold text-[#1F2937] mb-1.5"
                >
                  Phone Number
                </label>
                <input
                  id="worker-phone"
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value)
                    if (error) setError('')
                  }}
                  placeholder="9876543210"
                  className="w-full h-[40px] rounded-[6px] border border-[#D1D5DB] px-3 text-[14px] text-[#111827] focus:border-[#16A34A] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="worker-passcode"
                  className="block text-[13px] font-semibold text-[#1F2937] mb-1.5"
                >
                  4-Digit Passcode
                </label>
                <input
                  id="worker-passcode"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={passcode}
                  onChange={(e) => {
                    setPasscode(e.target.value.replace(/\D/g, '').slice(0, 4))
                    if (error) setError('')
                  }}
                  placeholder="1234"
                  className="w-full h-[40px] rounded-[6px] border border-[#D1D5DB] px-3 text-[14px] text-[#111827] focus:border-[#16A34A] focus:outline-none"
                />
              </div>

              {error && <p className="text-[12.5px] text-[#D9433D]">{error}</p>}

              <div className="pt-2 flex items-center gap-2.5">
                <button
                  type="submit"
                  className="flex-1 h-[40px] rounded-[6px] bg-[#16A34A] hover:bg-[#15803D] text-white text-[14px] font-medium cursor-pointer border-0"
                >
                  Save Worker
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="h-[40px] px-4 rounded-[6px] border border-[#D1D5DB] bg-white text-[#374151] text-[14px] font-medium cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </OwnerLayout>
  )
}
