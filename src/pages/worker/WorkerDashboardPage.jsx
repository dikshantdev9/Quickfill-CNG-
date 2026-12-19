import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import jsQR from 'jsqr'
import {
  Camera,
  Car,
  CheckCircle2,
  Clock3,
  LogOut,
  Moon,
  QrCode,
  ScanLine,
  Sun,
  Upload,
  User,
  XCircle,
} from 'lucide-react'
import {
  applyThemeMode,
  getStoredTheme,
  resolveIsDark,
} from '../../utils/theme'
import {
  findBookingByQrText,
  formatShortOrderId,
  loadOwnerOrders,
  loadUserBookings,
  markBookingCngFilled,
} from '../../utils/bookingStore'
import {
  incrementWorkerQrScanCount,
  loadOwnerWorkers,
  recordWorkerFillActivity,
} from '../../data/ownerData'

function loadWorkerSession() {
  try {
    const raw = localStorage.getItem('cng_worker_session')
    if (!raw) return { name: 'sample', phone: '9876543210' }
    return JSON.parse(raw)
  } catch {
    return { name: 'sample', phone: '9876543210' }
  }
}

export default function WorkerDashboardPage() {
  const navigate = useNavigate()
  const worker = loadWorkerSession()

  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const rafRef = useRef(null)
  const fileInputRef = useRef(null)

  const [scanning, setScanning] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [manualCode, setManualCode] = useState('')
  const [scannedOrder, setScannedOrder] = useState(null)
  const [isDark, setIsDark] = useState(() => resolveIsDark(getStoredTheme()))
  const [verifiedScans, setVerifiedScans] = useState(0)
  const [pendingOrders, setPendingOrders] = useState([])
  const [completedOrders, setCompletedOrders] = useState([])
  const [queueTab, setQueueTab] = useState('pending')

  useEffect(() => {
    const syncStats = () => {
      const workers = loadOwnerWorkers()
      const cleanPhone = String(worker.phone || '').replace(/\D/g, '').slice(-10)
      const me = workers.find(
        (w) =>
          (worker.id && w.id === worker.id) ||
          (cleanPhone &&
            String(w.phone || '').replace(/\D/g, '').slice(-10) === cleanPhone)
      )
      setVerifiedScans(me?.qrScans ?? 0)

      const allOrders = loadOwnerOrders()
      setPendingOrders(allOrders.filter((o) => o.status === 'Placed'))
      setCompletedOrders(
        allOrders.filter(
          (o) => o.status === 'CNG Filled' || o.status === 'Completed'
        )
      )
    }

    syncStats()
    const syncTheme = () => setIsDark(resolveIsDark(getStoredTheme()))
    window.addEventListener('cng-theme-updated', syncTheme)
    window.addEventListener('cng-workers-updated', syncStats)
    window.addEventListener('cng-bookings-updated', syncStats)
    window.addEventListener('storage', () => {
      syncTheme()
      syncStats()
    })
    return () => {
      window.removeEventListener('cng-theme-updated', syncTheme)
      window.removeEventListener('cng-workers-updated', syncStats)
      window.removeEventListener('cng-bookings-updated', syncStats)
    }
  }, [worker.id, worker.phone])

  const stopCamera = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setScanning(false)
  }

  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [])

  const handleDecodedQr = (rawText) => {
    stopCamera()
    const resolved = findBookingByQrText(rawText)
    if (!resolved.verified) {
      setScannedOrder(null)
      setCameraError('Unrecognized QR code — no matching booking found.')
      return
    }
    setCameraError('')
    setScannedOrder(resolved)
  }

  const scanVideoFrame = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'dontInvert',
      })
      if (decoded?.data) {
        handleDecodedQr(decoded.data)
        return
      }
    }

    rafRef.current = requestAnimationFrame(scanVideoFrame)
  }

  const handleStartScan = async () => {
    setCameraError('')
    setScannedOrder(null)

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Camera access is not supported in this browser. Upload a QR image or verify by Booking ID below.'
      )
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      })
      streamRef.current = stream
      setScanning(true)

      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.play().catch(() => {})
          rafRef.current = requestAnimationFrame(scanVideoFrame)
        }
      })
    } catch {
      setCameraError(
        'Unable to access camera. Allow camera permission, upload a QR image, or use Demo Scan below.'
      )
      setScanning(false)
    }
  }

  const handleUploadQrImage = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setCameraError('')
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0)
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const decoded = jsQR(imageData.data, imageData.width, imageData.height)
        if (decoded?.data) {
          handleDecodedQr(decoded.data)
        } else {
          setCameraError('No valid QR code found in the selected image.')
        }
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  }

  const handleManualVerify = (e) => {
    e.preventDefault()
    if (!manualCode.trim()) {
      setCameraError('Enter a Booking / Order ID to verify.')
      return
    }
    handleDecodedQr(manualCode.trim())
  }

  const handleSimulateScan = () => {
    const userBookings = loadUserBookings()
    const ownerOrders = loadOwnerOrders()
    const target =
      userBookings.find((b) => b.status === 'Placed') ||
      ownerOrders.find((o) => o.status === 'Placed') ||
      userBookings[0]
    if (target) {
      handleDecodedQr(target.id)
    }
  }

  const handleCompleteFill = () => {
    if (!scannedOrder) return
    const result = markBookingCngFilled(scannedOrder.id)
    if (!result.success) {
      setCameraError(
        result.message ||
          'Wallet balance is insufficient. CNG cannot get filled. Please top up wallet.'
      )
      return
    }
    if (result.newlyVerified) {
      incrementWorkerQrScanCount(worker, result.deductedAmount)
      recordWorkerFillActivity({
        workerName: worker.name || 'Worker',
        bookingId: scannedOrder.id,
        customer: scannedOrder.customer,
        vehicleNumber: scannedOrder.vehicleNumber || '',
        amount: result.deductedAmount || scannedOrder.amount || 0,
        kgDispensed: result.kgDispensed || 0,
      })
    }
    setCameraError('')
    setScannedOrder({
      ...scannedOrder,
      status: 'CNG Filled',
      deductedAmount: result.deductedAmount,
      newBalance: result.newBalance,
    })
  }

  const handleLogout = () => {
    stopCamera()
    try {
      localStorage.removeItem('cng_worker_session')
    } catch {
      // Ignore storage failures
    }
    navigate('/worker/login')
  }

  const isFilled =
    scannedOrder?.status === 'CNG Filled' ||
    scannedOrder?.status === 'Completed'

  return (
    <div className="min-h-[100dvh] w-full bg-[#F5F7FA] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#EEF0F4] px-3.5 sm:px-5 md:px-8 py-2.5 sm:py-3.5 flex items-center justify-between gap-2">
        <div className="min-w-0 flex items-center gap-2 sm:gap-3">
          <div className="min-w-0">
            <span className="text-[19px] sm:text-[21px] font-bold text-[#2FB974] tracking-tight leading-tight block">
              QuickFill
            </span>
            <span className="sm:hidden text-[11px] font-medium text-[#6B7280] block truncate max-w-[165px]">
              {worker.name} • Worker
            </span>
          </div>
          <span className="hidden sm:inline-flex text-[12px] font-semibold bg-[#EAF9F1] text-[#22965C] px-2.5 py-0.5 rounded-full shrink-0">
            Worker Panel
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <div className="hidden sm:block text-right">
            <p className="text-[13.5px] font-semibold text-[#111827] leading-tight">
              {worker.name}
            </p>
            <p className="text-[11.5px] text-[#6B7280]">{worker.phone}</p>
          </div>

          <button
            type="button"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={() => {
              const nextMode = isDark ? 'light' : 'dark'
              applyThemeMode(nextMode)
              setIsDark(!isDark)
            }}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[6px] text-[12.5px] sm:text-[13px] font-medium text-[#374151] hover:bg-[#F9FAFB] bg-transparent border border-[#D1D5DB] cursor-pointer transition-colors"
          >
            {isDark ? (
              <Sun size={15} className="text-[#F59E0B]" />
            ) : (
              <Moon size={15} />
            )}
            <span className="hidden sm:inline">
              {isDark ? 'Light Mode' : 'Dark Mode'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-[6px] text-[12.5px] sm:text-[13px] font-medium text-[#DC2626] hover:bg-red-50 bg-transparent border border-red-200 cursor-pointer transition-colors"
          >
            <LogOut size={15} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Main Content (Single-column on Mobile, 2-Column Workspace on Laptop) */}
      <main className="flex-1 w-full max-w-[1060px] mx-auto p-3.5 sm:p-5 md:p-8 flex flex-col justify-start lg:justify-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-6 items-start">
          {/* Left Column: Stats + QR Scanner */}
          <div className="lg:col-span-6 w-full max-w-[520px] mx-auto lg:max-w-none space-y-4">
            {/* Worker Stats Mini-Strip */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-[12px] border border-[#EEF0F4] px-3.5 sm:px-4 py-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11.5px] sm:text-[12px] font-medium text-[#6B7280] truncate">
                    Verified Scans
                  </p>
                  <p className="text-[20px] sm:text-[22px] font-bold text-[#2FB974] mt-0.5">
                    {verifiedScans}
                  </p>
                </div>
                <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-[10px] bg-[#EAF9F1] text-[#2FB974] flex items-center justify-center shrink-0">
                  <CheckCircle2 size={19} />
                </span>
              </div>

              <div className="bg-white rounded-[12px] border border-[#EEF0F4] px-3.5 sm:px-4 py-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11.5px] sm:text-[12px] font-medium text-[#6B7280] truncate">
                    Pending Slots
                  </p>
                  <p className="text-[20px] sm:text-[22px] font-bold text-[#D97706] mt-0.5">
                    {pendingOrders.length}
                  </p>
                </div>
                <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-[10px] bg-amber-50 text-[#D97706] flex items-center justify-center shrink-0">
                  <Clock3 size={19} />
                </span>
              </div>
            </div>

            {/* Scanner Card */}
            <div className="bg-white rounded-[16px] shadow-[0_10px_34px_rgba(15,23,42,0.06)] border border-[#EEF0F4] p-4 sm:p-6 md:p-7">
            <div className="flex flex-col items-center text-center mb-6">
              <span className="w-12 h-12 rounded-full bg-blue-50 text-[#1677FF] flex items-center justify-center mb-3">
                <QrCode size={24} />
              </span>
              <h1 className="text-[21px] font-bold text-[#111827]">
                Scan Booking QR
              </h1>
              <p className="text-[13.5px] text-[#6B7280] mt-1">
                Scan customer booking QR code to verify slot and mark CNG Filled.
              </p>
            </div>

          {/* Scanner Viewfinder */}
          {scanning ? (
            <div className="mb-5">
              <div className="relative w-full aspect-square max-h-[300px] rounded-[10px] overflow-hidden bg-black flex items-center justify-center">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                <canvas ref={canvasRef} className="hidden" />
                <div className="pointer-events-none absolute inset-8 border-2 border-[#2FB974] rounded-[10px] shadow-[0_0_0_9999px_rgba(0,0,0,0.35)] flex items-center justify-center">
                  <ScanLine
                    size={42}
                    className="text-[#2FB974] animate-pulse opacity-80"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={stopCamera}
                className="mt-3 w-full h-[40px] rounded-[6px] border border-[#D1D5DB] bg-white hover:bg-neutral-50 text-[#374151] text-[13.5px] font-medium flex items-center justify-center gap-2 cursor-pointer"
              >
                <XCircle size={16} />
                <span>Stop Camera</span>
              </button>
            </div>
          ) : !scannedOrder ? (
            <div className="space-y-3 mb-6">
              <button
                type="button"
                onClick={handleStartScan}
                className="w-full h-[46px] rounded-[10px] bg-[#1677FF] hover:bg-[#0958D9] active:scale-[0.99] text-white text-[14.5px] font-semibold shadow-[0_6px_18px_rgba(22,119,255,0.25)] flex items-center justify-center gap-2 cursor-pointer border-0 transition"
              >
                <Camera size={18} />
                <span>Scan QR Code</span>
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-[40px] rounded-[8px] border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] text-[#374151] text-[13px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  <Upload size={15} />
                  <span>Upload QR</span>
                </button>
                <button
                  type="button"
                  onClick={handleSimulateScan}
                  className="h-[40px] rounded-[8px] border border-[#2FB974] bg-[#EAF9F1] hover:bg-[#DCF4E7] text-[#1F7A4F] text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  <QrCode size={15} />
                  <span>Demo Scan</span>
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUploadQrImage}
                className="hidden"
              />
            </div>
          ) : null}

          {cameraError && (
            <div className="mb-4 rounded-[8px] bg-red-50 border border-red-200 px-3.5 py-2.5 text-[13px] text-[#D9433D]">
              {cameraError}
            </div>
          )}

          {/* Scanned Verified Booking Card */}
          {scannedOrder && (
            <div className="rounded-[12px] border border-[#E5E7EB] bg-[#F9FAFB] p-4 space-y-3 mb-4">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EEF0F4]">
                <span className="text-[12px] font-bold uppercase tracking-wide text-[#22965C]">
                  QR Verified ✓
                </span>
                <span
                  className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full ${
                    isFilled
                      ? 'bg-[#EAF9F1] text-[#1F7A4F]'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {scannedOrder.status}
                </span>
              </div>

              <div className="text-[13.5px] text-[#374151] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[#6B7280]">Booking ID</span>
                  <span className="font-bold text-[#111827]">
                    {formatShortOrderId(scannedOrder.id)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[#6B7280]">
                    <User size={14} className="text-[#2FB974]" />
                    <span>Customer</span>
                  </span>
                  <span className="font-semibold text-[#111827]">
                    {scannedOrder.customer}
                  </span>
                </div>

                {scannedOrder.vehicleNumber && (
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[#6B7280]">
                      <Car size={14} className="text-[#1677FF]" />
                      <span>Vehicle</span>
                    </span>
                    <span className="font-semibold text-[#1677FF]">
                      {scannedOrder.vehicleNumber}
                      {scannedOrder.vehicleName ? ` (${scannedOrder.vehicleName})` : ''}
                    </span>
                  </div>
                )}

                <div className="flex items-start justify-between gap-3">
                  <span className="text-[#6B7280] shrink-0">Station</span>
                  <span className="font-medium text-[#111827] text-right">
                    {scannedOrder.stationName}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#6B7280]">Slot &amp; Amount</span>
                  <span className="font-bold text-[#111827]">
                    {scannedOrder.slot}
                    {scannedOrder.amount !== null && ` • ₹${scannedOrder.amount}`}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                {!isFilled ? (
                  <button
                    type="button"
                    onClick={handleCompleteFill}
                    className="w-full h-[42px] rounded-[6px] bg-[#2FB974] hover:bg-[#28A667] text-white text-[14px] font-semibold flex items-center justify-center gap-2 cursor-pointer border-0 transition"
                  >
                    <CheckCircle2 size={17} />
                    <span>Fill CNG &amp; Mark CNG Filled</span>
                  </button>
                ) : (
                  <div className="w-full py-2 px-3 rounded-[6px] bg-[#EAF9F1] text-[#1F7A4F] text-[13.5px] font-semibold text-center">
                    Status: CNG Filled ✓
                    {scannedOrder.deductedAmount > 0 && (
                      <span className="block text-[12px] font-normal mt-0.5">
                        ₹{scannedOrder.deductedAmount} deducted from user wallet (New balance: ₹{scannedOrder.newBalance})
                      </span>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setScannedOrder(null)}
                  className="w-full h-[38px] rounded-[6px] border border-[#D1D5DB] bg-white hover:bg-neutral-50 text-[#374151] text-[13.5px] font-medium cursor-pointer"
                >
                  Scan Another QR
                </button>
              </div>
            </div>
          )}

          {/* Manual Booking ID Lookup */}
          {!scannedOrder && !scanning && (
            <form
              onSubmit={handleManualVerify}
              className="pt-4 border-t border-[#EEF0F4] flex items-center gap-2"
            >
              <input
                type="text"
                value={manualCode}
                onChange={(e) => {
                  setManualCode(e.target.value)
                  if (cameraError) setCameraError('')
                }}
                placeholder="Or enter Booking / Order ID..."
                aria-label="Booking ID"
                className="flex-1 min-w-0 h-[38px] rounded-[6px] border border-[#D1D5DB] px-3 text-[13px] text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#1677FF] focus:outline-none"
              />
              <button
                type="submit"
                className="h-[38px] px-3.5 rounded-[6px] bg-[#111827] hover:bg-[#1F2937] text-white text-[13px] font-medium cursor-pointer border-0 shrink-0"
              >
                Verify
              </button>
            </form>
          )}
            </div>
          </div>

          {/* Right Column: Incoming Queue & Completed Tabs */}
          <div className="lg:col-span-6 w-full max-w-[520px] mx-auto lg:max-w-none bg-white rounded-[16px] shadow-[0_6px_24px_rgba(15,23,42,0.05)] border border-[#EEF0F4] p-4 sm:p-5 md:p-6">
            <div className="flex items-center gap-2 mb-4">
              <button
                type="button"
                onClick={() => setQueueTab('pending')}
                className={`flex-1 h-[36px] px-2 rounded-[8px] text-[12px] sm:text-[13px] font-semibold border cursor-pointer transition whitespace-nowrap ${
                  queueTab === 'pending'
                    ? 'bg-[#1677FF] border-[#1677FF] text-white'
                    : 'bg-[#F9FAFB] border-[#E5E7EB] text-[#4B5563]'
                }`}
              >
                Incoming ({pendingOrders.length})
              </button>
              <button
                type="button"
                onClick={() => setQueueTab('completed')}
                className={`flex-1 h-[36px] px-2 rounded-[8px] text-[12px] sm:text-[13px] font-semibold border cursor-pointer transition whitespace-nowrap ${
                  queueTab === 'completed'
                    ? 'bg-[#2FB974] border-[#2FB974] text-white'
                    : 'bg-[#F9FAFB] border-[#E5E7EB] text-[#4B5563]'
                }`}
              >
                Completed ({completedOrders.length})
              </button>
            </div>

            {queueTab === 'pending' ? (
              pendingOrders.length === 0 ? (
                <p className="py-4 text-center text-[13px] text-[#9CA3AF]">
                  No pending bookings in queue.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-0.5">
                  {pendingOrders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-[10px] border border-[#E5E7EB] bg-[#F9FAFB] px-3.5 py-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-[#111827] truncate">
                          {order.vehicleNumber || order.userName}{' '}
                          <span className="font-normal text-[#6B7280]">
                            ({formatShortOrderId(order.id)})
                          </span>
                        </p>
                        <p className="text-[11.5px] text-[#6B7280] mt-0.5">
                          {order.userName} • Slot {order.slotStart}-{order.slotEnd} • ₹{order.amount}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDecodedQr(order.id)}
                        className="shrink-0 px-2.5 py-1 rounded-[6px] bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#1677FF] text-[12px] font-semibold cursor-pointer"
                      >
                        Load
                      </button>
                    </div>
                  ))}
                </div>
              )
            ) : completedOrders.length === 0 ? (
              <p className="py-4 text-center text-[13px] text-[#9CA3AF]">
                No completed fills yet.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-0.5">
                {completedOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-[10px] border border-[#E5E7EB] bg-[#F9FAFB] px-3.5 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#111827] truncate">
                        {order.vehicleNumber || order.userName}{' '}
                        <span className="font-normal text-[#6B7280]">
                          ({formatShortOrderId(order.id)})
                        </span>
                      </p>
                      <p className="text-[11.5px] text-[#6B7280] mt-0.5">
                        {order.userName} • Slot {order.slotStart}-{order.slotEnd}
                      </p>
                    </div>
                    <span className="shrink-0 text-[12.5px] font-bold text-[#2FB974]">
                      ₹{order.amount} ✓
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
