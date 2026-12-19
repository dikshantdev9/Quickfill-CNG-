import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import MobileShell from '../../components/MobileShell'
import StationIllustration from '../../components/StationIllustration'
import { PrimaryButton, UnderlinedInput } from '../../components/FormControls'
import {
  authenticateUserByPasscode,
  normalizePhone,
  setActiveUser,
  signInOrCreateGoogleUser,
} from '../../utils/authStorage'
import { signInWithGoogleAccount } from '../../services/googleAuthService'
import { syncUserToFirestore } from '../../services/firestoreSync'

export default function LoginPage() {
  const navigate = useNavigate()
  const [phone, setPhone] = useState('')
  const [passcode, setPasscode] = useState('')
  const [showPasscode, setShowPasscode] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')

  const handlePasscodeLogin = (e) => {
    e.preventDefault()
    const cleanPhone = normalizePhone(phone)
    const cleanPasscode = passcode.trim()

    if (cleanPhone.length < 10) {
      setError('Please enter your 10-digit registered mobile number.')
      return
    }

    if (cleanPasscode.length < 4) {
      setError('Please enter your 4-6 digit passcode.')
      return
    }

    const result = authenticateUserByPasscode(cleanPhone, cleanPasscode)
    if (!result.ok) {
      if (result.reason === 'not_found') {
        setError('This mobile number is not registered. Please tap Register Now.')
      } else {
        setError('Incorrect passcode. Please check your PIN and try again.')
      }
      return
    }

    const loggedIn = setActiveUser({
      ...result.user,
      lastLoginAt: new Date().toISOString(),
    })
    void syncUserToFirestore(loggedIn)
    navigate('/home')
  }

  const handleGoogleLogin = async () => {
    setGoogleLoading(true)
    setError('')
    try {
      const googleUser = await signInWithGoogleAccount()
      signInOrCreateGoogleUser(googleUser)
      navigate('/home')
    } catch (err) {
      setError(err.message || 'Unable to sign in with Google.')
    } finally {
      setGoogleLoading(false)
    }
  }

  return (
    <MobileShell>
      {/* Top Station Illustration */}
      <div className="w-full flex justify-center mt-0.5 sm:mt-1 mb-4 sm:mb-6">
        <StationIllustration className="w-[74%] sm:w-[88%] max-w-[270px] sm:max-w-[325px] h-auto" />
      </div>

      {/* Heading */}
      <h1 className="text-[24px] sm:text-[27px] leading-[1.24] text-center text-[#1D1D1F] font-normal mb-2 sm:mb-3">
        <span className="font-bold text-[#36B57B]">Sign in</span> to your
        <br />
        Account
      </h1>

      {/* Subtitle */}
      <p className="text-center text-[13.5px] sm:text-[14px] text-[#6E6E73] font-normal mb-4 sm:mb-6">
        Use your Phone &amp; Passcode or Google account
      </p>

      {/* Phone + Passcode Form */}
      <form onSubmit={handlePasscodeLogin} className="flex flex-col">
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
          className="mb-5"
        />

        <div className="mb-7 relative">
          <UnderlinedInput
            id="login-passcode"
            label="Passcode"
            type={showPasscode ? 'text' : 'password'}
            inputMode="numeric"
            value={passcode}
            onChange={(e) => {
              setPasscode(e.target.value.replace(/\D/g, '').slice(0, 6))
              if (error) setError('')
            }}
            placeholder="Enter 4-digit passcode (default: 1234)"
          />
          <button
            type="button"
            onClick={() => setShowPasscode((prev) => !prev)}
            aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
            className="absolute right-1 bottom-2 p-1 text-[#8E8E93] hover:text-[#1D1D1F] bg-transparent border-0 cursor-pointer"
          >
            {showPasscode ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <PrimaryButton type="submit">Sign In</PrimaryButton>

        {/* Divider */}
        <div className="flex items-center gap-3 my-4">
          <span className="h-[1px] flex-1 bg-[#E5E5EA]" />
          <span className="text-[12px] font-medium text-[#8E8E93] uppercase tracking-wider">
            or
          </span>
          <span className="h-[1px] flex-1 bg-[#E5E5EA]" />
        </div>

        {/* Google Sign-In Button */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={googleLoading}
          className="w-full h-[48px] rounded-[10px] border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] active:scale-[0.99] text-[#1D1D1F] text-[15px] font-semibold flex items-center justify-center gap-2.5 cursor-pointer transition shadow-[0_2px_8px_rgba(15,23,42,0.05)] disabled:opacity-60"
        >
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59a14.5 14.5 0 0 1 0-9.18l-7.98-6.19a24.01 24.01 0 0 0 0 21.56l7.98-6.19z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
          </svg>
          {googleLoading ? 'Signing in...' : 'Continue with Google'}
        </button>

        {error && (
          <p className="mt-3 text-center text-[13px] text-[#D9433D]">{error}</p>
        )}
      </form>

      {/* Bottom Register Link */}
      <p className="mt-6 text-center text-[14.5px] text-[#222222]">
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
      <div className="mt-3.5 text-center">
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
