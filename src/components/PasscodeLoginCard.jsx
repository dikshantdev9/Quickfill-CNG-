import React, { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function PasscodeLoginCard({
  title,
  backTo,
  backLabel = 'Back',
  secondaryAction,
  secondaryActions,
  onAuthenticate,
}) {
  const navigate = useNavigate()
  const [phone, setPhone] = useState('')
  const [passcode, setPasscode] = useState(['', '', '', ''])
  const [error, setError] = useState('')
  const boxRefs = useRef([])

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

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4)
    if (!pasted) return
    e.preventDefault()
    const next = ['', '', '', '']
    for (let i = 0; i < pasted.length; i += 1) {
      next[i] = pasted[i]
    }
    setPasscode(next)
    const focusIdx = Math.min(pasted.length, 3)
    boxRefs.current[focusIdx]?.focus()
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const cleanPhone = phone.trim()
    const code = passcode.join('')

    if (!cleanPhone) {
      setError('Please enter your phone number.')
      return
    }
    if (code.length < 4) {
      setError('Please enter your 4-digit passcode.')
      return
    }

    const authError = onAuthenticate(cleanPhone, code)
    if (authError) {
      setError(authError)
    }
  }

  return (
    <div className="min-h-[100dvh] w-full bg-[#F4F7FB] flex items-center justify-center p-4">
      <div className="w-full max-w-[390px] bg-white rounded-[12px] shadow-[0_8px_30px_rgba(15,23,42,0.06)] px-5 py-7 sm:px-7 sm:py-8">
        {backTo && (
          <div className="mb-3">
            <button
              type="button"
              onClick={() => navigate(backTo)}
              aria-label={backLabel}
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
              <span>Back</span>
            </button>
          </div>
        )}

        <h1 className="text-[22px] font-bold text-[#111827] text-center mb-6">
          {title}
        </h1>

        <form onSubmit={handleSubmit}>
          {/* Phone Number */}
          <div className="mb-4">
            <label
              htmlFor={`${title}-phone`}
              className="block text-[13px] font-semibold text-[#1F2937] mb-2"
            >
              Phone Number
            </label>
            <input
              id={`${title}-phone`}
              type="number"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value)
                if (error) setError('')
              }}
              placeholder="Enter your phone number"
              className="w-full h-[42px] rounded-[6px] border border-[#D1D5DB] px-3.5 text-[14px] text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#1677FF] focus:outline-none transition-colors"
            />
          </div>

          {/* 4-Digit Passcode */}
          <div className="mb-6">
            <span className="block text-[13px] font-semibold text-[#1F2937] mb-2.5">
              Passcode
            </span>
            <div className="flex items-center justify-between" onPaste={handlePaste}>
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
                    className="w-[44px] h-[44px] rounded-[6px] border border-[#D1D5DB] text-center text-[16px] font-semibold text-[#111827] focus:border-[#1677FF] focus:outline-none transition-colors"
                  />
                  {index < 3 && (
                    <span className="text-[#6B7280] text-[15px] select-none">-</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            className="w-full h-[42px] rounded-[6px] bg-[#1677FF] hover:bg-[#0958D9] active:scale-[0.99] text-white text-[14.5px] font-medium transition cursor-pointer border-0"
          >
            Login
          </button>

          {error && (
            <p className="mt-3 text-center text-[13px] text-[#D9433D]">{error}</p>
          )}
        </form>

        {(secondaryAction || (secondaryActions && secondaryActions.length > 0)) && (
          <div className="mt-5 flex flex-col items-center gap-2">
            {secondaryAction && (
              <button
                type="button"
                onClick={() => navigate(secondaryAction.to)}
                className="text-[13.5px] font-semibold text-[#1677FF] hover:underline bg-transparent border-0 p-0 cursor-pointer"
              >
                {secondaryAction.label}
              </button>
            )}
            {secondaryActions?.map((act) => (
              <button
                key={act.to}
                type="button"
                onClick={() => navigate(act.to)}
                className={`text-[13.5px] font-semibold hover:underline bg-transparent border-0 p-0 cursor-pointer ${
                  act.tone === 'green' ? 'text-[#2FB974]' : 'text-[#1677FF]'
                }`}
              >
                {act.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
