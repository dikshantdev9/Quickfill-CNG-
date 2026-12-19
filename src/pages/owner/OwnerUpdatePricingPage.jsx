import React, { useEffect, useState } from 'react'
import { IndianRupee } from 'lucide-react'
import OwnerLayout from '../../components/OwnerLayout'
import {
  getOwnerFuelPrice,
  setOwnerFuelPrice,
} from '../../utils/stationStatusStore'

export default function OwnerUpdatePricingPage() {
  const [currentPrice, setCurrentPrice] = useState(getOwnerFuelPrice)
  const [newPrice, setNewPrice] = useState('')
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  useEffect(() => {
    const sync = () => setCurrentPrice(getOwnerFuelPrice())
    window.addEventListener('cng-station-status-updated', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('cng-station-status-updated', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const handleUpdate = (e) => {
    e.preventDefault()
    const parsed = Number(newPrice)
    if (!newPrice.trim() || !Number.isFinite(parsed) || parsed <= 0) {
      setFeedback({ type: 'error', text: 'Please enter a valid fuel price.' })
      return
    }

    setCurrentPrice(parsed)
    setNewPrice('')
    setOwnerFuelPrice(parsed)
    setFeedback({
      type: 'success',
      text: `Fuel price updated to ₹${parsed}/kg.`,
    })
  }

  return (
    <OwnerLayout>
      <div className="min-h-[calc(100dvh-5.5rem)] md:min-h-[calc(100vh-4rem)] flex items-center justify-center p-1 sm:p-4">
        <div className="bg-white rounded-[16px] shadow-[0_8px_30px_rgba(15,23,42,0.06)] border border-[#EEF0F4] px-5 py-8 sm:px-8 sm:py-9 flex flex-col items-center text-center max-w-[400px] w-full">
          <span className="w-12 h-12 rounded-full bg-[#EAF9F1] text-[#2FB974] flex items-center justify-center mb-4">
            <IndianRupee size={22} />
          </span>

          <h1 className="text-[23px] font-bold text-[#111827] mb-1.5">
            Current Fuel Price: ₹{currentPrice}
          </h1>
          <p className="text-[13px] text-[#6B7280] mb-6">
            Updated price reflects immediately on the User Panel.
          </p>

          <form onSubmit={handleUpdate} className="w-full flex items-center gap-2.5">
            <input
              type="number"
              min="1"
              step="any"
              value={newPrice}
              onChange={(e) => {
                setNewPrice(e.target.value)
                if (feedback.text) setFeedback({ type: '', text: '' })
              }}
              placeholder="Enter new price"
              aria-label="Enter new fuel price"
              className="flex-1 h-[42px] rounded-[8px] border border-[#E5E7EB] bg-white px-3.5 text-[13.5px] text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#1677FF] focus:outline-none transition-colors"
            />

            <button
              type="submit"
              className="h-[42px] px-5 rounded-[8px] bg-[#1677FF] hover:bg-[#0958D9] active:scale-[0.98] text-white text-[13.5px] font-semibold cursor-pointer border-0 transition"
            >
              Update
            </button>
          </form>

          {feedback.text && (
            <p
              className={`mt-3.5 text-[13px] font-medium ${
                feedback.type === 'error' ? 'text-[#D9433D]' : 'text-[#22C55E]'
              }`}
            >
              {feedback.text}
            </p>
          )}
        </div>
      </div>
    </OwnerLayout>
  )
}
