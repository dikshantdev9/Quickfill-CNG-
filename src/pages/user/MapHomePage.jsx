import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import L from 'leaflet'
import { Heart, Navigation } from 'lucide-react'
import MobileShell from '../../components/MobileShell'
import UserBottomNav from '../../components/UserBottomNav'
import { getAllCngStations } from '../../data/cngStations'
import { loadOwnerOrders } from '../../utils/bookingStore'
import { getStationLiveState } from '../../utils/stationStatusStore'

const NASHIK_CENTER = [19.991, 73.784]
const USER_LOCATION = [19.9922, 73.7898]

function createPumpMarkerIcon({
  isHighlighted = false,
  stationOnline = true,
  fuelAvailable = true,
} = {}) {
  const scale = isHighlighted ? 'transform:scale(1.22);' : ''
  let mainColor = '#D93B3B'
  let baseColor = '#B52B2B'

  if (!stationOnline) {
    mainColor = '#6B7280'
    baseColor = '#4B5563'
  } else if (!fuelAvailable) {
    mainColor = '#D97706'
    baseColor = '#B45309'
  } else if (isHighlighted) {
    mainColor = '#2FB974'
    baseColor = '#208954'
  }

  return L.divIcon({
    className: 'cng-pump-marker',
    iconSize: [26, 28],
    iconAnchor: [13, 26],
    html: `
      <div style="display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 1.5px 2.5px rgba(0,0,0,0.3));cursor:pointer;${scale}">
        <svg width="26" height="28" viewBox="0 0 26 28" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="4" y="2" width="14" height="22" rx="3" fill="${mainColor}"/>
          <rect x="6.5" y="4.5" width="9" height="6.5" rx="1" fill="#FFFFFF"/>
          <rect x="8" y="13.5" width="6" height="6" rx="1" fill="#FFFFFF" fill-opacity="0.9"/>
          <path d="M18 8.5H20.5C21.3 8.5 22 9.2 22 10V17.5C22 18.6 21.1 19.5 20 19.5C18.9 19.5 18 18.6 18 17.5V14.5" stroke="${mainColor}" stroke-width="2" stroke-linecap="round"/>
          <rect x="2.5" y="23.5" width="17" height="2.5" rx="1" fill="${baseColor}"/>
        </svg>
      </div>
    `,
  })
}

function createUserLocationIcon() {
  return L.divIcon({
    className: 'user-blue-dot',
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    html: `
      <div style="width:22px;height:22px;display:flex;align-items:center;justify-content:center;position:relative;">
        <span style="position:absolute;width:22px;height:22px;border-radius:9999px;background:rgba(26,115,232,0.22);"></span>
        <span style="width:11px;height:11px;border-radius:9999px;background:#1A73E8;border:2px solid #FFFFFF;box-shadow:0 1px 3px rgba(0,0,0,0.35);"></span>
      </div>
    `,
  })
}

