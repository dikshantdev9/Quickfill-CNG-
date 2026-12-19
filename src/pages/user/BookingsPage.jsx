import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Printer, Receipt, RotateCcw, XCircle } from 'lucide-react'
import MobileShell from '../../components/MobileShell'
import { BackHeader } from '../../components/PageChrome'
import BookingQrCode from '../../components/BookingQrCode'
import {
  buildBookingQrPayload,
  cancelUserBooking,
  formatShortOrderId,
  loadUserBookings,
} from '../../utils/bookingStore'

export default function BookingsPage() {
  const navigate = useNavigate()
  const [bookings, setBookings] = useState(loadUserBookings)
  const [expandedQrId, setExpandedQrId] = useState(null)
  const [expandedReceiptId, setExpandedReceiptId] = useState(null)

  useEffect(() => {
    const syncBookings = () => setBookings(loadUserBookings())
    syncBookings()

    window.addEventListener('cng-bookings-updated', syncBookings)
    window.addEventListener('storage', syncBookings)
    return () => {
      window.removeEventListener('cng-bookings-updated', syncBookings)
      window.removeEventListener('storage', syncBookings)
    }
  }, [])

  return (
    <MobileShell className="!px-0 !pt-0 !pb-0">
      <div className="flex-1 overflow-y-auto bg-white pb-6">
        <BackHeader onBack={() => navigate('/settings')} label="Back to settings" />

        {/* Title */}
        <h1 className="px-7 pt-1 pb-3 text-[21px] font-bold text-[#2FB974]">
          Bookings
        </h1>

        {/* Bookings List */}
        {bookings.length === 0 ? (
          <div className="px-7 pt-10 text-center">
            <p className="text-[14.5px] text-[#6E6E73]">
              No bookings yet. Book a CNG slot from the map.
            </p>
          </div>
        ) : (
          <div className="px-4 space-y-3">
            {bookings.map((booking) => {
              const isFilled =
                booking.status === 'Completed' || booking.status === 'CNG Filled'
              const isCancelled = booking.status === 'Cancelled'
              const isQrExpanded = expandedQrId === booking.id
              const isReceiptExpanded = expandedReceiptId === booking.id
              const qrValue = booking.qrPayload || buildBookingQrPayload(booking)
              const estKg =
                booking.pricePerKg && Number(booking.pricePerKg) > 0
                  ? (Number(booking.amount) / Number(booking.pricePerKg)).toFixed(2)
                  : null

              const statusBadgeClass = isFilled
                ? 'bg-[#EAF9F1] text-[#1F7A4F]'
                : isCancelled
                  ? 'bg-neutral-200 text-[#4B5563]'
                  : 'bg-red-50 text-[#D9433D]'

              return (
                <div
                  key={booking.id}
                  className="bg-[#F5F6F7] border border-[#E5E5EA] rounded-[12px] px-4 py-3.5 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[13.5px] font-bold text-[#2FB974]">
                      {formatShortOrderId(booking.id)}
                    </p>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold ${statusBadgeClass}`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <p className="text-[14.5px] font-semibold text-[#1D1D1F] mt-1.5">
                    ₹ {booking.amount}{' '}
                    <span className="font-normal text-[#6E6E73]">
                      | Slot {booking.slot}
                    </span>
                  </p>

                  {booking.vehicleNumber && (
                    <p className="text-[12.5px] font-medium text-[#1677FF] mt-0.5">
                      {booking.vehicleNumber}
                      {booking.vehicleName ? ` (${booking.vehicleName})` : ''}
                    </p>
                  )}

                  <p className="text-[13.5px] leading-[1.4] text-[#2C2C2E] mt-1">
                    {booking.stationName} | {booking.stationAddress}
                  </p>

                  {/* Actions for Placed Bookings */}
                  {!isFilled && !isCancelled && (
                    <div className="mt-2.5 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => cancelUserBooking(booking.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-[12px] font-medium text-[#D9433D] bg-red-50 hover:bg-red-100 border border-red-200 cursor-pointer transition-colors"
                      >
                        <XCircle size={13} />
                        <span>Cancel</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedQrId(isQrExpanded ? null : booking.id)
                        }
                        className="px-3 py-1 rounded-[6px] text-[12.5px] font-semibold text-[#1677FF] bg-blue-50 hover:bg-blue-100 border border-blue-200 cursor-pointer transition-colors"
                      >
                        {isQrExpanded ? 'Hide QR' : 'Show QR'}
                      </button>
                    </div>
                  )}

                  {/* Actions for CNG Filled / Cancelled Bookings */}
                  {(isFilled || isCancelled) && (
                    <div className="mt-2.5 flex items-center justify-end gap-2">
                      {isFilled && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedReceiptId(
                              isReceiptExpanded ? null : booking.id
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-[12px] font-semibold text-[#1F7A4F] bg-[#EAF9F1] hover:bg-[#DCF4E7] border border-[#2FB974]/30 cursor-pointer transition-colors"
                        >
                          <Receipt size={13} />
                          <span>{isReceiptExpanded ? 'Hide Receipt' : 'Receipt'}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/station/${booking.stationId || 1}/book`)
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-[12px] font-semibold text-[#1677FF] bg-blue-50 hover:bg-blue-100 border border-blue-200 cursor-pointer transition-colors"
                      >
                        <RotateCcw size={13} />
                        <span>Book Again</span>
                      </button>
                    </div>
                  )}

                  {/* QR Drawer */}
                  {isQrExpanded && !isFilled && !isCancelled && (
                    <div className="mt-3 pt-3 border-t border-[#E5E7EB] text-center">
                      <BookingQrCode
                        value={qrValue}
                        bookingId={booking.id}
                        size={150}
                      />
                    </div>
                  )}

                  {/* Digital CNG Fill Receipt */}
                  {isReceiptExpanded && isFilled && (
                    <div className="mt-3 pt-3 border-t border-[#E5E7EB] bg-white rounded-[10px] p-3.5 text-[12.5px] space-y-1.5">
                      <div className="flex items-center justify-between border-b border-[#EEF0F4] pb-2 mb-2">
                        <span className="font-bold text-[#2FB974]">
                          QuickFill CNG Receipt
                        </span>
                        <span className="text-[#6E6E73]">
                          {booking.date || 'Verified'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6E6E73]">Booking ID</span>
                        <span className="font-semibold text-[#1D1D1F]">
                          {formatShortOrderId(booking.id)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#6E6E73]">Station</span>
                        <span className="font-medium text-[#1D1D1F] text-right max-w-[60%]">
                          {booking.stationName}
                        </span>
                      </div>
                      {booking.vehicleNumber && (
                        <div className="flex justify-between">
                          <span className="text-[#6E6E73]">Vehicle</span>
                          <span className="font-semibold text-[#1677FF]">
                            {booking.vehicleNumber}
                          </span>
                        </div>
                      )}
                      {estKg && (
                        <div className="flex justify-between">
                          <span className="text-[#6E6E73]">
                            Est. Qty (₹{booking.pricePerKg}/kg)
                          </span>
                          <span className="font-medium text-[#1D1D1F]">
                            {estKg} kg
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between pt-1 border-t border-[#EEF0F4]">
                        <span className="font-semibold text-[#1D1D1F]">
                          Paid via Wallet
                        </span>
                        <span className="font-bold text-[#2FB974]">
                          ₹ {booking.amount}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="mt-2 w-full h-[34px] rounded-[6px] border border-[#D1D5DB] bg-[#F9FAFB] hover:bg-neutral-100 text-[#374151] text-[12px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Printer size={13} />
                        <span>Print / Save PDF</span>
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </MobileShell>
  )
}
