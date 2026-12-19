import React, { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { applyThemeMode, getStoredTheme } from './utils/theme'
import { applyPanelMeta } from './utils/panelMeta'
import SignUpPage from './pages/user/SignUpPage'
import LoginPage from './pages/user/LoginPage'
import MapHomePage from './pages/user/MapHomePage'
import StationDetailsPage from './pages/user/StationDetailsPage'
import BookSlotPage from './pages/user/BookSlotPage'
import VehiclesPage from './pages/user/VehiclesPage'
import AddVehiclePage from './pages/user/AddVehiclePage'
import SettingsPage from './pages/user/SettingsPage'
import ProfilePage from './pages/user/ProfilePage'
import WalletPage from './pages/user/WalletPage'
import BookingsPage from './pages/user/BookingsPage'
import OwnerLoginPage from './pages/owner/OwnerLoginPage'
import OwnerSignUpPage from './pages/owner/OwnerSignUpPage'
import OwnerDashboardPage from './pages/owner/OwnerDashboardPage'
import OwnerAnalyticsPage from './pages/owner/OwnerAnalyticsPage'
import OwnerOrdersPage from './pages/owner/OwnerOrdersPage'
import OwnerFuelAvailabilityPage from './pages/owner/OwnerFuelAvailabilityPage'
import OwnerStationStatusPage from './pages/owner/OwnerStationStatusPage'
import OwnerUpdatePricingPage from './pages/owner/OwnerUpdatePricingPage'
import OwnerWorkersPage from './pages/owner/OwnerWorkersPage'
import WorkerLoginPage from './pages/worker/WorkerLoginPage'
import WorkerDashboardPage from './pages/worker/WorkerDashboardPage'
import OwnerLayout from './components/OwnerLayout'

function PanelHeadSync() {
  const location = useLocation()
  useEffect(() => {
    applyPanelMeta(location.pathname)
  }, [location.pathname])
  return null
}

function OwnerPlaceholder({ title }) {
  return (
    <OwnerLayout>
      <div className="bg-white rounded-[8px] px-6 py-8 shadow-[0_2px_10px_rgba(15,23,42,0.05)] border border-[#F0F2F5] max-w-lg">
        <h2 className="text-[20px] font-semibold text-[#1F2937] mb-2">{title}</h2>
        <p className="text-[14px] text-[#6B7280]">
          Ready for the next Station Owner Panel screenshot.
        </p>
      </div>
    </OwnerLayout>
  )
}

export default function App() {
  useEffect(() => {
    const syncTheme = () => applyThemeMode(getStoredTheme())
    syncTheme()

    if (typeof window.matchMedia !== 'function') return undefined
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    mediaQuery.addEventListener('change', syncTheme)
    return () => mediaQuery.removeEventListener('change', syncTheme)
  }, [])

  return (
    <BrowserRouter>
      <PanelHeadSync />
      <Routes>
        <Route path="/" element={<SignUpPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/home" element={<MapHomePage />} />
        <Route path="/station/:id" element={<StationDetailsPage />} />
        <Route path="/station/:id/book" element={<BookSlotPage />} />
        <Route path="/vehicles" element={<VehiclesPage />} />
        <Route path="/vehicles/add" element={<AddVehiclePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/wallet" element={<WalletPage />} />
        <Route path="/bookings" element={<BookingsPage />} />
        <Route path="/owner" element={<Navigate to="/owner/login" replace />} />
        <Route path="/owner/login" element={<OwnerLoginPage />} />
        <Route path="/owner/signup" element={<OwnerSignUpPage />} />
        <Route path="/owner/dashboard" element={<OwnerDashboardPage />} />
        <Route path="/owner/analytics" element={<OwnerAnalyticsPage />} />
        <Route path="/owner/orders" element={<OwnerOrdersPage />} />
        <Route
          path="/owner/update"
          element={<Navigate to="/owner/update/fuel" replace />}
        />
        <Route
          path="/owner/update/fuel"
          element={<OwnerFuelAvailabilityPage />}
        />
        <Route
          path="/owner/update/status"
          element={<OwnerStationStatusPage />}
        />
        <Route
          path="/owner/update/pricing"
          element={<OwnerUpdatePricingPage />}
        />
        <Route path="/owner/workers" element={<OwnerWorkersPage />} />
        <Route path="/worker" element={<Navigate to="/worker/login" replace />} />
        <Route path="/worker/login" element={<WorkerLoginPage />} />
        <Route path="/worker/dashboard" element={<WorkerDashboardPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