export default function MapHomePage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const mapContainerRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const stationsLayerRef = useRef(null)
  const routeLayerRef = useRef(null)

  const [liveStations, setLiveStations] = useState(() =>
    getAllCngStations().map(getStationLiveState)
  )
  const [nearestAlert, setNearestAlert] = useState('')

  useEffect(() => {
    const syncStations = () => {
      const orders = loadOwnerOrders()
      setLiveStations(
        getAllCngStations().map((st) => {
          const live = getStationLiveState(st)
          const placedCount = orders.filter(
            (o) => o.status === 'Placed' && o.stationName === st.name
          ).length
          return {
            ...live,
            liveQueue: placedCount,
          }
        })
      )
    }
    syncStations()
    window.addEventListener('cng-station-status-updated', syncStations)
    window.addEventListener('cng-bookings-updated', syncStations)
    window.addEventListener('storage', syncStations)
    return () => {
      window.removeEventListener('cng-station-status-updated', syncStations)
      window.removeEventListener('cng-bookings-updated', syncStations)
      window.removeEventListener('storage', syncStations)
    }
  }, [])

  const directionStationId = searchParams.get('directionTo')
  const activeDirectionStation = useMemo(
    () =>
      directionStationId
        ? liveStations.find((s) => String(s.id) === String(directionStationId)) ||
          null
        : null,
    [directionStationId, liveStations]
  )

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return

    const map = L.map(mapContainerRef.current, {
      center: NASHIK_CENTER,
      zoom: 13,
      zoomControl: false,
      attributionControl: false,
    })

    const googleLayer = L.tileLayer(
      'https://mt1.google.com/vt/lyrs=m&hl=en&x={x}&y={y}&z={z}',
      {
        maxZoom: 19,
      }
    )

    let switchedToFallback = false
    googleLayer.on('tileerror', () => {
      if (switchedToFallback) return
      switchedToFallback = true
      map.removeLayer(googleLayer)
      L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
        { maxZoom: 19 }
      ).addTo(map)
    })

    googleLayer.addTo(map)

    L.marker(USER_LOCATION, {
      icon: createUserLocationIcon(),
      interactive: false,
      zIndexOffset: 500,
    }).addTo(map)

    stationsLayerRef.current = L.layerGroup().addTo(map)
    mapInstanceRef.current = map

    const handleResize = () => map.invalidateSize()
    window.addEventListener('resize', handleResize)
    const resizeTimer = setTimeout(handleResize, 120)

    return () => {
      clearTimeout(resizeTimer)
      window.removeEventListener('resize', handleResize)
      map.remove()
      mapInstanceRef.current = null
      stationsLayerRef.current = null
    }
  }, [])

  // Render station markers whenever live station statuses change
  useEffect(() => {
    const layer = stationsLayerRef.current
    if (!layer) return
    layer.clearLayers()

    liveStations.forEach((station) => {
      const marker = L.marker([station.lat, station.lng], {
        icon: createPumpMarkerIcon({
          stationOnline: station.stationOnline,
          fuelAvailable: station.fuelAvailable,
        }),
      }).addTo(layer)

      marker.on('click', () => {
        navigate(`/station/${station.id}`, { state: { station } })
      })
    })
  }, [liveStations, navigate])

  // Draw or clear direction route polyline when directionTo changes
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map) return

    if (routeLayerRef.current) {
      map.removeLayer(routeLayerRef.current)
      routeLayerRef.current = null
    }

    if (!activeDirectionStation) return

    const start = USER_LOCATION
    const end = [activeDirectionStation.lat, activeDirectionStation.lng]
    const midPoint = [
      (start[0] + end[0]) / 2 + 0.0018,
      (start[1] + end[1]) / 2 - 0.0014,
    ]

    const routeGroup = L.layerGroup().addTo(map)

    L.polyline([start, midPoint, end], {
      color: '#1A73E8',
      weight: 5,
      opacity: 0.9,
      lineJoin: 'round',
    }).addTo(routeGroup)

    L.marker(end, {
      icon: createPumpMarkerIcon({
        isHighlighted: true,
        stationOnline: activeDirectionStation.stationOnline,
        fuelAvailable: activeDirectionStation.fuelAvailable,
      }),
      zIndexOffset: 600,
    })
      .on('click', () => {
        navigate(`/station/${activeDirectionStation.id}`, {
          state: { station: activeDirectionStation },
        })
      })
      .addTo(routeGroup)

    routeLayerRef.current = routeGroup

    map.fitBounds([start, end], { padding: [70, 70], maxZoom: 15 })
  }, [activeDirectionStation, navigate])

  const handleRecenter = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(NASHIK_CENTER, 13, { duration: 0.6 })
    }
  }

  const handleRouteNearestOpen = () => {
    const openStations = liveStations
      .filter((s) => s.stationOnline && s.fuelAvailable)
      .sort((a, b) => a.distanceKm - b.distanceKm)

    if (openStations.length === 0) {
      setNearestAlert('No open CNG stations with fuel available right now.')
      setTimeout(() => setNearestAlert(''), 3500)
      return
    }

    setNearestAlert('')
    setSearchParams({ directionTo: String(openStations[0].id) })
  }

  const estimatedMinutes = activeDirectionStation
    ? Math.max(3, Math.round(activeDirectionStation.distanceKm * 2.8))
    : 0

  return (
    <MobileShell className="!px-0 !pt-0 !pb-0 relative overflow-hidden">
      {/* Full-bleed Map Area */}
      <div className="relative flex-1 w-full overflow-hidden bg-[#EDEDED]">
        <div ref={mapContainerRef} className="w-full h-full" />

        {/* 1-Tap Nearest Open Station Pill */}
        {!activeDirectionStation && (
          <button
            type="button"
            onClick={handleRouteNearestOpen}
            className="absolute top-3 left-3 z-[500] h-[36px] px-3.5 rounded-full bg-[#2FB974] hover:bg-[#28A667] text-white text-[12px] font-semibold shadow-[0_3px_10px_rgba(47,185,116,0.35)] inline-flex items-center gap-1.5 cursor-pointer border-0 active:scale-95 transition"
          >
            <Navigation size={13} />
            <span>Nearest Open</span>
          </button>
        )}

        {nearestAlert && (
          <div className="absolute top-14 left-3 right-14 z-[500] bg-red-50 border border-red-200 text-[#D9433D] text-[12px] font-semibold rounded-[8px] px-3 py-2 shadow">
            {nearestAlert}
          </div>
        )}

        {/* Active Directions Banner */}
        {activeDirectionStation && (
          <div className="absolute top-3 left-3 right-14 z-[500] bg-white/95 backdrop-blur-xs rounded-[10px] shadow-[0_2px_10px_rgba(0,0,0,0.18)] border border-black/10 px-3.5 py-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold text-[#1D1D1F] truncate">
                  {activeDirectionStation.name}
                </p>
                <p className="text-[11.5px] text-[#2FB974] font-medium mt-0.5">
                  {activeDirectionStation.distanceKm} km • ~{estimatedMinutes} min drive
                </p>
              </div>
              <button
                type="button"
                aria-label="Close directions"
                onClick={() => setSearchParams({})}
                className="text-[#6E6E73] hover:text-[#1D1D1F] text-[15px] leading-none px-1 cursor-pointer bg-transparent border-0"
              >
                ✕
              </button>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${activeDirectionStation.lat},${activeDirectionStation.lng}`}
                target="_blank"
                rel="noreferrer"
                className="text-[11.5px] font-semibold text-[#1A73E8] hover:underline"
              >
                Open in Google Maps →
              </a>
            </div>
          </div>
        )}

        {/* Top-Right My Location Crosshair Button */}
        <button
          type="button"
          onClick={handleRecenter}
          aria-label="Center map on current location"
          className="absolute top-3 right-3 z-[500] w-[38px] h-[38px] bg-white/95 hover:bg-white rounded-[2px] shadow-[0_1px_4px_rgba(0,0,0,0.22)] border border-black/10 flex items-center justify-center cursor-pointer active:scale-95 transition"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#5F6368"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="3" fill="#5F6368" />
            <circle cx="12" cy="12" r="7" />
            <line x1="12" y1="2" x2="12" y2="5" />
            <line x1="12" y1="19" x2="12" y2="22" />
            <line x1="2" y1="12" x2="5" y2="12" />
            <line x1="19" y1="12" x2="22" y2="12" />
          </svg>
        </button>

        {/* Nearby Stations Quick Strip (Bottom above watermark) */}
        {!activeDirectionStation && (
          <div className="absolute bottom-9 left-3 right-3 z-[500] grid grid-cols-2 gap-2">
            {liveStations.map((station) => {
              const statusDot = !station.stationOnline
                ? 'bg-[#6B7280]'
                : !station.fuelAvailable
                  ? 'bg-[#D97706]'
                  : 'bg-[#2FB974]'
              const statusText = !station.stationOnline
                ? 'Offline'
                : !station.fuelAvailable
                  ? 'No Fuel'
                  : 'Open'

              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() =>
                    navigate(`/station/${station.id}`, { state: { station } })
                  }
                  className="min-w-0 w-full bg-white/95 backdrop-blur-xs rounded-[12px] shadow-[0_4px_14px_rgba(0,0,0,0.14)] border border-black/10 p-2.5 text-left cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition"
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#3C3C43]">
                      <span className={`w-2 h-2 rounded-full ${statusDot}`} />
                      {statusText}
                      {station.isFavorite && (
                        <Heart
                          size={10}
                          className="fill-[#D9433D] text-[#D9433D] ml-0.5"
                        />
                      )}
                    </span>
                    <span className="text-[11px] font-bold text-[#2FB974]">
                      ₹{station.price}/kg
                    </span>
                  </div>
                  <p className="text-[12px] font-semibold text-[#1D1D1F] leading-tight line-clamp-1">
                    {station.name}
                  </p>
                  <p className="text-[10.5px] text-[#6E6E73] mt-0.5 truncate">
                    {station.distanceKm} km •{' '}
                    {station.liveQueue === 0
                      ? '0 bookings'
                      : `${station.liveQueue} ${station.liveQueue === 1 ? 'booking' : 'bookings'} (~${station.liveQueue * 3}m)`}
                  </p>
                </button>
              )
            })}
          </div>
        )}

        {/* Subtle Google Map Watermark (Bottom-Left) */}
        <div
          aria-hidden="true"
          className="absolute bottom-2 left-2.5 z-[500] pointer-events-none select-none text-[15px] font-semibold tracking-tight drop-shadow-[0_1px_1px_rgba(255,255,255,0.95)]"
        >
          <span className="text-[#4285F4]">G</span>
          <span className="text-[#EA4335]">o</span>
          <span className="text-[#FBBC05]">o</span>
          <span className="text-[#4285F4]">g</span>
          <span className="text-[#34A853]">l</span>
          <span className="text-[#EA4335]">e</span>
        </div>
      </div>

      {/* Bottom Green Navigation Bar */}
      <UserBottomNav />
    </MobileShell>
  )
}
