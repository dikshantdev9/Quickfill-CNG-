import React, { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import MobileShell from '../../components/MobileShell'
import { BackHeader, BottomActionBar } from '../../components/PageChrome'
import BookingQrCode from '../../components/BookingQrCode'
import { getAllCngStations } from '../../data/cngStations'
import { getActiveUserProfile } from '../../utils/authStorage'
import {
  createSlotBooking,
  loadWalletBalance,
} from '../../utils/bookingStore'
import {
  getStationLiveState,
  getStationTankStock,
} from '../../utils/stationStatusStore'
import { loadStoredVehicles } from './VehiclesPage'

const FILLING_SLOTS = [
  { label: '06:00 AM - 07:00 AM', short: '06-07' },
  { label: '07:00 AM - 08:00 AM', short: '07-08' },
  { label: '08:00 AM - 09:00 AM', short: '08-09' },
  { label: '09:00 AM - 10:00 AM', short: '09-10' },
  { label: '10:00 AM - 11:00 AM', short: '10-11' },
  { label: '11:00 AM - 12:00 PM', short: '11-12' },
  { label: '12:00 PM - 01:00 PM', short: '12-13' },
  { label: '02:00 PM - 03:00 PM', short: '14-15' },
  { label: '04:00 PM - 05:00 PM', short: '16-17' },
  { label: '06:00 PM - 07:00 PM', short: '18-19' },
  { label: '08:00 PM - 09:00 PM', short: '20-21' },
  { label: '10:00 PM - 11:00 PM', short: '22-23' },
]

function getTodayIso() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function formatDisplayDate(isoDate) {
  if (!isoDate) return ''
  const [y, m, d] = isoDate.split('-').map(Number)
  const dateObj = new Date(y, m - 1, d)
  return dateObj.toDateString()
}

export default function BookSlotPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const dateInputRef = useRef(null)

  const allStations = getAllCngStations()
  const baseStation =
    location.state?.station ||
    allStations.find((s) => String(s.id) === String(id)) ||
    allStations[0]

  const [station, setStation] = useState(() => getStationLiveState(baseStation))
  const [vehicles] = useState(loadStoredVehicles)
  const [selectedVehicleId, setSelectedVehicleId] = useState(
    () => loadStoredVehicles()[0]?.id || ''
  )
  const [selectedSlot, setSelectedSlot] = useState('')
  const [amount, setAmount] = useState('')
  const [fillKg, setFillKg] = useState('')
  const [fillDate, setFillDate] = useState(getTodayIso)
  const [error, setError] = useState('')
  const [insufficientWallet, setInsufficientWallet] = useState(false)
  const [bookedSlot, setBookedSlot] = useState(null)

  useEffect(() => {
    const syncStation = () => setStation(getStationLiveState(baseStation))
    syncStation()
    window.addEventListener('cng-station-status-updated', syncStation)
    window.addEventListener('storage', syncStation)
    return () => {
      window.removeEventListener('cng-station-status-updated', syncStation)
      window.removeEventListener('storage', syncStation)
    }
  }, [baseStation])

  const handleOpenDatePicker = () => {
    if (!dateInputRef.current) return
    if (typeof dateInputRef.current.showPicker === 'function') {
      dateInputRef.current.showPicker()
    } else {
      dateInputRef.current.focus()
      dateInputRef.current.click()
    }
  }

  const handleBookSlot = (e) => {
    e.preventDefault()

    const latestStation = getStationLiveState(baseStation)
    setStation(latestStation)

    if (!latestStation.stationOnline) {
      setInsufficientWallet(false)
      setError('Station is Offline. Cannot book a slot while this station is offline.')
      return
    }

    if (!latestStation.fuelAvailable) {
      setInsufficientWallet(false)
      setError('Fuel Unavailable. CNG is currently unavailable at this station.')
      return
    }

    if (!selectedSlot) {
      setInsufficientWallet(false)
      setError('Please select a filling slot.')
      return
    }
    const requestedAmount = Number(amount)
    if (!amount.trim() || !Number.isFinite(requestedAmount) || requestedAmount <= 0) {
      setInsufficientWallet(false)
      setError('Please enter a valid CNG fill amount or quantity in kg.')
      return
    }

    const tankStock = getStationTankStock()
    const explicitKg = Number(fillKg)
    const requestedKg =
      Number.isFinite(explicitKg) && explicitKg > 0
        ? explicitKg
        : latestStation.price > 0
          ? Number((requestedAmount / latestStation.price).toFixed(2))
          : 0
    if (requestedKg > tankStock.remainingKg) {
      setInsufficientWallet(false)
      setError(
        `Only ${tankStock.remainingKg} kg CNG remaining at this station (Requested: ${requestedKg} kg).`
      )
      return
    }

    const walletBalance = loadWalletBalance()
    if (requestedAmount > walletBalance) {
      setInsufficientWallet(true)
      setError(
        `Wallet balance is insufficient (Available: ₹${walletBalance}, Required: ₹${requestedAmount}). CNG cannot get filled. Please top up wallet.`
      )
      return
    }

    const activeUser = getActiveUserProfile()
    const chosenVehicle =
      vehicles.find((v) => v.id === selectedVehicleId) || vehicles[0] || null
    const created = createSlotBooking({
      station: latestStation,
      slot: selectedSlot,
      amount: requestedAmount,
      kgRequested: requestedKg,
      date: formatDisplayDate(fillDate),
      isoDate: fillDate,
      userName: activeUser.name || 'Dikshant',
      vehicleNumber: chosenVehicle?.vehicleNumber || '',
      vehicleName: chosenVehicle
        ? `${chosenVehicle.make} ${chosenVehicle.model}`
        : '',
    })

    setInsufficientWallet(false)
    setError('')
    setBookedSlot(created)
  }

  const stationBlockedMessage = !station.stationOnline
    ? 'Station is Offline — Slot booking is unavailable right now.'
    : !station.fuelAvailable
      ? 'Fuel Unavailable — CNG is currently unavailable at this station.'
      : ''

  return (
    <MobileShell className="!px-0 !pt-0 !pb-0 justify-between">
      <form
        id="book-slot-form"
        onSubmit={handleBookSlot}
        className="flex-1 overflow-y-auto bg-white flex flex-col pb-6"
      >
        <BackHeader
          onBack={() => navigate(`/station/${station.id}`, { state: { station } })}
          label="Back to station details"
        />

        {stationBlockedMessage && (
          <div className="mx-6 mt-2 rounded-[8px] bg-red-50 border border-red-200 px-4 py-3 text-[13.5px] font-semibold text-[#D9433D]">
            {stationBlockedMessage}
          </div>
        )}

        {/* Station Name & Live Updated CNG Price Card */}
        <div className="mx-6 mt-2 rounded-[12px] bg-[#F5F6F7] border border-[#E5E5EA] px-4 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[13.5px] font-semibold text-[#1D1D1F] truncate">
              {station.name}
            </p>
            <p className="text-[11.5px] text-[#6E6E73] mt-0.5">
              Wallet Balance: ₹{loadWalletBalance()}
            </p>
          </div>
          <span className="shrink-0 text-[13px] font-bold text-[#1F7A4F] bg-[#EAF9F1] border border-[#2FB974]/30 px-2.5 py-1 rounded-[8px]">
            ₹{station.price}/kg
          </span>
        </div>

        {/* Form Fields */}
        <div className="px-5 sm:px-8 pt-5">
          {/* Vehicle Selector */}
          {vehicles.length > 0 && (
            <div className="mb-7">
              <label
                htmlFor="booking-vehicle"
                className="block text-[15px] font-bold text-[#1A1A1A] mb-2.5"
              >
                Vehicle
              </label>
              <div className="relative border-b border-[#3A3A3C] focus-within:border-[#2FB974] transition-colors">
                <select
                  id="booking-vehicle"
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  className="w-full appearance-none bg-transparent pl-2.5 pr-8 pb-2 text-[14.5px] text-[#1D1D1F] focus:outline-none cursor-pointer"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id} className="text-[#1D1D1F]">
                      {v.vehicleNumber} ({v.make} {v.model})
                    </option>
                  ))}
                </select>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#6E6E73"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 -mt-1"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>
          )}

          {/* Filling Slot */}
          <div className="mb-8">
            <label
              htmlFor="filling-slot"
              className="block text-[15px] font-bold text-[#1A1A1A] mb-2.5"
            >
              Filling Slot
            </label>
            <div className="relative border-b border-[#3A3A3C] focus-within:border-[#2FB974] transition-colors">
              <select
                id="filling-slot"
                value={selectedSlot}
                onChange={(e) => {
                  setSelectedSlot(e.target.value)
                  if (error) setError('')
                }}
                className={`w-full appearance-none bg-transparent pl-2.5 pr-8 pb-2 text-[14.5px] focus:outline-none cursor-pointer ${
                  selectedSlot ? 'text-[#1D1D1F]' : 'text-[#8E8E93]'
                }`}
              >
                <option value="" disabled>
                  Select Slot
                </option>
                {FILLING_SLOTS.map((slot) => (
                  <option key={slot.short} value={slot.short} className="text-[#1D1D1F]">
                    {slot.label}
                  </option>
                ))}
              </select>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#6E6E73"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 -mt-1"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </div>

          {/* CNG Fill Amount & Quantity (kg) */}
          <div className="mb-8">
            <label
              htmlFor="cng-amount"
              className="block text-[15px] font-bold text-[#1A1A1A] mb-2.5"
            >
              CNG Fill Amount (₹)
            </label>
            <input
              id="cng-amount"
              type="number"
              min="1"
              inputMode="numeric"
              value={amount}
              onChange={(e) => {
                const val = e.target.value
                setAmount(val)
                if (val && Number(val) > 0 && station.price > 0) {
                  setFillKg((Number(val) / station.price).toFixed(2))
                } else {
                  setFillKg('')
                }
                if (error) setError('')
              }}
              placeholder="Enter amount in ₹"
              className="w-full pl-3 pb-2 text-[15.5px] font-medium text-[#1D1D1F] placeholder:text-[#8E8E93] bg-transparent border-b border-[#3A3A3C] focus:border-[#2FB974] focus:outline-none transition-colors"
            />
            <div className="mt-2.5 flex items-center gap-2">
              {[200, 500, 1000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setAmount(String(preset))
                    if (station.price > 0) {
                      setFillKg((preset / station.price).toFixed(2))
                    }
                    if (error) setError('')
                    setInsufficientWallet(false)
                  }}
                  className={`px-3 py-1 rounded-full text-[12px] font-medium border cursor-pointer transition ${
                    amount === String(preset)
                      ? 'bg-[#2FB974] border-[#2FB974] text-white'
                      : 'bg-white border-[#D1D5DB] text-[#3C3C43] hover:border-[#2FB974]'
                  }`}
                >
                  ₹{preset}
                </button>
              ))}
            </div>

            <div className="mt-4">
              <label
                htmlFor="cng-kg"
                className="block text-[13.5px] font-semibold text-[#1A1A1A] mb-1.5"
              >
                Or Enter CNG Quantity (kg){' '}
                <span className="font-normal text-[#6E6E73]">
                  • Available: {station.remainingKg} kg
                </span>
              </label>
              <input
                id="cng-kg"
                type="number"
                min="0.1"
                step="any"
                value={fillKg}
                onChange={(e) => {
                  const kgVal = e.target.value
                  setFillKg(kgVal)
                  if (kgVal && Number(kgVal) > 0 && station.price > 0) {
                    setAmount(String(Math.round(Number(kgVal) * station.price)))
                  } else {
                    setAmount('')
                  }
                  if (error) setError('')
                }}
                placeholder="e.g. 10 kg"
                className="w-full pl-3 pb-2 text-[14.5px] font-medium text-[#1D1D1F] placeholder:text-[#8E8E93] bg-transparent border-b border-[#B8B8BE] focus:border-[#2FB974] focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* CNG Fill Date */}
          <div className="mb-6">
            <span className="block text-[15px] font-bold text-[#1A1A1A] mb-2.5">
              CNG Fill Date
            </span>
            <div className="relative flex justify-center">
              <button
                type="button"
                onClick={handleOpenDatePicker}
                className="text-center text-[15.5px] text-[#222222] font-normal py-1 px-3 rounded hover:bg-neutral-100 cursor-pointer bg-transparent border-0 transition-colors"
              >
                {formatDisplayDate(fillDate)}
              </button>
              <input
                ref={dateInputRef}
                type="date"
                aria-label="Choose CNG fill date"
                min={getTodayIso()}
                value={fillDate}
                onChange={(e) => {
                  if (e.target.value) setFillDate(e.target.value)
                }}
                className="sr-only"
              />
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-lg px-4 py-3 text-[13.5px] bg-red-50 border border-red-200 text-red-700">
              <p>{error}</p>
              {insufficientWallet && (
                <button
                  type="button"
                  onClick={() => navigate('/wallet')}
                  className="mt-2 inline-block font-semibold text-[#2FB974] hover:underline bg-transparent border-0 p-0 cursor-pointer"
                >
                  Top-Up Wallet →
                </button>
              )}
            </div>
          )}

          {/* Unique Generated QR Confirmation Card */}
          {bookedSlot && (
            <div className="mt-4 rounded-[12px] bg-[#EAF9F1] border border-[#2FB974]/35 p-4 text-center">
              <p className="text-[14px] font-bold text-[#1F7A4F]">
                Slot Booked! Show this QR at Station
              </p>
              <p className="text-[12px] text-[#3C3C43] mt-0.5 mb-3 break-all">
                ID: {bookedSlot.id}
              </p>

              <BookingQrCode
                value={bookedSlot.qrPayload}
                bookingId={bookedSlot.id}
                size={164}
              />

              <button
                type="button"
                onClick={() => navigate('/bookings')}
                className="mt-3 w-full h-[38px] rounded-[6px] bg-[#2FB974] hover:bg-[#28A667] text-white text-[13.5px] font-semibold border-0 cursor-pointer transition"
              >
                View Bookings →
              </button>
            </div>
          )}
        </div>
      </form>

      <BottomActionBar type="submit" form="book-slot-form">
        {!station.stationOnline
          ? 'Station is Offline'
          : !station.fuelAvailable
            ? 'Fuel Unavailable'
            : 'Book Slot'}
      </BottomActionBar>
    </MobileShell>
  )
}
