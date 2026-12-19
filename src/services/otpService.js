import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth'
import { auth } from '../firebase'

let activeConfirmationResult = null
let activeRecaptchaVerifier = null

function toE164Phone(phone) {
  const trimmed = String(phone || '').trim()
  if (trimmed.startsWith('+')) {
    return `+${trimmed.slice(1).replace(/\D/g, '')}`
  }
  const digits = trimmed.replace(/\D/g, '')
  if (digits.length === 10) {
    return `+91${digits}`
  }
  return `+${digits}`
}

function getFreshRecaptchaVerifier(containerId = 'recaptcha-container') {
  if (activeRecaptchaVerifier) {
    try {
      activeRecaptchaVerifier.clear()
    } catch {
      // Ignore cleanup errors
    }
    activeRecaptchaVerifier = null
  }

  const host = document.getElementById(containerId)
  if (!host) {
    throw new Error('reCAPTCHA container element not found.')
  }

  // Create a brand-new child element each time so grecaptcha never sees a previously rendered node
  host.innerHTML = ''
  const freshSlot = document.createElement('div')
  freshSlot.id = `recaptcha-slot-${Date.now()}`
  host.appendChild(freshSlot)

  activeRecaptchaVerifier = new RecaptchaVerifier(auth, freshSlot, {
    size: 'invisible',
  })

  return activeRecaptchaVerifier
}

function mapFirebaseOtpError(err) {
  const code = err?.code || ''
  switch (code) {
    case 'auth/operation-not-allowed':
      return `Firebase blocked Phone Auth (${code}): verify project "cng-4bb37" has Phone enabled AND allow India (+91) under Authentication → Settings → SMS region policy.`
    case 'auth/billing-not-enabled':
      return 'Firebase requires enabling Blaze billing (or adding a test phone number in Firebase Console → Authentication → Sign-in method → Phone) to send SMS.'
    case 'auth/invalid-phone-number':
      return 'Invalid phone number format.'
    case 'auth/too-many-requests':
      return 'Too many OTP requests. Please wait a moment and try again.'
    case 'auth/invalid-verification-code':
      return 'Invalid OTP. Please check the SMS code and try again.'
    case 'auth/code-expired':
      return 'OTP expired. Please tap Resend OTP.'
    case 'auth/network-request-failed':
      return 'Network error reaching Firebase Auth. Check your internet connection and ensure ad-blockers/tracking prevention are not blocking Google reCAPTCHA or identitytoolkit.googleapis.com.'
    default:
      return err?.message || 'Failed to process phone verification.'
  }
}

export async function sendOtpToMobile(phone) {
  const formattedPhone = toE164Phone(phone)
  try {
    const verifier = getFreshRecaptchaVerifier('recaptcha-container')
    activeConfirmationResult = await signInWithPhoneNumber(
      auth,
      formattedPhone,
      verifier
    )
    return {
      sentViaSms: true,
      formattedPhone,
      message: `OTP sent to ${formattedPhone}`,
    }
  } catch (err) {
    throw new Error(mapFirebaseOtpError(err))
  }
}

export async function verifyMobileOtp(_phone, otp) {
  if (!activeConfirmationResult) {
    throw new Error('OTP session expired. Please tap Resend OTP.')
  }
  try {
    await activeConfirmationResult.confirm(String(otp).trim())
    return true
  } catch (err) {
    throw new Error(mapFirebaseOtpError(err))
  }
}
