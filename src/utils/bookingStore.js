import {
  deductTankStockKg,
  getOwnerFuelPrice,
  getStationTankStock,
} from './stationStatusStore'
import {
  syncBookingToFirestore,
  syncWalletBalanceToFirestore,
  syncWalletTransactionToFirestore,
  updateBookingStatusInFirestore,
} from '../services/firestoreSync'

const USER_BOOKINGS_KEY = 'cng_bookings'
const OWNER_ORDERS_KEY = 'cng_owner_orders'
const WALLET_BALANCE_KEY = 'cng_wallet'
const WALLET_TX_KEY = 'cng_wallet_transactions'
const DEFAULT_WALLET_BALANCE = 1688

export const DEFAULT_USER_BOOKINGS = []
export const DEFAULT_OWNER_ORDERS = []

const LEGACY_DEMO_IDS = new Set([
  '8c098bee-2cd7-45ac-8690-9e5ed5af99dc',
  '8dbd61bb-0d1d-4aed-835e-4d5cc0e38bf1',
  '8c99f17f-affa-4bdf-8033-632d03c64b2b',
  '48c94795-5321-4a53-84dc-a2232d958ddd',
  'a7353a86-6474-4faa-a976-777fd912e582',
  '0af3ea27-d291-4147-8d4c-38d3de3eec92',
  '9aa5e5e6-2afa-43a6-9a66-caeb6778d4dc',
  'CNG-1001',
  'CNG-1002',
  'CNG-1003',
  'CNG-1004',
  'ORD-2001',
  'ORD-2002',
  'ORD-2003',
])

function stripLegacyDemoBookings(list, storageKey) {
  if (!Array.isArray(list)) return []
  const cleaned = list.filter((item) => !LEGACY_DEMO_IDS.has(item?.id))
  if (cleaned.length !== list.length) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(cleaned))
    } catch {
      // Ignore storage failures
    }
  }
  return cleaned
}

export function formatShortOrderId(id) {
  const str = String(id || '').trim()
  if (str.length > 14 && str.includes('-')) {
    return str.slice(0, 8).toUpperCase()
  }
  return str
}

export function generateBookingUuid() {
  const num = Math.floor(1000 + Math.random() * 9000)
  return `CNG-${num}`
}

export function buildBookingQrPayload(booking) {
  return JSON.stringify({
    type: 'QUICKFILL_CNG_BOOKING',
    id: booking.id,
    userName: booking.userName || 'Dikshant',
    vehicleNumber: booking.vehicleNumber || '',
    vehicleName: booking.vehicleName || '',
    stationName: booking.stationName,
    slot: booking.slot,
    amount: booking.amount,
  })
}

export function loadUserBookings() {
  try {
    const raw = localStorage.getItem(USER_BOOKINGS_KEY)
    if (raw === null) {
      localStorage.setItem(USER_BOOKINGS_KEY, JSON.stringify(DEFAULT_USER_BOOKINGS))
      return DEFAULT_USER_BOOKINGS
    }
    const parsed = JSON.parse(raw)
    return stripLegacyDemoBookings(parsed, USER_BOOKINGS_KEY)
  } catch {
    return DEFAULT_USER_BOOKINGS
  }
}

export function loadOwnerOrders() {
  try {
    const raw = localStorage.getItem(OWNER_ORDERS_KEY)
    if (raw === null) {
      localStorage.setItem(OWNER_ORDERS_KEY, JSON.stringify(DEFAULT_OWNER_ORDERS))
      return DEFAULT_OWNER_ORDERS
    }
    const parsed = JSON.parse(raw)
    return stripLegacyDemoBookings(parsed, OWNER_ORDERS_KEY)
  } catch {
    return DEFAULT_OWNER_ORDERS
  }
}

function notifyBookingChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('cng-bookings-updated'))
    window.dispatchEvent(new Event('cng-wallet-updated'))
  }
}

export function loadWalletBalance() {
  try {
    const raw = localStorage.getItem(WALLET_BALANCE_KEY)
    if (raw === null) {
      localStorage.setItem(WALLET_BALANCE_KEY, String(DEFAULT_WALLET_BALANCE))
      return DEFAULT_WALLET_BALANCE
    }
    const num = Number(raw)
    return Number.isFinite(num) ? num : DEFAULT_WALLET_BALANCE
  } catch {
    return DEFAULT_WALLET_BALANCE
  }
}

