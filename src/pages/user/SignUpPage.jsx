import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MobileShell from '../../components/MobileShell'
import StationIllustration from '../../components/StationIllustration'
import { PrimaryButton, UnderlinedInput } from '../../components/FormControls'
import { normalizePhone, registerUserAccount } from '../../utils/authStorage'

export default function SignUpPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  const handleSubmit = (e) => {
    e.preventDefault()
    const cleanName = name.trim()
    const cleanPhone = normalizePhone(phone)

    if (!cleanName || cleanPhone.length < 10) {
      setFeedback({
        type: 'error',
        text: 'Please enter your full name and a valid 10-digit phone number.',
      })
      return
    }

    const registered = registerUserAccount(cleanName, cleanPhone)
    setFeedback({
      type: 'success',
      text: `Account registered for ${registered.name} (${registered.phone}).`,
    })
  }

  return (
    <MobileShell>
      {/* Top Station Illustration */}
      <div className="w-full flex justify-center mt-2 mb-8">
        <StationIllustration className="w-[92%] max-w-[345px] h-auto" />
      </div>

      {/* Heading */}
      <h1 className="text-[28px] leading-[1.28] text-center text-[#1D1D1F] font-normal mb-9">
        <span className="font-bold text-[#36B57B]">Sign up</span> your
        <br />
        Account
      </h1>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col">
        <UnderlinedInput
          id="signup-name"
          label="Name"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            if (feedback.text) setFeedback({ type: '', text: '' })
          }}
          placeholder="Enter your full name"
          className="mb-6"
        />

        <UnderlinedInput
          id="signup-phone"
          label="Phone"
          type="tel"
          inputMode="numeric"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value)
            if (feedback.text) setFeedback({ type: '', text: '' })
          }}
          placeholder="9876543210"
          className="mb-7"
        />

        <PrimaryButton type="submit">Register</PrimaryButton>

        {feedback.text && (
          <div
            className={`mt-3 text-center text-[13px] ${
              feedback.type === 'error' ? 'text-[#D9433D]' : 'text-[#2FA36E]'
            }`}
          >
            <p>{feedback.text}</p>
            {feedback.type === 'success' && (
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="mt-1.5 font-semibold text-[#36B57B] hover:underline bg-transparent border-0 p-0 cursor-pointer"
              >
                Proceed to Sign In →
              </button>
            )}
          </div>
        )}
      </form>

      {/* Bottom Login Link */}
      <p className="mt-7 text-center text-[14.5px] text-[#222222]">
        Already have an account?{' '}
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="font-semibold text-[#36B57B] hover:underline cursor-pointer bg-transparent border-0 p-0"
        >
          Login Now
        </button>
      </p>
    </MobileShell>
  )
}
