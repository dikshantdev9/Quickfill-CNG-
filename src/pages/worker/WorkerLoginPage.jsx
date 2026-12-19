import React from 'react'
import { useNavigate } from 'react-router-dom'
import PasscodeLoginCard from '../../components/PasscodeLoginCard'
import { loadOwnerWorkers } from '../../data/ownerData'

export default function WorkerLoginPage() {
  const navigate = useNavigate()

  const handleAuthenticate = (phone, code) => {
    const cleanPhone = phone.replace(/\D/g, '').slice(-10)
    const workers = loadOwnerWorkers()
    const matched = workers.find(
      (w) =>
        w.phone.replace(/\D/g, '').slice(-10) === cleanPhone &&
        w.passcode === code
    )

    if (!matched) {
      return 'Invalid worker phone number or passcode.'
    }

    try {
      localStorage.setItem(
        'cng_worker_session',
        JSON.stringify({
          id: matched.id,
          name: matched.name,
          phone: matched.phone,
          loggedInAt: new Date().toISOString(),
        })
      )
    } catch {
      // Ignore storage failures
    }

    navigate('/worker/dashboard')
    return ''
  }

  return (
    <PasscodeLoginCard
      title="Worker Login"
      backTo="/owner/login"
      backLabel="Back to station login"
      onAuthenticate={handleAuthenticate}
    />
  )
}
