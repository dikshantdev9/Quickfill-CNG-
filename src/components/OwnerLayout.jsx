import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  ChevronDown,
  ChevronRight,
  FileText,
  LayoutGrid,
  LogOut,
  Menu,
  Moon,
  PieChart,
  RefreshCw,
  Sun,
  UserSquare2,
  X,
} from 'lucide-react'
import {
  applyThemeMode,
  getStoredTheme,
  resolveIsDark,
} from '../utils/theme'
import { getActiveOwnerSession } from '../utils/ownerAuthStore'

const UPDATE_SUBMENU = [
  { label: 'Fuel Available', path: '/owner/update/fuel' },
  { label: 'Is CNG Station Active', path: '/owner/update/status' },
  { label: 'Update Pricing', path: '/owner/update/pricing' },
]

export default function OwnerLayout({ children }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [ordersExpanded, setOrdersExpanded] = useState(
    location.pathname.startsWith('/owner/orders')
  )
  const [updateExpanded, setUpdateExpanded] = useState(
    location.pathname.startsWith('/owner/update')
  )
  const [isDark, setIsDark] = useState(() => resolveIsDark(getStoredTheme()))
  const activeOwner = getActiveOwnerSession()

  useEffect(() => {
    const syncTheme = () => setIsDark(resolveIsDark(getStoredTheme()))
    window.addEventListener('cng-theme-updated', syncTheme)
    window.addEventListener('storage', syncTheme)
    return () => {
      window.removeEventListener('cng-theme-updated', syncTheme)
      window.removeEventListener('storage', syncTheme)
    }
  }, [])

  const handleToggleTheme = () => {
    const nextMode = isDark ? 'light' : 'dark'
    applyThemeMode(nextMode)
    setIsDark(!isDark)
  }

  const handleNav = (path) => {
    navigate(path)
    setMobileMenuOpen(false)
  }

  const isDashboard = location.pathname === '/owner/dashboard'
  const isAnalytics = location.pathname === '/owner/analytics'
  const isOrders = location.pathname.startsWith('/owner/orders')
  const isUpdate = location.pathname.startsWith('/owner/update')
  const isWorkers = location.pathname.startsWith('/owner/workers')

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white">
      <div className="px-6 pt-6 pb-7 flex items-center justify-between">
        <div>
          <button
            type="button"
            onClick={() => handleNav('/owner/dashboard')}
            className="text-[22px] font-bold text-[#2FB974] tracking-tight bg-transparent border-0 p-0 cursor-pointer block leading-tight"
          >
            QuickFill
          </button>
          <span className="text-[11px] font-medium text-[#6B7280] tracking-wide block truncate max-w-[160px]">
            {activeOwner?.stationName || 'Station Owner Panel'}
          </span>
        </div>
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setMobileMenuOpen(false)}
          className="md:hidden text-[#4B5563] bg-transparent border-0 p-1 cursor-pointer"
        >
          <X size={20} />
        </button>
      </div>

      <nav aria-label="Owner sidebar" className="px-3 space-y-1.5 flex-1">
        {/* Dashboard */}
        <button
          type="button"
          onClick={() => handleNav('/owner/dashboard')}
          className={`w-full px-3.5 py-2.5 rounded-[8px] flex items-center justify-between text-[14px] cursor-pointer border-0 transition-colors ${
            isDashboard
              ? 'bg-[#EAF9F1] text-[#1F7A4F] font-semibold'
              : 'bg-transparent text-[#374151] font-normal hover:bg-[#F8FAFC]'
          }`}
        >
          <span className="flex items-center gap-3">
            <LayoutGrid
              size={17}
              strokeWidth={1.9}
              className={isDashboard ? 'text-[#2FB974]' : 'text-[#6B7280]'}
            />
            <span>Dashboard</span>
          </span>
        </button>

        {/* Analytics */}
        <button
          type="button"
          onClick={() => handleNav('/owner/analytics')}
          className={`w-full px-3.5 py-2.5 rounded-[8px] flex items-center justify-between text-[14px] cursor-pointer border-0 transition-colors ${
            isAnalytics
              ? 'bg-[#EAF9F1] text-[#1F7A4F] font-semibold'
              : 'bg-transparent text-[#374151] font-normal hover:bg-[#F8FAFC]'
          }`}
        >
          <span className="flex items-center gap-3">
            <PieChart
              size={17}
              strokeWidth={1.9}
              className={isAnalytics ? 'text-[#2FB974]' : 'text-[#6B7280]'}
            />
            <span>Analytics</span>
          </span>
        </button>

        {/* Orders (Expandable) */}
        <div>
          <button
            type="button"
            onClick={() => {
              setOrdersExpanded((prev) => !prev)
              if (!isOrders) {
                setOrdersExpanded(true)
                handleNav('/owner/orders')
              }
            }}
            className={`w-full px-3.5 py-2.5 rounded-[8px] flex items-center justify-between text-[14px] cursor-pointer border-0 transition-colors ${
              isOrders
                ? 'bg-[#EAF9F1] text-[#1F7A4F] font-semibold'
                : 'bg-transparent text-[#374151] font-normal hover:bg-[#F8FAFC]'
            }`}
          >
            <span className="flex items-center gap-3">
              <FileText
                size={17}
                strokeWidth={1.9}
                className={isOrders ? 'text-[#2FB974]' : 'text-[#6B7280]'}
              />
              <span>Orders</span>
            </span>
            {ordersExpanded || isOrders ? (
              <ChevronDown size={15} className="text-[#6B7280]" />
            ) : (
              <ChevronRight size={15} className="text-[#6B7280]" />
            )}
          </button>

          {(ordersExpanded || isOrders) && (
            <div className="mt-1 pl-9 pr-2">
              <button
                type="button"
                onClick={() => handleNav('/owner/orders')}
                className={`w-full text-left px-2.5 py-2 rounded-[6px] text-[13.5px] cursor-pointer border-0 transition-colors ${
                  isOrders
                    ? 'text-[#1F7A4F] font-semibold bg-[#F8FAFC]'
                    : 'text-[#4B5563] hover:text-[#111827] bg-transparent'
                }`}
              >
                View Orders
              </button>
            </div>
          )}
        </div>

        {/* Update (Expandable) */}
        <div>
          <button
            type="button"
            onClick={() => {
              setUpdateExpanded((prev) => !prev)
              if (!isUpdate) {
                setUpdateExpanded(true)
                handleNav('/owner/update/fuel')
              }
            }}
            className={`w-full px-3.5 py-2.5 rounded-[8px] flex items-center justify-between text-[14px] cursor-pointer border-0 transition-colors ${
              isUpdate
                ? 'bg-[#EAF9F1] text-[#1F7A4F] font-semibold'
                : 'bg-transparent text-[#374151] font-normal hover:bg-[#F8FAFC]'
            }`}
          >
            <span className="flex items-center gap-3">
              <RefreshCw
                size={17}
                strokeWidth={1.9}
                className={isUpdate ? 'text-[#2FB974]' : 'text-[#6B7280]'}
              />
              <span>Update</span>
            </span>
            {updateExpanded || isUpdate ? (
              <ChevronDown size={15} className="text-[#6B7280]" />
            ) : (
              <ChevronRight size={15} className="text-[#6B7280]" />
            )}
          </button>

          {(updateExpanded || isUpdate) && (
            <div className="mt-1 pl-8 pr-2 space-y-1">
              {UPDATE_SUBMENU.map((item) => {
                const subActive = location.pathname === item.path
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => handleNav(item.path)}
                    className={`w-full text-left px-2.5 py-2 rounded-[6px] text-[13px] cursor-pointer border-0 transition-colors ${
                      subActive
                        ? 'text-[#1F7A4F] font-semibold bg-[#F8FAFC]'
                        : 'text-[#4B5563] hover:text-[#111827] bg-transparent'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Worker */}
        <button
          type="button"
          onClick={() => handleNav('/owner/workers')}
          className={`w-full px-3.5 py-2.5 rounded-[8px] flex items-center justify-between text-[14px] cursor-pointer border-0 transition-colors ${
            isWorkers
              ? 'bg-[#EAF9F1] text-[#1F7A4F] font-semibold'
              : 'bg-transparent text-[#374151] font-normal hover:bg-[#F8FAFC]'
          }`}
        >
          <span className="flex items-center gap-3">
            <UserSquare2
              size={17}
              strokeWidth={1.9}
              className={isWorkers ? 'text-[#2FB974]' : 'text-[#6B7280]'}
            />
            <span>Worker</span>
          </span>
        </button>
      </nav>

      {/* Owner Theme Toggle & Logout */}
      <div className="px-3 py-4 border-t border-[#EEF0F4] space-y-1.5">
        <button
          type="button"
          onClick={handleToggleTheme}
          className="w-full px-3.5 py-2.5 rounded-[8px] flex items-center justify-between text-[14px] font-medium text-[#374151] hover:bg-[#F8FAFC] bg-transparent border-0 cursor-pointer transition-colors"
        >
          <span className="flex items-center gap-3">
            {isDark ? (
              <Sun size={17} strokeWidth={1.9} className="text-[#F59E0B]" />
            ) : (
              <Moon size={17} strokeWidth={1.9} className="text-[#4B5563]" />
            )}
            <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            try {
              localStorage.removeItem('cng_owner_session')
            } catch {
              // Ignore storage failures
            }
            handleNav('/owner/login')
          }}
          className="w-full px-3.5 py-2.5 rounded-[8px] flex items-center gap-3 text-[14px] font-medium text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/30 bg-transparent border-0 cursor-pointer transition-colors"
        >
          <LogOut size={17} strokeWidth={1.9} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-[100dvh] w-full bg-[#F5F7FA] flex">
      {/* Desktop Fixed/Sticky Sidebar */}
      <aside className="hidden md:block w-[225px] lg:w-[240px] shrink-0 bg-white border-r border-[#EEF0F4] md:sticky md:top-0 md:h-screen md:overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="w-[250px] max-w-[82vw] bg-white h-full overflow-y-auto pb-[env(safe-area-inset-bottom)] shadow-xl">
            {sidebarContent}
          </div>
          <div
            className="flex-1 bg-black/35"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Mobile Top Bar */}
        <header className="md:hidden sticky top-0 z-40 bg-white border-b border-[#EEF0F4] px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[18px] font-bold text-[#2FB974] leading-tight block">
              QuickFill
            </span>
            <span className="text-[11px] font-medium text-[#6B7280] block truncate max-w-[220px]">
              {activeOwner?.stationName || 'Station Owner Panel'}
            </span>
          </div>
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 -mr-1 text-[#374151] bg-transparent border-0 cursor-pointer shrink-0"
          >
            <Menu size={22} />
          </button>
        </header>

        <main className="flex-1 p-3.5 sm:p-5 md:p-8">{children}</main>
      </div>
    </div>
  )
}