export function loadWalletTransactions() {
  try {
    const raw = localStorage.getItem(WALLET_TX_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function recordWalletTransaction(tx) {
  const entry = {
    id: `TX-${Date.now().toString().slice(-6)}`,
    createdAt: new Date().toISOString(),
    ...tx,
  }
  try {
    const existing = loadWalletTransactions()
    const next = [entry, ...existing].slice(0, 30)
    localStorage.setItem(WALLET_TX_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage failures
  }
  void syncWalletTransactionToFirestore(entry)
  return entry
}

export function topUpWalletBalance(amount) {
  const cleanAmount = Number(amount)
  const updated = loadWalletBalance() + cleanAmount
  try {
    localStorage.setItem(WALLET_BALANCE_KEY, String(updated))
  } catch {
    // Ignore storage failures
  }
  void syncWalletBalanceToFirestore(updated)
  recordWalletTransaction({
    type: 'credit',
    amount: cleanAmount,
    title: 'Wallet Top-Up',
  })
  notifyBookingChange()
  return updated
}

export function createSlotBooking({
  station,
  slot,
  amount,
  kgRequested = null,
  date,
  isoDate,
  userName = 'Dikshant',
  vehicleNumber = '',
  vehicleName = '',
}) {
  const id = generateBookingUuid()
  const [slotStart = '10', slotEnd = '11'] = String(slot).split('-')

  const userBooking = {
    id,
    userName,
    vehicleNumber,
    vehicleName,
    stationId: station.id,
    stationName: station.name,
    stationAddress: station.address,
    pricePerKg: station.price || 81,
    kgRequested: kgRequested ? Number(kgRequested) : null,
    slot,
    amount: Number(amount),
    date,
    isoDate,
    status: 'Placed',
    createdAt: new Date().toISOString(),
  }
  userBooking.qrPayload = buildBookingQrPayload(userBooking)

  const ownerOrder = {
    id,
    userName,
    vehicleNumber,
    vehicleName,
    stationName: station.name,
    stationAddress: station.address,
    pricePerKg: station.price || 81,
    kgRequested: kgRequested ? Number(kgRequested) : null,
    slotStart,
    slotEnd,
    amount: Number(amount),
    status: 'Placed',
  }

  try {
    const nextUser = [userBooking, ...loadUserBookings()]
    const nextOwner = [ownerOrder, ...loadOwnerOrders()]
    localStorage.setItem(USER_BOOKINGS_KEY, JSON.stringify(nextUser))
    localStorage.setItem(OWNER_ORDERS_KEY, JSON.stringify(nextOwner))
  } catch {
    // Ignore storage failures
  }

  notifyBookingChange()
  void syncBookingToFirestore(userBooking)
  return userBooking
}

function matchesOrderId(candidateId, targetId) {
  const cand = String(candidateId || '').toLowerCase()
  const target = String(targetId || '').toLowerCase()
  if (!cand || !target) return false
  return cand === target || formatShortOrderId(cand).toLowerCase() === target
}

export function findBookingByQrText(rawText) {
  const text = String(rawText || '').trim()
  let lookupId = text
  let parsedJson = null

  try {
    const maybe = JSON.parse(text)
    if (maybe && typeof maybe === 'object') {
      parsedJson = maybe
      lookupId = maybe.id || maybe.orderId || maybe.bookingId || text
    }
  } catch {
    // Plain ID or text
  }

  const userBookings = loadUserBookings()
  const userMatch = userBookings.find((b) => matchesOrderId(b.id, lookupId))
  if (userMatch) {
    return {
      id: userMatch.id,
      customer: userMatch.userName || 'Dikshant',
      vehicleNumber: userMatch.vehicleNumber || '',
      vehicleName: userMatch.vehicleName || '',
      stationName: userMatch.stationName,
      stationAddress: userMatch.stationAddress || 'Nashik',
      slot: userMatch.slot,
      amount: userMatch.amount,
      status: userMatch.status,
      verified: true,
    }
  }

  const ownerOrders = loadOwnerOrders()
  const ownerMatch = ownerOrders.find((o) => matchesOrderId(o.id, lookupId))
  if (ownerMatch) {
    return {
      id: ownerMatch.id,
      customer: ownerMatch.userName,
      vehicleNumber: ownerMatch.vehicleNumber || '',
      vehicleName: ownerMatch.vehicleName || '',
      stationName: ownerMatch.stationName,
      stationAddress: ownerMatch.stationAddress || 'Nashik',
      slot: `${ownerMatch.slotStart}-${ownerMatch.slotEnd}`,
      amount: ownerMatch.amount,
      status: ownerMatch.status,
      verified: true,
    }
  }

  if (parsedJson && parsedJson.id) {
    return {
      id: parsedJson.id,
      customer: parsedJson.userName || 'Customer',
      vehicleNumber: parsedJson.vehicleNumber || '',
      vehicleName: parsedJson.vehicleName || '',
      stationName: parsedJson.stationName || 'CNG Station',
      stationAddress: 'Nashik',
      slot: parsedJson.slot || '11-12',
      amount: parsedJson.amount ?? null,
      status: parsedJson.status || 'Placed',
      verified: true,
    }
  }

  return {
    id: text,
    customer: 'Unknown',
    stationName: 'Unrecognized QR',
    stationAddress: '',
    slot: '—',
    amount: null,
    status: 'Invalid',
    verified: false,
  }
}

export function markBookingCngFilled(bookingId) {
  const target = String(bookingId || '').toLowerCase()
  const currentBalance = loadWalletBalance()
  if (!target) {
    return {
      success: false,
      insufficientBalance: false,
      deductedAmount: 0,
      newBalance: currentBalance,
      message: 'Invalid booking ID.',
    }
  }

  const currentUserBookings = loadUserBookings()
  const currentOwnerOrders = loadOwnerOrders()

  const matchedBooking =
    currentUserBookings.find((b) => matchesOrderId(b.id, target)) ||
    currentOwnerOrders.find((o) => matchesOrderId(o.id, target))

  const alreadyFilled =
    matchedBooking?.status === 'CNG Filled' ||
    matchedBooking?.status === 'Completed'

  if (alreadyFilled) {
    return {
      success: true,
      newlyVerified: false,
      insufficientBalance: false,
      deductedAmount: 0,
      newBalance: currentBalance,
      message: 'Booking already completed.',
    }
  }

  const fillAmount = Number(matchedBooking?.amount || 0)
  const pricePerKg = Number(matchedBooking?.pricePerKg) || getOwnerFuelPrice()
  const explicitKg = Number(matchedBooking?.kgRequested)
  const estimatedKg =
    Number.isFinite(explicitKg) && explicitKg > 0
      ? explicitKg
      : pricePerKg > 0
        ? Number((fillAmount / pricePerKg).toFixed(2))
        : 0
  const tankStock = getStationTankStock()

  if (estimatedKg > 0 && estimatedKg > tankStock.remainingKg) {
    return {
      success: false,
      newlyVerified: false,
      insufficientBalance: false,
      deductedAmount: 0,
      newBalance: currentBalance,
      message: `Insufficient CNG in station tank (Remaining: ${tankStock.remainingKg} kg, Required: ${estimatedKg} kg). Please refill station tank.`,
    }
  }

  if (fillAmount > currentBalance) {
    return {
      success: false,
      newlyVerified: false,
      insufficientBalance: true,
      requiredAmount: fillAmount,
      currentBalance,
      deductedAmount: 0,
      newBalance: currentBalance,
      message: `Wallet balance is insufficient (Available: ₹${currentBalance}, Required: ₹${fillAmount}). CNG cannot get filled. Please top up wallet.`,
    }
  }

  let deductedAmount = 0
  let kgDispensed = 0
  let newBalance = currentBalance

  if (matchedBooking && fillAmount > 0) {
    deductedAmount = fillAmount
    newBalance = currentBalance - fillAmount
    kgDispensed = estimatedKg

    try {
      localStorage.setItem(WALLET_BALANCE_KEY, String(newBalance))
    } catch {
      // Ignore storage failures
    }
    void syncWalletBalanceToFirestore(newBalance)
    recordWalletTransaction({
      type: 'debit',
      amount: fillAmount,
      title: `CNG Fill • ${matchedBooking.stationName || 'Station'}`,
      orderId: matchedBooking.id,
    })
    if (kgDispensed > 0) {
      deductTankStockKg(kgDispensed)
    }
  }

  try {
    const nextUser = currentUserBookings.map((b) =>
      matchesOrderId(b.id, target) ? { ...b, status: 'CNG Filled' } : b
    )
    const nextOwner = currentOwnerOrders.map((o) =>
      matchesOrderId(o.id, target) ? { ...o, status: 'CNG Filled' } : o
    )
    localStorage.setItem(USER_BOOKINGS_KEY, JSON.stringify(nextUser))
    localStorage.setItem(OWNER_ORDERS_KEY, JSON.stringify(nextOwner))
  } catch {
    // Ignore storage failures
  }

  notifyBookingChange()
  if (matchedBooking?.id) {
    void updateBookingStatusInFirestore(matchedBooking.id, 'CNG Filled')
  }
  return {
    success: true,
    newlyVerified: Boolean(matchedBooking),
    insufficientBalance: false,
    deductedAmount,
    kgDispensed,
    newBalance,
  }
}

export function cancelUserBooking(bookingId) {
  const target = String(bookingId || '').toLowerCase()
  if (!target) return

  let cancelledId = null
  try {
    const nextUser = loadUserBookings().map((b) => {
      if (matchesOrderId(b.id, target) && b.status === 'Placed') {
        cancelledId = b.id
        return { ...b, status: 'Cancelled' }
      }
      return b
    })
    const nextOwner = loadOwnerOrders().map((o) => {
      if (matchesOrderId(o.id, target) && o.status === 'Placed') {
        cancelledId = cancelledId || o.id
        return { ...o, status: 'Cancelled' }
      }
      return o
    })
    localStorage.setItem(USER_BOOKINGS_KEY, JSON.stringify(nextUser))
    localStorage.setItem(OWNER_ORDERS_KEY, JSON.stringify(nextOwner))
  } catch {
    // Ignore storage failures
  }

  if (cancelledId) {
    void updateBookingStatusInFirestore(cancelledId, 'Cancelled')
  }
  notifyBookingChange()
}
