import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  Building2,
  Clock,
  Hash,
  Heart,
  IndianRupee,
  MapPin,
  Phone,
} from 'lucide-react'
import MobileShell from '../../components/MobileShell'
import CngLogoIcon from '../../components/CngLogoIcon'
import { BottomActionBar } from '../../components/PageChrome'
import { getAllCngStations } from '../../data/cngStations'
import { loadOwnerOrders } from '../../utils/bookingStore'
import {
  getStationLiveState,
  toggleFavoriteStation,
} from '../../utils/stationStatusStore'

export default function StationDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()

  const allStations = getAllCngStations()
  const baseStation =
    location.state?.station ||
    allStations.find((s) => String(s.id) === String(id)) ||
    allStations[0]

  const [station, setStation] = useState(() => getStationLiveState(baseStation))
  const [liveQueue, setLiveQueue] = useState(0)

  useEffect(() => {
    const syncStation = () => {
      setStation(getStationLiveState(baseStation))
      const placedForStation = loadOwnerOrders().filter(
        (o) => o.status === 'Placed' && o.stationName === baseStation.name
      ).length
      setLiveQueue(placedForStation)
    }
    syncStation()
    window.addEventListener('cng-station-status-updated', syncStation)
    window.addEventListener('cng-bookings-updated', syncStation)
    window.addEventListener('storage', syncStation)
    return () => {
      window.removeEventListener('cng-station-status-updated', syncStation)
      window.removeEventListener('cng-bookings-updated', syncStation)
      window.removeEventListener('storage', syncStation)
    }
  }, [baseStation])

  const googleDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${station.lat},${station.lng}`

  const handleInAppDirections = () => {
    navigate(`/home?directionTo=${station.id}`)
  }

  const handleToggleFavorite = () => {
    toggleFavoriteStation(station.id)
    setStation(getStationLiveState(baseStation))
  }

  const estimatedWaitMins = liveQueue * 3

  return (
    <MobileShell className="!px-0 !pt-0 !pb-0 justify-between">
      {/* Main Content */}
      <div className="flex-1 overflow-y-auto bg-white pb-6">
        {/* Top Back + Favorite Header */}
        <div className="px-4 pt-4 pb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('/home')}
            aria-label="Back to map"
            className="p-1 -ml-1 text-[#1A1A1A] hover:opacity-70 cursor-pointer bg-transparent border-0 flex items-center"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </button>

          <button
            type="button"
            onClick={handleToggleFavorite}
            aria-label={
              station.isFavorite ? 'Remove from favorites' : 'Save to favorites'
            }
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold border cursor-pointer transition ${
              station.isFavorite
                ? 'bg-red-50 border-red-200 text-[#D9433D]'
                : 'bg-[#F5F6F7] border-[#E5E5EA] text-[#555558] hover:border-red-200'
            }`}
          >
            <Heart
              size={14}
              className={station.isFavorite ? 'fill-[#D9433D] text-[#D9433D]' : ''}
            />
            <span>{station.isFavorite ? 'Saved' : 'Favorite'}</span>
          </button>
        </div>

        {/* Station Logo + Title + Description */}
        <div className="px-5 pt-2 pb-4 flex items-start gap-3.5 sm:gap-4">
          <CngLogoIcon className="w-[68px] h-[68px] sm:w-[82px] sm:h-[82px] shrink-0 drop-shadow-xs" />
          <div className="flex-1 min-w-0 pt-0.5">
            <h1 className="text-[19.5px] leading-[1.3] font-bold text-[#32B377]">
              {station.name}
            </h1>
            <p className="mt-1.5 text-[13px] leading-[1.45] text-[#4A4A4F]">
              {station.description}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  station.stationOnline
                    ? 'bg-[#EAF9F1] text-[#1F7A4F]'
                    : 'bg-red-50 text-[#D9433D]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    station.stationOnline ? 'bg-[#2FB974]' : 'bg-[#D9433D]'
                  }`}
                />
                {station.stationOnline ? 'Online' : 'Offline'}
              </span>

              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  station.fuelAvailable
                    ? 'bg-[#EAF9F1] text-[#1F7A4F]'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {station.fuelAvailable ? 'Fuel Available' : 'Fuel Unavailable'}
              </span>
            </div>
          </div>
        </div>

        {/* Live Offline / Fuel Unavailable Warning Banner */}
        {(!station.stationOnline || !station.fuelAvailable) && (
          <div className="mx-5 mb-4 rounded-[10px] bg-red-50 border border-red-200 px-3.5 py-2.5 text-[13px] font-semibold text-[#D9433D]">
            {!station.stationOnline
              ? 'Station is Offline — Slot booking is currently paused.'
              : 'Fuel Unavailable — CNG is currently out of stock at this station.'}
          </div>
        )}

        {/* Details Card */}
        <div className="mx-5 rounded-[14px] bg-[#F5F6F7] border border-[#E5E5EA] p-4 space-y-3.5 text-[14.5px] text-[#4A4A4F]">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2.5 text-[#555558]">
              <IndianRupee size={16} className="text-[#2FB974]" />
              <span>CNG Price</span>
            </span>
            <span className="font-bold text-[#1D1D1F] text-[15.5px]">
              ₹ {station.price} / kg
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2.5 text-[#555558]">
              <Clock size={16} className="text-[#2FB974]" />
              <span>Live Queue</span>
            </span>
            <span className="font-semibold text-[#1D1D1F] text-[13.5px]">
              {liveQueue} {liveQueue === 1 ? 'booking' : 'bookings'} •{' '}
              {liveQueue === 0 ? 'No wait' : `~${estimatedWaitMins} min wait`}
            </span>
          </div>

          <div className="border-t border-[#EAECEF]" />

          <div className="flex items-start justify-between gap-2">
            <span className="flex items-start gap-2.5">
              <MapPin size={16} className="text-[#2FB974] shrink-0 mt-0.5" />
              <span>{station.address}</span>
            </span>
            <button
              type="button"
              onClick={handleInAppDirections}
              aria-label="Show directions on map"
              title="Show route on map"
              className="shrink-0 hover:scale-110 transition-transform cursor-pointer bg-transparent border-0 p-0.5"
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <polygon points="3,6 9,3 9,18 3,21" fill="#70C1B3" />
                <polygon points="9,3 15,6 15,21 9,18" fill="#4EA8DE" />
                <polygon points="15,6 21,3 21,18 15,21" fill="#90BE6D" />
                <circle cx="15" cy="9" r="2.2" fill="#E63946" />
              </svg>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <Building2 size={16} className="text-[#2FB974] shrink-0" />
            <span>City: {station.city}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <Hash size={16} className="text-[#2FB974] shrink-0" />
            <span>Postal Code: {station.postalCode}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <Phone size={16} className="text-[#2FB974] shrink-0" />
            <span>Contact: {station.contact}</span>
          </div>
        </div>

        {/* Direction Options */}
        <div className="px-5 pt-4 pb-5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleInAppDirections}
            className="flex-1 min-w-[175px] h-[44px] px-3 rounded-[10px] border border-[#2FB974] bg-[#EAF9F1] hover:bg-[#DCF4E7] text-[#1F7A4F] text-[13.5px] sm:text-[14px] font-semibold flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer transition-colors"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polygon points="3 11 22 2 13 21 11 13 3 11" />
            </svg>
            <span>Get Directions ({station.distanceKm} km)</span>
          </button>

          <a
            href={googleDirectionsUrl}
            target="_blank"
            rel="noreferrer"
            className="h-[44px] px-3.5 rounded-[10px] border border-[#D1D1D6] bg-white hover:bg-neutral-50 text-[#3C3C43] text-[13.5px] font-medium flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>Google Maps</span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
          </a>
        </div>
      </div>

      <BottomActionBar
        onClick={() => navigate(`/station/${station.id}/book`, { state: { station } })}
      >
        Book Slot
      </BottomActionBar>
    </MobileShell>
  )
}
