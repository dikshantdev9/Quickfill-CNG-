import React, { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MapPin } from 'lucide-react'
import {
  registerStationOwnerAccount,
  setActiveOwnerSession,
} from '../../utils/ownerAuthStore'

export default function OwnerSignUpPage() {
  const navigate = useNavigate()
  const boxRefs = useRef([])

  const [form, setForm] = useState({
    ownerName: '',
    phone: '',
    stationName: '',
    description: '',
    price: '81',
    address: '',
    city: 'Nashik',
    postalCode: '',
    lat: '19.9975',
    lng: '73.7898',
  })
  const [passcode, setPasscode] = useState(['', '', '', ''])
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState('')

  const handleField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    if (error) setError('')
  }

  const handleDigitChange = (index, rawValue) => {
    const digit = rawValue.replace(/\D/g, '').slice(-1)
    const next = [...passcode]
    next[index] = digit
    setPasscode(next)
    if (error) setError('')
    if (digit && index < 3) {
      boxRefs.current[index + 1]?.focus()
    }
  }

  const handleDigitKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !passcode[index] && index > 0) {
      boxRefs.current[index - 1]?.focus()
    }
  }

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported in this browser.')
      return
    }
    setLocating(true)
    setError('')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          lat: pos.coords.latitude.toFixed(5),
          lng: pos.coords.longitude.toFixed(5),
        }))
        setLocating(false)
      },
      () => {
        setError('Unable to fetch GPS location. You can enter Latitude/Longitude manually.')
        setLocating(false)
      }
    )
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const cleanPhone = form.phone.replace(/\D/g, '').slice(-10)
    const code = passcode.join('')

    if (
      !form.ownerName.trim() ||
      cleanPhone.length < 10 ||
      code.length < 4 ||
      !form.stationName.trim() ||
      !form.address.trim() ||
      !form.city.trim() ||
      !form.postalCode.trim()
    ) {
      setError(
        'Please fill Owner Name, 10-digit Phone, 4-digit Passcode, Station Name, Address, City, and Postal Code.'
      )
      return
    }

    const account = registerStationOwnerAccount({
      ...form,
      phone: cleanPhone,
      passcode: code,
    })
    setActiveOwnerSession(account)
    navigate('/owner/dashboard')
  }

  return (
    <div className="min-h-[100dvh] w-full bg-[#F4F7FB] flex items-center justify-center p-4 py-6 sm:py-8">
      <div className="w-full max-w-[460px] bg-white rounded-[12px] shadow-[0_8px_30px_rgba(15,23,42,0.06)] px-5 py-6 sm:px-7 sm:py-7">
        <div className="mb-3">
          <button
            type="button"
            onClick={() => navigate('/owner/login')}
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#4B5563] hover:text-[#111827] bg-transparent border-0 p-0 cursor-pointer transition-colors"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            <span>Back to Station Login</span>
          </button>
        </div>

        <h1 className="text-[22px] font-bold text-[#111827] text-center mb-1">
          Station Registration
        </h1>
        <p className="text-center text-[13px] text-[#6B7280] mb-6">
          Register your CNG station details &amp; location once, then sign in anytime.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="owner-reg-name"
                className="block text-[12.5px] font-semibold text-[#1F2937] mb-1.5"
              >
                Owner Name
              </label>
              <input
                id="owner-reg-name"
                type="text"
                value={form.ownerName}
                onChange={handleField('ownerName')}
                placeholder="Rajesh Sharma"
                className="w-full h-[40px] rounded-[6px] border border-[#D1D5DB] px-3 text-[13.5px] text-[#111827] focus:border-[#1677FF] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="owner-reg-phone"
                className="block text-[12.5px] font-semibold text-[#1F2937] mb-1.5"
              >
                Phone Number
              </label>
              <input
                id="owner-reg-phone"
                type="tel"
                inputMode="numeric"
                value={form.phone}
                onChange={handleField('phone')}
                placeholder="9876543210"
                className="w-full h-[40px] rounded-[6px] border border-[#D1D5DB] px-3 text-[13.5px] text-[#111827] focus:border-[#1677FF] focus:outline-none"
              />
            </div>
          </div>

          {/* 4-Digit Passcode */}
          <div>
            <span className="block text-[12.5px] font-semibold text-[#1F2937] mb-2">
              Create 4-Digit Passcode
            </span>
            <div className="flex items-center justify-between">
              {passcode.map((digit, index) => (
                <React.Fragment key={index}>
                  <input
                    ref={(el) => {
                      boxRefs.current[index] = el
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    aria-label={`Passcode digit ${index + 1}`}
                    value={digit}
                    onChange={(e) => handleDigitChange(index, e.target.value)}
                    onKeyDown={(e) => handleDigitKeyDown(index, e)}
                    className="w-[44px] h-[42px] rounded-[6px] border border-[#D1D5DB] text-center text-[16px] font-semibold text-[#111827] focus:border-[#1677FF] focus:outline-none"
                  />
                  {index < 3 && (
                    <span className="text-[#6B7280] text-[15px] select-none">-</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="border-t border-[#EEF0F4] pt-3">
            <label
              htmlFor="station-reg-name"
              className="block text-[12.5px] font-semibold text-[#1F2937] mb-1.5"
            >
              CNG Station Name
            </label>
            <input
              id="station-reg-name"
              type="text"
              value={form.stationName}
              onChange={handleField('stationName')}
              placeholder="e.g. QuickFill CNG Station - Gangapur"
              className="w-full h-[40px] rounded-[6px] border border-[#D1D5DB] px-3 text-[13.5px] text-[#111827] focus:border-[#1677FF] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="station-reg-address"
              className="block text-[12.5px] font-semibold text-[#1F2937] mb-1.5"
            >
              Station Address
            </label>
            <input
              id="station-reg-address"
              type="text"
              value={form.address}
              onChange={handleField('address')}
              placeholder="Street / Landmark / Road"
              className="w-full h-[40px] rounded-[6px] border border-[#D1D5DB] px-3 text-[13.5px] text-[#111827] focus:border-[#1677FF] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label
                htmlFor="station-reg-city"
                className="block text-[12px] font-semibold text-[#1F2937] mb-1"
              >
                City
              </label>
              <input
                id="station-reg-city"
                type="text"
                value={form.city}
                onChange={handleField('city')}
                placeholder="Nashik"
                className="w-full h-[38px] rounded-[6px] border border-[#D1D5DB] px-2.5 text-[13px] text-[#111827] focus:border-[#1677FF] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="station-reg-zip"
                className="block text-[12px] font-semibold text-[#1F2937] mb-1"
              >
                Postal Code
              </label>
              <input
                id="station-reg-zip"
                type="text"
                inputMode="numeric"
                value={form.postalCode}
                onChange={handleField('postalCode')}
                placeholder="422010"
                className="w-full h-[38px] rounded-[6px] border border-[#D1D5DB] px-2.5 text-[13px] text-[#111827] focus:border-[#1677FF] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="station-reg-price"
                className="block text-[12px] font-semibold text-[#1F2937] mb-1"
              >
                Price (₹/kg)
              </label>
              <input
                id="station-reg-price"
                type="number"
                min="1"
                value={form.price}
                onChange={handleField('price')}
                placeholder="81"
                className="w-full h-[38px] rounded-[6px] border border-[#D1D5DB] px-2.5 text-[13px] text-[#111827] focus:border-[#1677FF] focus:outline-none"
              />
            </div>
          </div>

          {/* Station Coordinates */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[12.5px] font-semibold text-[#1F2937]">
                Station Location (Lat / Lng)
              </span>
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#2FB974] hover:underline bg-transparent border-0 p-0 cursor-pointer"
              >
                <MapPin size={13} />
                <span>{locating ? 'Locating...' : 'Use Current GPS'}</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                aria-label="Latitude"
                value={form.lat}
                onChange={handleField('lat')}
                placeholder="19.9975"
                className="w-full h-[38px] rounded-[6px] border border-[#D1D5DB] px-3 text-[13px] text-[#111827] focus:border-[#1677FF] focus:outline-none"
              />
              <input
                type="text"
                aria-label="Longitude"
                value={form.lng}
                onChange={handleField('lng')}
                placeholder="73.7898"
                className="w-full h-[38px] rounded-[6px] border border-[#D1D5DB] px-3 text-[13px] text-[#111827] focus:border-[#1677FF] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="station-reg-desc"
              className="block text-[12.5px] font-semibold text-[#1F2937] mb-1.5"
            >
              Description (Optional)
            </label>
            <input
              id="station-reg-desc"
              type="text"
              value={form.description}
              onChange={handleField('description')}
              placeholder="24/7 high-capacity CNG dispensing station"
              className="w-full h-[38px] rounded-[6px] border border-[#D1D5DB] px-3 text-[13px] text-[#111827] focus:border-[#1677FF] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full h-[42px] rounded-[6px] bg-[#2FB974] hover:bg-[#28A667] active:scale-[0.99] text-white text-[14.5px] font-semibold transition cursor-pointer border-0"
          >
            Register Station &amp; Continue
          </button>

          {error && (
            <p className="text-center text-[12.5px] text-[#D9433D]">{error}</p>
          )}
        </form>

        <p className="mt-4 text-center text-[13.5px] text-[#4B5563]">
          Already registered?{' '}
          <button
            type="button"
            onClick={() => navigate('/owner/login')}
            className="font-semibold text-[#1677FF] hover:underline bg-transparent border-0 p-0 cursor-pointer"
          >
            Station Login
          </button>
        </p>
      </div>
    </div>
  )
}
