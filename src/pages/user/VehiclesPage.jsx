import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MobileShell from '../../components/MobileShell'
import UserBottomNav from '../../components/UserBottomNav'
import { deleteVehiclesFromFirestore } from '../../services/firestoreSync'

const DEFAULT_VEHICLES = [
  {
    id: 'VH-1',
    vehicleNumber: 'MH15RT6767',
    make: 'honda',
    model: 'Aura',
  },
]

function CarOutlineIcon() {
  return (
    <svg
      width="42"
      height="32"
      viewBox="0 0 42 32"
      fill="none"
      stroke="#2FB974"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 19.5V16.5C5 15.4 5.7 14.4 6.8 14.1L9.5 13.3L12.8 8.4C13.4 7.5 14.4 7 15.5 7H25.2C26.5 7 27.6 7.7 28.3 8.8L31.2 13.4L34.8 14.1C36.1 14.4 37 15.5 37 16.8V19.5C37 20.3 36.3 21 35.5 21H33.5" />
      <line x1="14.5" y1="21" x2="26.5" y2="21" />
      <line x1="5" y1="21" x2="7.5" y2="21" />
      <circle cx="11" cy="21.5" r="3.2" />
      <circle cx="30" cy="21.5" r="3.2" />
      <path d="M12.5 13.3H28.5" />
      <line x1="20.5" y1="7.2" x2="20.5" y2="13.3" />
    </svg>
  )
}

