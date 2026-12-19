import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarCheck, LogOut, Palette, Wallet } from 'lucide-react'
import MobileShell from '../../components/MobileShell'
import UserBottomNav from '../../components/UserBottomNav'
import { getActiveUserProfile } from '../../utils/authStorage'
import { loadWalletBalance } from '../../utils/bookingStore'
import {
  THEME_OPTIONS,
  applyThemeMode,
  getStoredTheme,
  getThemeLabel,
} from '../../utils/theme'

function ProfileOutlineIcon() {
  return (
    <svg
      width="56"
      height="56"
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="32" cy="21" r="11" />
      <path d="M12 52C14.5 41 22.2 35.5 32 35.5C41.8 35.5 49.5 41 52 52" />
    </svg>
  )
}

export default function SettingsPage() {
  const navigate = useNavigate()
  const user = getActiveUserProfile()
  const [walletBalance, setWalletBalance] = useState(loadWalletBalance)

  const [themeMode, setThemeMode] = useState(getStoredTheme)
  const [themeMenuOpen, setThemeMenuOpen] = useState(false)

  useEffect(() => {
    const syncWallet = () => setWalletBalance(loadWalletBalance())
    syncWallet()
    window.addEventListener('cng-wallet-updated', syncWallet)
    window.addEventListener('storage', syncWallet)
    return () => {
      window.removeEventListener('cng-wallet-updated', syncWallet)
      window.removeEventListener('storage', syncWallet)
    }
  }, [])

  useEffect(() => {
    applyThemeMode(themeMode)

    if (themeMode !== 'system' || typeof window.matchMedia !== 'function') {
      return undefined
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleSystemChange = () => applyThemeMode('system')
    mediaQuery.addEventListener('change', handleSystemChange)
    return () => mediaQuery.removeEventListener('change', handleSystemChange)
  }, [themeMode])

  const handleSelectTheme = (nextMode) => {
    setThemeMode(nextMode)
    applyThemeMode(nextMode)
  }

  const handleLogout = () => {
    navigate('/login')
  }

  return (
    <MobileShell className="!px-0 !pt-0 !pb-0 justify-between">
      <div className="flex-1 overflow-y-auto bg-white">
        {/* Top Header */}
        <div className="px-4 pt-4 pb-3">
          <h1 className="text-[21px] font-bold text-[#2FB974]">Settings</h1>
        </div>

        {/* Divider */}
        <div className="mx-4 border-t border-[#E5E5EA]" />

        {/* Clickable User Profile Row */}
        <button
          type="button"
          onClick={() => navigate('/profile')}
          aria-label="Edit profile"
          className="w-full px-8 py-5 flex items-center justify-between gap-4 text-left bg-transparent border-0 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
        >
          <div className="flex items-center gap-7 min-w-0">
            <div className="shrink-0 text-[#111111] dark:text-neutral-100">
              {user.photo ? (
                <img
                  src={user.photo}
                  alt={user.name}
                  className="w-[56px] h-[56px] rounded-full object-cover border border-[#2FB974]/40"
                />
              ) : (
                <ProfileOutlineIcon />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[18px] font-bold text-[#111111] leading-snug truncate">
                {user.name}
              </p>
              <p className="text-[14px] font-bold text-[#111111] mt-0.5 truncate">
                {user.phone}
              </p>
              {user.city && (
                <p className="text-[12.5px] text-[#6E6E73] mt-0.5 truncate">
                  {user.city}
                </p>
              )}
            </div>
          </div>
          <span className="text-[13px] font-semibold text-[#2FB974] shrink-0">
            Edit ›
          </span>
        </button>

        {/* Divider */}
        <div className="mx-4 border-t border-[#E5E5EA]" />

        {/* Settings Menu */}
        <div className="px-6 pt-5 pb-6 space-y-2">
          <button
            type="button"
            onClick={() => navigate('/wallet')}
            className="w-full px-3 py-2.5 rounded-[10px] flex items-center justify-between text-left bg-transparent border-0 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <span className="flex items-center gap-3 text-[16.5px] text-[#222222] font-normal">
              <Wallet size={19} className="text-[#2FB974]" />
              <span>Wallet</span>
            </span>
            <span className="text-[16.5px] font-bold text-[#2FB974]">
              ₹ {walletBalance}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/bookings')}
            className="w-full px-3 py-2.5 rounded-[10px] flex items-center justify-between text-left bg-transparent border-0 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            <span className="flex items-center gap-3 text-[16.5px] text-[#222222] font-normal">
              <CalendarCheck size={19} className="text-[#2FB974]" />
              <span>Bookings</span>
            </span>
            <span className="text-[14px] text-[#8E8E93]">›</span>
          </button>

          {/* Theme Selector Option */}
          <div>
            <button
              type="button"
              onClick={() => setThemeMenuOpen((prev) => !prev)}
              aria-expanded={themeMenuOpen}
              className="w-full px-3 py-2.5 rounded-[10px] flex items-center justify-between text-left bg-transparent border-0 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              <span className="flex items-center gap-3 text-[16.5px] text-[#222222] font-normal">
                <Palette size={19} className="text-[#2FB974]" />
                <span>Theme</span>
              </span>
              <span className="text-[14px] font-semibold text-[#2FB974]">
                {getThemeLabel(themeMode)} {themeMenuOpen ? '▾' : '›'}
              </span>
            </button>

            {themeMenuOpen && (
              <div className="mt-2 mx-2 rounded-[10px] border border-[#E5E5EA] bg-[#F5F6F7] p-1.5 space-y-1">
                {THEME_OPTIONS.map((option) => {
                  const isSelected = themeMode === option.id
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => handleSelectTheme(option.id)}
                      className={`w-full px-3 py-2 rounded-[7px] flex items-center justify-between text-[14px] cursor-pointer border-0 transition-colors ${
                        isSelected
                          ? 'bg-[#2FB974] text-white font-semibold'
                          : 'bg-transparent text-[#222222] hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <span>{option.label}</span>
                      {isSelected && (
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full px-3 py-2.5 rounded-[10px] flex items-center gap-3 text-left bg-transparent border-0 cursor-pointer hover:bg-red-50/70 dark:hover:bg-red-950/30 transition-colors"
          >
            <LogOut size={19} className="text-[#D9433D]" />
            <span className="text-[16.5px] font-bold text-[#D9433D]">Logout</span>
          </button>
        </div>
      </div>

      {/* Bottom Green Navigation Bar */}
      <UserBottomNav />
    </MobileShell>
  )
}
