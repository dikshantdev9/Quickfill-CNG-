import React, { useEffect, useState } from 'react'
import { AlertTriangle, Clock, Gauge, RefreshCw } from 'lucide-react'
import OwnerLayout from '../../components/OwnerLayout'
import {
  getOwnerFuelAvailable,
  getStationOperatingSettings,
  getStationTankStock,
  refillStationTank,
  saveStationOperatingSettings,
  setOwnerFuelAvailable,
} from '../../utils/stationStatusStore'

export default function OwnerFuelAvailabilityPage() {
  const [available, setAvailable] = useState(getOwnerFuelAvailable)
  const [tankStock, setTankStock] = useState(getStationTankStock)
  const [capacityInput, setCapacityInput] = useState(() =>
    String(getStationTankStock().capacityKg)
  )
  const [settings, setSettings] = useState(getStationOperatingSettings)
  const [savedNote, setSavedNote] = useState('')

  useEffect(() => {
    const sync = () => {
      setAvailable(getOwnerFuelAvailable())
      setTankStock(getStationTankStock())
    }
    window.addEventListener('cng-station-status-updated', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('cng-station-status-updated', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const handleToggle = () => {
    const next = !available
    setAvailable(next)
    setOwnerFuelAvailable(next)
  }

  const handleRefillTank = (e) => {
    e.preventDefault()
    const cap = Number(capacityInput)
    const updated = refillStationTank(cap > 0 ? cap : tankStock.capacityKg)
    setTankStock(updated)
    setCapacityInput(String(updated.capacityKg))
    setSavedNote(`Tank refilled to ${updated.capacityKg} kg.`)
  }

  const handleSaveSettings = (e) => {
    e.preventDefault()
    saveStationOperatingSettings(settings)
    setSavedNote('Station operating hours & slot capacity saved.')
  }

  const tankPercent =
    tankStock.capacityKg > 0
      ? Math.min(
          100,
          Math.round((tankStock.remainingKg / tankStock.capacityKg) * 100)
        )
      : 0
  const isLowFuel = tankPercent < 20

  return (
    <OwnerLayout>
      <div className="min-h-[calc(100dvh-5.5rem)] md:min-h-[calc(100vh-4rem)] flex items-center justify-center p-1 sm:p-4">
        <div className="w-full max-w-[820px] grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-start">
          {/* Fuel Availability Toggle Card */}
          <div className="bg-white rounded-[16px] shadow-[0_8px_30px_rgba(15,23,42,0.06)] border border-[#EEF0F4] px-6 py-8 sm:px-8 sm:py-10 flex flex-col items-center text-center">
            <h1 className="text-[22px] font-bold text-[#111827] mb-7">
              Fuel Availability
            </h1>

            <button
              type="button"
              onClick={handleToggle}
              className={`w-[164px] h-[164px] rounded-full flex items-center justify-center text-white text-[20px] font-bold cursor-pointer border-0 transition-all hover:scale-[1.03] active:scale-[0.98] ${
                available
                  ? 'bg-[#22C55E] shadow-[0_12px_32px_rgba(34,197,94,0.32)] ring-8 ring-[#22C55E]/15'
                  : 'bg-[#EF4444] shadow-[0_12px_32px_rgba(239,68,68,0.32)] ring-8 ring-[#EF4444]/15'
              }`}
            >
              {available ? 'Available' : 'Unavailable'}
            </button>

            <p className="mt-6 text-[14.5px] text-[#4B5563]">
              Current Status:{' '}
              <span
                className={`font-bold ${
                  available ? 'text-[#16A34A]' : 'text-[#DC2626]'
                }`}
              >
                {available ? 'Available' : 'Unavailable'}
              </span>
            </p>
            <p className="mt-1.5 text-[12px] text-[#9CA3AF]">
              Tap the circle above to toggle status
            </p>
          </div>

          {/* CNG Tank Stock & Operating Settings */}
          <div className="space-y-5">
            {/* Tank Stock Card */}
            <form
              onSubmit={handleRefillTank}
              className="bg-white rounded-[16px] shadow-[0_8px_30px_rgba(15,23,42,0.06)] border border-[#EEF0F4] p-6"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-2 text-[16px] font-bold text-[#111827]">
                  <Gauge size={18} className="text-[#2FB974]" />
                  CNG Tank Stock
                </span>
                {isLowFuel && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold bg-red-50 text-[#DC2626]">
                    <AlertTriangle size={12} />
                    Low Stock
                  </span>
                )}
              </div>

              <div className="flex items-baseline justify-between text-[13.5px] mb-1">
                <span className="text-[#4B5563]">
                  Remaining:{' '}
                  <strong className="text-[#111827]">
                    {tankStock.remainingKg} / {tankStock.capacityKg} kg
                  </strong>
                </span>
                <span
                  className={`font-bold ${
                    isLowFuel ? 'text-[#DC2626]' : 'text-[#2FB974]'
                  }`}
                >
                  {tankPercent}%
                </span>
              </div>
              <p className="text-[12.5px] text-[#6B7280] mb-2.5">
                Used CNG:{' '}
                <strong className="text-[#111827]">{tankStock.usedKg} kg</strong>
              </p>

              <div className="w-full h-2.5 rounded-full bg-[#F3F4F6] overflow-hidden mb-4">
                <div
                  style={{ width: `${tankPercent}%` }}
                  className={`h-full rounded-full transition-all ${
                    isLowFuel ? 'bg-[#EF4444]' : 'bg-[#2FB974]'
                  }`}
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="50"
                  value={capacityInput}
                  onChange={(e) => setCapacityInput(e.target.value)}
                  aria-label="Tank capacity in kg"
                  className="w-[120px] h-[38px] rounded-[8px] border border-[#E5E7EB] px-3 text-[13.5px] text-[#111827] focus:border-[#2FB974] focus:outline-none"
                />
                <button
                  type="submit"
                  className="flex-1 h-[38px] rounded-[8px] bg-[#2FB974] hover:bg-[#28A667] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer border-0 transition"
                >
                  <RefreshCw size={14} />
                  <span>Refill Tank</span>
                </button>
              </div>
            </form>

            {/* Operating Hours & Slot Capacity Card */}
            <form
              onSubmit={handleSaveSettings}
              className="bg-white rounded-[16px] shadow-[0_8px_30px_rgba(15,23,42,0.06)] border border-[#EEF0F4] p-6"
            >
              <div className="flex items-center gap-2 text-[16px] font-bold text-[#111827] mb-3">
                <Clock size={18} className="text-[#1677FF]" />
                <span>Station Hours &amp; Slot Capacity</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-3">
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#6B7280] mb-1">
                    Open
                  </label>
                  <input
                    type="time"
                    value={settings.openTime}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, openTime: e.target.value }))
                    }
                    className="w-full h-[36px] rounded-[6px] border border-[#E5E7EB] px-2 text-[12.5px] text-[#111827]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#6B7280] mb-1">
                    Close
                  </label>
                  <input
                    type="time"
                    value={settings.closeTime}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, closeTime: e.target.value }))
                    }
                    className="w-full h-[36px] rounded-[6px] border border-[#E5E7EB] px-2 text-[12.5px] text-[#111827]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#6B7280] mb-1">
                    Max / Slot
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={settings.maxPerSlot}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        maxPerSlot: Number(e.target.value) || 1,
                      }))
                    }
                    className="w-full h-[36px] rounded-[6px] border border-[#E5E7EB] px-2 text-[12.5px] text-[#111827]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-[38px] rounded-[8px] bg-[#1677FF] hover:bg-[#0958D9] text-white text-[13px] font-semibold cursor-pointer border-0 transition"
              >
                Save Station Settings
              </button>

              {savedNote && (
                <p className="mt-2.5 text-[12.5px] font-medium text-[#2FB974]">
                  {savedNote}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </OwnerLayout>
  )
}
