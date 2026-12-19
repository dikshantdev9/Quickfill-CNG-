import React from 'react'
import { useNavigate } from 'react-router-dom'
import PasscodeLoginCard from '../../components/PasscodeLoginCard'
import {
  authenticateStationOwner,
  setActiveOwnerSession,
} from '../../utils/ownerAuthStore'

export default function OwnerLoginPage() {
  const navigate = useNavigate()

  const handleAuthenticate = (phone, code) => {
    const matched = authenticateStationOwner(phone, code)
    if (!matched) {
      return 'Invalid phone number or passcode. Please register your station first.'
    }
    setActiveOwnerSession(matched)
    navigate('/owner/dashboard')
    return ''
  }

  return (
    <PasscodeLoginCard
      title="Station Login"
      backTo="/login"
      backLabel="Back to user login"
      secondaryActions={[
        { label: 'Register New Station (Sign Up)', to: '/owner/signup', tone: 'green' },
        { label: 'Worker Login', to: '/worker/login', tone: 'blue' },
      ]}
      onAuthenticate={handleAuthenticate}
    />
  )
}