export function loadStoredVehicles() {
  try {
    const raw = localStorage.getItem('cng_vehicles')
    if (raw === null) {
      localStorage.setItem('cng_vehicles', JSON.stringify(DEFAULT_VEHICLES))
      return DEFAULT_VEHICLES
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : DEFAULT_VEHICLES
  } catch {
    return DEFAULT_VEHICLES
  }
}

export default function VehiclesPage() {
  const navigate = useNavigate()
  const [vehicles, setVehicles] = useState(loadStoredVehicles)
  const [selectedIds, setSelectedIds] = useState([])
  const longPressTimerRef = useRef(null)
  const didLongPressRef = useRef(false)

  const selectionMode = selectedIds.length > 0

  useEffect(() => {
    const syncVehicles = () => setVehicles(loadStoredVehicles())
    syncVehicles()
    window.addEventListener('cng-vehicles-updated', syncVehicles)
    window.addEventListener('storage', syncVehicles)
    return () => {
      window.removeEventListener('cng-vehicles-updated', syncVehicles)
      window.removeEventListener('storage', syncVehicles)
      if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current)
    }
  }, [])

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handlePointerDown = (id) => {
    didLongPressRef.current = false
    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current)
    longPressTimerRef.current = setTimeout(() => {
      didLongPressRef.current = true
      setSelectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
    }, 450)
  }

  const clearLongPressTimer = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current)
      longPressTimerRef.current = null
    }
  }

  const handleRowClick = (id) => {
    if (didLongPressRef.current) {
      didLongPressRef.current = false
      return
    }
    if (selectionMode) {
      toggleSelect(id)
    }
  }

  const handleRemoveSelected = () => {
    if (selectedIds.length === 0) return
    const removedIds = [...selectedIds]
    const updated = vehicles.filter((v) => !removedIds.includes(v.id))
    setVehicles(updated)
    setSelectedIds([])
    try {
      localStorage.setItem('cng_vehicles', JSON.stringify(updated))
    } catch {
      // Ignore storage failures
    }
    void deleteVehiclesFromFirestore(removedIds)
    window.dispatchEvent(new Event('cng-vehicles-updated'))
  }

  return (
    <MobileShell className="!px-0 !pt-0 !pb-0 justify-between">
      <div className="flex-1 overflow-y-auto bg-white">
        {/* Top Header */}
        <div className="px-4 pt-4 pb-3 flex items-center justify-between">
          {selectionMode ? (
            <>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  aria-label="Cancel selection"
                  className="p-1 text-[#1D1D1F] hover:opacity-70 cursor-pointer bg-transparent border-0 text-[18px] leading-none"
                >
                  ✕
                </button>
                <span className="text-[17px] font-semibold text-[#1D1D1F]">
                  {selectedIds.length} Selected
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRemoveSelected}
                  className="bg-[#E53935] hover:bg-[#D32F2F] active:scale-[0.98] text-white text-[13.5px] font-medium px-3.5 py-1.5 rounded-[5px] shadow-[0_2px_6px_rgba(229,57,53,0.25)] cursor-pointer border-0 transition"
                >
                  Remove
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/vehicles/add')}
                  className="bg-[#2FB974] hover:bg-[#28A667] active:scale-[0.98] text-white text-[13.5px] font-medium px-3 py-1.5 rounded-[5px] shadow-[0_2px_6px_rgba(47,185,116,0.25)] cursor-pointer border-0 transition"
                >
                  Add +
                </button>
              </div>
            </>
          ) : (
            <>
              <h1 className="text-[21px] font-bold text-[#2FB974]">Vehicle</h1>
              <button
                type="button"
                onClick={() => navigate('/vehicles/add')}
                className="bg-[#2FB974] hover:bg-[#28A667] active:scale-[0.98] text-white text-[13.5px] font-medium px-3.5 py-1.5 rounded-[5px] shadow-[0_2px_6px_rgba(47,185,116,0.25)] cursor-pointer border-0 transition"
              >
                Add +
              </button>
            </>
          )}
        </div>

        {/* Vehicle List */}
        {vehicles.length === 0 ? (
          <div className="px-6 pt-16 text-center">
            <p className="text-[15px] text-[#6E6E73]">No vehicles added yet.</p>
            <button
              type="button"
              onClick={() => navigate('/vehicles/add')}
              className="mt-4 bg-[#2FB974] hover:bg-[#28A667] text-white text-[14px] font-medium px-4 py-2 rounded-[6px] cursor-pointer border-0"
            >
              Add Vehicle
            </button>
          </div>
        ) : (
          <div className="px-4 pt-1 pb-6 space-y-2.5">
            {vehicles.map((vehicle) => {
              const isSelected = selectedIds.includes(vehicle.id)
              return (
                <div
                  key={vehicle.id}
                  onPointerDown={() => handlePointerDown(vehicle.id)}
                  onPointerUp={clearLongPressTimer}
                  onPointerLeave={clearLongPressTimer}
                  onPointerCancel={clearLongPressTimer}
                  onContextMenu={(e) => {
                    e.preventDefault()
                    toggleSelect(vehicle.id)
                  }}
                  onClick={() => handleRowClick(vehicle.id)}
                  className={`px-4 py-3.5 rounded-[12px] border flex items-center justify-between gap-4 select-none transition-all ${
                    selectionMode ? 'cursor-pointer' : ''
                  } ${
                    isSelected
                      ? 'bg-[#EAF9F1] border-[#2FB974]/50 ring-1 ring-[#2FB974]/30'
                      : 'bg-[#F5F6F7] border-[#E5E5EA] hover:border-[#2FB974]/40'
                  }`}
                >
                  <div className="flex items-center gap-5 min-w-0">
                    <div className="shrink-0">
                      <CarOutlineIcon />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[15.5px] font-bold text-[#2FB974] tracking-wide truncate">
                        {vehicle.vehicleNumber}
                      </p>
                      <p className="text-[14.5px] text-[#1D1D1F] mt-0.5 truncate">
                        {vehicle.make} | {vehicle.model}
                      </p>
                    </div>
                  </div>

                  {selectionMode && (
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-[#2FB974] border-[#2FB974] text-white'
                          : 'border-[#C7C7CC] bg-white'
                      }`}
                    >
                      {isSelected && (
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Bottom Green Navigation Bar */}
      <UserBottomNav />
    </MobileShell>
  )
}
