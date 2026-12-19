import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MobileShell from '../../components/MobileShell'
import { BackHeader, BottomActionBar } from '../../components/PageChrome'
import { loadStoredVehicles } from './VehiclesPage'
import { syncVehicleToFirestore } from '../../services/firestoreSync'

export default function AddVehiclePage() {
  const navigate = useNavigate()
  const [vehicleNumber, setVehicleNumber] = useState('')
  const [make, setMake] = useState('')
  const [model, setModel] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()

    const cleanNumber = vehicleNumber.trim().toUpperCase()
    const cleanMake = make.trim()
    const cleanModel = model.trim()

    if (!cleanNumber || !cleanMake || !cleanModel) {
      setError('Please fill in Vehicle Number, Make, and Model.')
      return
    }

    const newVehicle = {
      id: `VH-${Date.now().toString().slice(-6)}`,
      vehicleNumber: cleanNumber,
      make: cleanMake,
      model: cleanModel,
      createdAt: new Date().toISOString(),
    }

    try {
      const existing = loadStoredVehicles()
      localStorage.setItem('cng_vehicles', JSON.stringify([...existing, newVehicle]))
    } catch {
      // Ignore storage failures
    }
    void syncVehicleToFirestore(newVehicle)
    window.dispatchEvent(new Event('cng-vehicles-updated'))

    navigate('/vehicles')
  }

  return (
    <MobileShell className="!px-0 !pt-0 !pb-0 justify-between">
      <form
        id="add-vehicle-form"
        onSubmit={handleSubmit}
        className="flex-1 overflow-y-auto bg-white flex flex-col"
      >
        <BackHeader onBack={() => navigate('/vehicles')} label="Back to vehicles" />

        <div className="px-5 sm:px-8 pt-5">
          {/* Vehicle Number */}
          <div className="mb-8">
            <label
              htmlFor="vehicle-number"
              className="block text-[15px] font-bold text-[#1A1A1A] mb-2.5"
            >
              Vehicle Number
            </label>
            <input
              id="vehicle-number"
              type="text"
              value={vehicleNumber}
              onChange={(e) => {
                setVehicleNumber(e.target.value.toUpperCase())
                if (error) setError('')
              }}
              placeholder="MH15JV7447"
              className="w-full pl-3 pb-2 text-[15.5px] font-semibold text-[#1D1D1F] placeholder:text-[#8E8E93] uppercase bg-transparent border-b border-[#3A3A3C] focus:border-[#2FB974] focus:outline-none transition-colors"
            />
          </div>

          {/* Make (Company Name) */}
          <div className="mb-8">
            <label
              htmlFor="vehicle-make"
              className="block text-[15px] font-bold text-[#1A1A1A] mb-2.5"
            >
              Make (Company Name)
            </label>
            <input
              id="vehicle-make"
              type="text"
              value={make}
              onChange={(e) => {
                setMake(e.target.value)
                if (error) setError('')
              }}
              placeholder="MARUTI"
              className="w-full pl-3 pb-2 text-[15.5px] font-semibold text-[#1D1D1F] placeholder:text-[#8E8E93] bg-transparent border-b border-[#3A3A3C] focus:border-[#2FB974] focus:outline-none transition-colors"
            />
          </div>

          {/* Model (Car Name) */}
          <div className="mb-6">
            <label
              htmlFor="vehicle-model"
              className="block text-[15px] font-bold text-[#1A1A1A] mb-2.5"
            >
              Model (Car Name)
            </label>
            <input
              id="vehicle-model"
              type="text"
              value={model}
              onChange={(e) => {
                setModel(e.target.value)
                if (error) setError('')
              }}
              placeholder="DZIRE"
              className="w-full pl-3 pb-2 text-[15.5px] font-semibold text-[#1D1D1F] placeholder:text-[#8E8E93] bg-transparent border-b border-[#3A3A3C] focus:border-[#2FB974] focus:outline-none transition-colors"
            />
          </div>

          {error && (
            <div className="mt-4 rounded-lg px-4 py-3 text-[13.5px] bg-red-50 border border-red-200 text-red-700">
              {error}
            </div>
          )}
        </div>
      </form>

      <BottomActionBar type="submit" form="add-vehicle-form">
        Add Vehicle
      </BottomActionBar>
    </MobileShell>
  )
}
