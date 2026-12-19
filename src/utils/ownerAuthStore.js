import {
  getOwnerFuelPrice,
  notifyStationStatusUpdated,
  setOwnerFuelPrice,
} from './stationStatusStore'
import { syncOwnerAccountToFirestore } from '../services/firestoreSync'

const OWNER_ACCOUNTS_KEY = 'cng_owner_accounts'
const OWNER_SESSION_KEY = 'cng_owner_session'

const DEFAULT_OWNER_ACCOUNTS = [
  {
    id: 'OWN-DEFAULT',
    ownerName: 'Station Owner',
    phone: '0123456789',
    passcode: '1234',
    stationId: 2,
    stationName: 'Mahanagar Gas CNG Station - Pathardi',
    description:
      'High-pressure CNG dispensing station operated by Mahanagar Gas at Pathardi.',
    price: 81,
    address: 'Pathardi Phata, Nashik',
    city: 'Nashik',
    postalCode: '422010',
    lat: 19.9785,
    lng: 73.7765,
    isDefault: true,
  },
]

export function getOwnerAccounts() {
  try {
    const raw = localStorage.getItem(OWNER_ACCOUNTS_KEY)
    if (raw === null) {
      localStorage.setItem(
        OWNER_ACCOUNTS_KEY,
        JSON.stringify(DEFAULT_OWNER_ACCOUNTS)
      )
      return DEFAULT_OWNER_ACCOUNTS
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_OWNER_ACCOUNTS
    }
    return parsed.map((acc) =>
      acc?.id === 'OWN-DEFAULT' && acc.phone === '9876543210'
        ? { ...acc, phone: '0123456789' }
        : acc
    )
  } catch {
    return DEFAULT_OWNER_ACCOUNTS
  }
}

export function registerStationOwnerAccount({
  ownerName,
  phone,
  passcode,
  stationName,
  description,
  price,
  address,
  city,
  postalCode,
  lat,
  lng,
}) {
  const cleanPhone = String(phone || '').replace(/\D/g, '').slice(-10)
  const accounts = getOwnerAccounts()
  const filtered = accounts.filter(
    (acc) => String(acc.phone || '').replace(/\D/g, '').slice(-10) !== cleanPhone
  )

  const newAccount = {
    id: `OWN-${Date.now().toString().slice(-6)}`,
    ownerName: ownerName.trim(),
    phone: cleanPhone,
    passcode: String(passcode).trim(),
    stationId: Date.now(),
    stationName: stationName.trim(),
    description:
      description.trim() ||
      `CNG station operated by ${ownerName.trim()} in ${city.trim()}.`,
    price: Number(price) || getOwnerFuelPrice(),
    address: address.trim(),
    city: city.trim(),
    postalCode: postalCode.trim(),
    lat: Number(lat) || 19.9975,
    lng: Number(lng) || 73.7898,
    isDefault: false,
    createdAt: new Date().toISOString(),
  }

  try {
    localStorage.setItem(
      OWNER_ACCOUNTS_KEY,
      JSON.stringify([newAccount, ...filtered])
    )
  } catch {
    // Ignore storage failures
  }

  if (newAccount.price > 0) {
    setOwnerFuelPrice(newAccount.price)
  }
  void syncOwnerAccountToFirestore(newAccount)
  notifyStationStatusUpdated()
  return newAccount
}

export function authenticateStationOwner(phone, passcode) {
  const cleanPhone = String(phone || '').replace(/\D/g, '').slice(-10)
  const accounts = getOwnerAccounts()
  return (
    accounts.find(
      (acc) =>
        String(acc.phone || '').replace(/\D/g, '').slice(-10) === cleanPhone &&
        String(acc.passcode) === String(passcode)
    ) || null
  )
}

export function getActiveOwnerSession() {
  try {
    const raw = localStorage.getItem(OWNER_SESSION_KEY)
    if (!raw) return DEFAULT_OWNER_ACCOUNTS[0]
    return JSON.parse(raw)
  } catch {
    return DEFAULT_OWNER_ACCOUNTS[0]
  }
}

export function setActiveOwnerSession(account) {
  try {
    localStorage.setItem(
      OWNER_SESSION_KEY,
      JSON.stringify({
        ...account,
        loggedInAt: new Date().toISOString(),
      })
    )
  } catch {
    // Ignore storage failures
  }
}

export function getCustomOwnerStations() {
  const accounts = getOwnerAccounts()
  return accounts
    .filter((acc) => !acc.isDefault)
    .map((acc) => ({
      id: acc.stationId,
      name: acc.stationName,
      description: acc.description,
      price: acc.price,
      address: acc.address,
      city: acc.city,
      postalCode: acc.postalCode,
      contact: acc.phone,
      lat: acc.lat,
      lng: acc.lng,
      distanceKm: 1.5,
      status: 'Open',
    }))
}
