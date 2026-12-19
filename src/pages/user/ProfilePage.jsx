import React, { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MobileShell from '../../components/MobileShell'
import { BackHeader, BottomActionBar } from '../../components/PageChrome'
import {
  getActiveUserProfile,
  normalizePhone,
  updateActiveUserProfile,
} from '../../utils/authStorage'

function resizeImageToDataUrl(file, maxSize = 320) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
        const width = Math.round(img.width * scale)
        const height = Math.round(img.height * scale)
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.85))
      }
      img.onerror = () => reject(new Error('Invalid image file.'))
      img.src = reader.result
    }
    reader.onerror = () => reject(new Error('Unable to read image file.'))
    reader.readAsDataURL(file)
  })
}

export default function ProfilePage() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const initial = getActiveUserProfile()

  const [form, setForm] = useState({
    name: initial.name || '',
    phone: initial.phone || '',
    email: initial.email || '',
    city: initial.city || '',
    address: initial.address || '',
    dob: initial.dob || '',
    licenseNumber: initial.licenseNumber || '',
    photo: initial.photo || '',
  })
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  const handleFieldChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
    if (feedback.text) setFeedback({ type: '', text: '' })
  }

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const dataUrl = await resizeImageToDataUrl(file)
      setForm((prev) => ({ ...prev, photo: dataUrl }))
      setFeedback({ type: '', text: '' })
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Could not load photo.' })
    }
  }

  const handleSave = (e) => {
    e.preventDefault()
    const cleanName = form.name.trim()
    const cleanPhone = normalizePhone(form.phone)

    if (!cleanName || cleanPhone.length < 10) {
      setFeedback({
        type: 'error',
        text: 'Please enter a valid name and 10-digit phone number.',
      })
      return
    }

    updateActiveUserProfile({
      ...form,
      name: cleanName,
      phone: cleanPhone,
      email: form.email.trim(),
      city: form.city.trim(),
      address: form.address.trim(),
      licenseNumber: form.licenseNumber.trim().toUpperCase(),
    })

    setFeedback({
      type: 'success',
      text: 'Profile updated successfully.',
    })
  }

  return (
    <MobileShell className="!px-0 !pt-0 !pb-0 justify-between">
      <form
        id="profile-form"
        onSubmit={handleSave}
        className="flex-1 overflow-y-auto bg-white flex flex-col pb-6"
      >
        <BackHeader onBack={() => navigate('/settings')} label="Back to settings" />

        <h1 className="px-6 pt-1 pb-2 text-[21px] font-bold text-[#2FB974]">
          Edit Profile
        </h1>

        {/* Profile Photo Upload */}
        <div className="flex flex-col items-center pt-2 pb-5">
          <div className="relative">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Upload profile photo"
              className="w-[92px] h-[92px] rounded-full bg-[#F2F4F5] border-2 border-[#2FB974]/40 overflow-hidden flex items-center justify-center cursor-pointer p-0"
            >
              {form.photo ? (
                <img
                  src={form.photo}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <svg
                  width="50"
                  height="50"
                  viewBox="0 0 64 64"
                  fill="none"
                  stroke="#111111"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="32" cy="21" r="11" />
                  <path d="M12 52C14.5 41 22.2 35.5 32 35.5C41.8 35.5 49.5 41 52 52" />
                </svg>
              )}
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Change photo"
              className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#2FB974] text-white shadow flex items-center justify-center cursor-pointer border-2 border-white"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            className="hidden"
          />

          <div className="mt-2.5 flex items-center gap-3 text-[13px]">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="font-semibold text-[#2FB974] hover:underline bg-transparent border-0 p-0 cursor-pointer"
            >
              {form.photo ? 'Change Photo' : 'Add Photo'}
            </button>
            {form.photo && (
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, photo: '' }))}
                className="font-medium text-[#D9433D] hover:underline bg-transparent border-0 p-0 cursor-pointer"
              >
                Remove
              </button>
            )}
          </div>
        </div>

        {/* Editable Fields */}
        <div className="px-8 space-y-5">
          <div>
            <label
              htmlFor="profile-name"
              className="block text-[14px] font-bold text-[#1A1A1A] mb-1.5"
            >
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={form.name}
              onChange={handleFieldChange('name')}
              placeholder="Enter full name"
              className="w-full pl-2 pb-2 text-[14.5px] text-[#1D1D1F] placeholder:text-[#8E8E93] bg-transparent border-b border-[#3A3A3C] focus:border-[#2FB974] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="profile-phone"
              className="block text-[14px] font-bold text-[#1A1A1A] mb-1.5"
            >
              Phone Number
            </label>
            <input
              id="profile-phone"
              type="tel"
              inputMode="numeric"
              value={form.phone}
              onChange={handleFieldChange('phone')}
              placeholder="8275238798"
              className="w-full pl-2 pb-2 text-[14.5px] text-[#1D1D1F] placeholder:text-[#8E8E93] bg-transparent border-b border-[#3A3A3C] focus:border-[#2FB974] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="block text-[14px] font-bold text-[#1A1A1A] mb-1.5"
            >
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              value={form.email}
              onChange={handleFieldChange('email')}
              placeholder="Enter your email"
              className="w-full pl-2 pb-2 text-[14.5px] text-[#1D1D1F] placeholder:text-[#8E8E93] bg-transparent border-b border-[#3A3A3C] focus:border-[#2FB974] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="profile-city"
              className="block text-[14px] font-bold text-[#1A1A1A] mb-1.5"
            >
              City
            </label>
            <input
              id="profile-city"
              type="text"
              value={form.city}
              onChange={handleFieldChange('city')}
              placeholder="Nashik"
              className="w-full pl-2 pb-2 text-[14.5px] text-[#1D1D1F] placeholder:text-[#8E8E93] bg-transparent border-b border-[#3A3A3C] focus:border-[#2FB974] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="profile-address"
              className="block text-[14px] font-bold text-[#1A1A1A] mb-1.5"
            >
              Address
            </label>
            <input
              id="profile-address"
              type="text"
              value={form.address}
              onChange={handleFieldChange('address')}
              placeholder="Enter your address"
              className="w-full pl-2 pb-2 text-[14.5px] text-[#1D1D1F] placeholder:text-[#8E8E93] bg-transparent border-b border-[#3A3A3C] focus:border-[#2FB974] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="profile-dob"
              className="block text-[14px] font-bold text-[#1A1A1A] mb-1.5"
            >
              Date of Birth
            </label>
            <input
              id="profile-dob"
              type="date"
              value={form.dob}
              onChange={handleFieldChange('dob')}
              className="w-full pl-2 pb-2 text-[14.5px] text-[#1D1D1F] bg-transparent border-b border-[#3A3A3C] focus:border-[#2FB974] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="profile-license"
              className="block text-[14px] font-bold text-[#1A1A1A] mb-1.5"
            >
              Driving License Number
            </label>
            <input
              id="profile-license"
              type="text"
              value={form.licenseNumber}
              onChange={handleFieldChange('licenseNumber')}
              placeholder="MH15 20200012345"
              className="w-full pl-2 pb-2 text-[14.5px] text-[#1D1D1F] placeholder:text-[#8E8E93] uppercase bg-transparent border-b border-[#3A3A3C] focus:border-[#2FB974] focus:outline-none"
            />
          </div>

          {feedback.text && (
            <div
              className={`rounded-lg px-4 py-3 text-[13.5px] ${
                feedback.type === 'error'
                  ? 'bg-red-50 border border-red-200 text-red-700'
                  : 'bg-[#EAF9F1] border border-[#2FB974]/30 text-[#1F7A4F]'
              }`}
            >
              {feedback.text}
            </div>
          )}
        </div>
      </form>

      <BottomActionBar type="submit" form="profile-form">
        Save Profile
      </BottomActionBar>
    </MobileShell>
  )
}
