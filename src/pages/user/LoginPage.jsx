import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MobileShell from '../../components/MobileShell'
import StationIllustration from '../../components/StationIllustration'
import { PrimaryButton, UnderlinedInput } from '../../components/FormControls'
import { findRegisteredUserByPhone, setActiveUser } from '../../utils/authStorage'
import { sendOtpToMobile, verifyMobileOtp } from '../../services/otpService'

export default function LoginPage() {
  const navigate = useNavigate()
  const [phone, setPhone] = useState('')
  const [matchedUser, setMatchedUser] = useState(null)
  const [otpRequested, setOtpRequested] = useState(false)
  const [smsConfigured, setSmsConfigured] = useState(true)
  const [otpInput, setOtpInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSendOtp = async (e) => {
    e.preventDefault()
    const cleanPhone = phone.trim()
    if (!cleanPhone) {
      setError('Please enter your registered phone number.')
      return
    }

    const registeredUser = findRegisteredUserByPhone(cleanPhone)
    if (!registeredUser) {
      setError('This mobile number is not registered. Please register first.')
      return
    }

    setLoading(true)
    setError('')
    try {
      const result = await sendOtpToMobile(registeredUser.phone)
      setMatchedUser(registeredUser)
      setSmsConfigured(result.sentViaSms)
      setOtpRequested(true)
      setOtpInput('')
      if (!result.sentViaSms) {
        setError(result.message)
      }
    } catch (err) {
      setError(err.message || 'Unable to send OTP.')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    if (!otpInput.trim()) {
      setError('Please enter the OTP received on your mobile.')
      return
    }

    setLoading(true)
    setError('')
    try {
      await verifyMobileOtp(matchedUser?.phone || phone.trim(), otpInput.trim())
      if (matchedUser) {
        setActiveUser(matchedUser)
      }
      navigate('/home')
    } catch (err) {
      setError(err.message || 'Invalid OTP.')
    } finally {
      setLoading(false)
    }
  }

  const handleResendOtp = async () => {
    if (!matchedUser) return
    setLoading(true)
    setError('')
    try {
      const result = await sendOtpToMobile(matchedUser.phone)
      setSmsConfigured(result.sentViaSms)
      setOtpInput('')
      if (!result.sentViaSms) {
        setError(result.message)
      }
    } catch (err) {
      setError(err.message || 'Unable to resend OTP.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <MobileShell>
      {/* Top Station Illustration */}
      <div className="w-full flex justify-center mt-2 mb-9">
        <StationIllustration className="w-[92%] max-w-[345px] h-auto" />
      </div>

      {/* Heading */}
      <h1 className="text-[28px] leading-[1.28] text-center text-[#1D1D1F] font-normal mb-5">
        <span className="font-bold text-[#36B57B]">Sign in</span> to your
        <br />
        Account
      </h1>

      {/* Subtitle */}
      <p className="text-center text-[14.5px] text-[#222222] font-normal mb-7">
        Login with the following method
      </p>

      {/* Form */}
      {!otpRequested ? (
        <form onSubmit={handleSendOtp} className="flex flex-col">
          <UnderlinedInput
            id="login-phone"
            label="Phone"
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value)
              if (error) setError('')
            }}
            placeholder="9876543210"
            className="mb-7"
          />

          <PrimaryButton type="submit">
            {loading ? 'Sending OTP...' : 'Send OTP'}
          </PrimaryButton>

          {error && (
            <p className="mt-3 text-center text-[13px] text-[#D9433D]">{error}</p>
          )}
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="flex flex-col">
          {smsConfigured && (
            <div className="mb-5 rounded-[8px] bg-[#EAF9F1] border border-[#36B57B]/35 px-4 py-2.5 text-center">
              <p className="text-[13px] text-[#1F7A4F]">
                OTP sent to your registered mobile{' '}
                <span className="font-semibold">+91 {matchedUser?.phone}</span>
              </p>
            </div>
          )}

          <UnderlinedInput
            id="login-otp"
            label="Enter OTP"
            type="text"
            inputMode="numeric"
            value={otpInput}
            onChange={(e) => {
              setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))
              if (error) setError('')
            }}
            placeholder="Enter OTP received via SMS"
            className="mb-3"
          />

          <div className="flex items-center justify-between text-[13px] mb-6">
            <button
              type="button"
              onClick={() => {
                setOtpRequested(false)
                setMatchedUser(null)
                setOtpInput('')
                setError('')
              }}
              className="text-[#6E6E73] hover:text-[#1D1D1F] cursor-pointer bg-transparent border-0 p-0"
            >
              Change Phone
            </button>
            <button
              type="button"
              onClick={handleResendOtp}
              className="font-semibold text-[#36B57B] hover:underline cursor-pointer bg-transparent border-0 p-0"
            >
              Resend OTP
            </button>
          </div>

          <PrimaryButton type="submit">
            {loading ? 'Verifying...' : 'Verify & Sign In'}
          </PrimaryButton>

          {error && (
            <p className="mt-3 text-center text-[13px] text-[#D9433D]">{error}</p>
          )}
        </form>
      )}

      {/* Invisible Firebase reCAPTCHA container */}
      <div id="recaptcha-container" />

      {/* Bottom Register Link */}
      <p className="mt-7 text-center text-[14.5px] text-[#222222]">
        Don&apos;t have an account?{' '}
        <button
          type="button"
          onClick={() => navigate('/signup')}
          className="font-semibold text-[#36B57B] hover:underline cursor-pointer bg-transparent border-0 p-0"
        >
          Register Now
        </button>
      </p>

      {/* Station Owner Login Option */}
      <div className="mt-4 text-center">
        <button
          type="button"
          onClick={() => navigate('/owner/login')}
          className="text-[14px] font-semibold text-[#1677FF] hover:underline cursor-pointer bg-transparent border-0 p-0"
        >
          Station Login
        </button>
      </div>
    </MobileShell>
  )
}
