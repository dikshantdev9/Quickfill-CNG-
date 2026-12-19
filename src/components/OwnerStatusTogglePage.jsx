import React, { useEffect, useState } from 'react'
import OwnerLayout from './OwnerLayout'
import {
  STATION_ONLINE_KEY,
  notifyStationStatusUpdated,
  setOwnerStationOnline,
} from '../utils/stationStatusStore'

export default function OwnerStatusTogglePage({
  title,
  storageKey,
  activeLabel,
  inactiveLabel,
}) {
  const readStatus = () => {
    try {
      const raw = localStorage.getItem(storageKey)
      return raw === null ? true : raw === 'true'
    } catch {
      return true
    }
  }

  const [isActive, setIsActive] = useState(readStatus)

  useEffect(() => {
    const sync = () => setIsActive(readStatus())
    window.addEventListener('cng-station-status-updated', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('cng-station-status-updated', sync)
      window.removeEventListener('storage', sync)
    }
  }, [storageKey])

  const handleToggle = () => {
    const next = !isActive
    setIsActive(next)
    if (storageKey === STATION_ONLINE_KEY) {
      setOwnerStationOnline(next)
      return
    }
    try {
      localStorage.setItem(storageKey, String(next))
    } catch {
      // Ignore storage failures
    }
    notifyStationStatusUpdated()
  }

  const statusText = isActive ? activeLabel : inactiveLabel

  return (
    <OwnerLayout>
      <div className="min-h-[calc(100dvh-5.5rem)] md:min-h-[calc(100vh-4rem)] flex items-center justify-center p-1 sm:p-4">
        <div className="bg-white rounded-[16px] shadow-[0_8px_30px_rgba(15,23,42,0.06)] border border-[#EEF0F4] px-6 py-8 sm:px-10 sm:py-10 flex flex-col items-center text-center max-w-[360px] w-full">
          <h1 className="text-[22px] font-bold text-[#111827] mb-7">{title}</h1>

          <button
            type="button"
            onClick={handleToggle}
            className={`w-[164px] h-[164px] rounded-full flex items-center justify-center text-white text-[20px] font-bold cursor-pointer border-0 transition-all hover:scale-[1.03] active:scale-[0.98] ${
              isActive
                ? 'bg-[#22C55E] shadow-[0_12px_32px_rgba(34,197,94,0.32)] ring-8 ring-[#22C55E]/15'
                : 'bg-[#EF4444] shadow-[0_12px_32px_rgba(239,68,68,0.32)] ring-8 ring-[#EF4444]/15'
            }`}
          >
            {statusText}
          </button>

          <p className="mt-6 text-[14.5px] text-[#4B5563]">
            Current Status:{' '}
            <span
              className={`font-bold ${
                isActive ? 'text-[#16A34A]' : 'text-[#DC2626]'
              }`}
            >
              {statusText}
            </span>
          </p>
          <p className="mt-1.5 text-[12px] text-[#9CA3AF]">
            Tap the circle above to toggle status
          </p>
        </div>
      </div>
    </OwnerLayout>
  )
}
