import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

function HomeTabIcon({ active }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke={active ? '#3C6E58' : '#1A1A1A'}
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4.5 10.5L12 4.5L19.5 10.5V18.5C19.5 19.6 18.6 20.5 17.5 20.5H6.5C5.4 20.5 4.5 19.6 4.5 18.5V10.5Z" />
      <path d="M9.5 15.2C10.3 16.1 11.1 16.5 12 16.5C12.9 16.5 13.7 16.1 14.5 15.2" />
    </svg>
  )
}

function ScooterTabIcon({ active }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke={active ? '#3C6E58' : '#1A1A1A'}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="6.5" cy="16.5" r="2.5" />
      <circle cx="17.5" cy="16.5" r="2.5" />
      <path d="M4.5 14.2C5.2 12.6 7.1 11.8 9.2 12.2L11.2 15.5H15" />
      <path d="M6.8 11.8H10.5" />
      <path d="M15.2 15.5L14.2 8.2H16.5" />
      <path d="M14.2 8.2L12.8 7.5" />
      <path d="M14.8 12.2C16.8 12.2 18.4 13.3 19 14.8" />
    </svg>
  )
}

function SlidersTabIcon({ active }) {
  const color = active ? '#3C6E58' : '#1A1A1A'
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="7.5" cy="8" r="2.3" />
      <line x1="12.5" y1="8" x2="19.5" y2="8" />
      <line x1="4.5" y1="16" x2="11.5" y2="16" />
      <circle cx="16.5" cy="16" r="2.3" />
    </svg>
  )
}

const NAV_ITEMS = [
  { key: 'home', label: 'Map Home', path: '/home', Icon: HomeTabIcon },
  { key: 'vehicles', label: 'Vehicles', path: '/vehicles', Icon: ScooterTabIcon },
  { key: 'settings', label: 'Settings', path: '/settings', Icon: SlidersTabIcon },
]

export default function UserBottomNav() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <nav
      aria-label="User navigation"
      className="w-full min-h-[64px] pb-[env(safe-area-inset-bottom)] bg-[#2FB974] grid grid-cols-3 items-center shrink-0 z-[600]"
    >
      {NAV_ITEMS.map(({ key, label, path, Icon }) => {
        const isActive = location.pathname === path
        return (
          <button
            key={key}
            type="button"
            aria-label={label}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => navigate(path)}
            className="h-[64px] flex items-center justify-center cursor-pointer bg-transparent border-0 focus:outline-none"
          >
            <span
              className={`w-[46px] h-[46px] rounded-full flex items-center justify-center transition-all ${
                isActive ? 'bg-white shadow-[0_2px_6px_rgba(0,0,0,0.12)]' : 'bg-transparent hover:bg-white/15'
              }`}
            >
              <Icon active={isActive} />
            </span>
          </button>
        )
      })}
    </nav>
  )
}
