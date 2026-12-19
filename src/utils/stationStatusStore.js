import { syncStationConfigToFirestore } from '../services/firestoreSync'

export const FUEL_STATUS_KEY = 'cng_owner_fuel_available'
export const STATION_ONLINE_KEY = 'cng_owner_station_online'
export const FUEL_PRICE_KEY = 'cng_owner_fuel_price'
export const FUEL_PRICE_CUSTOM_KEY = 'cng_owner_fuel_price_updated'
export const FAVORITE_STATIONS_KEY = 'cng_favorite_stations'
export const TANK_STOCK_KEY = 'cng_owner_tank_stock'
export const STATION_SETTINGS_KEY = 'cng_owner_station_settings'

const DEFAULT_TANK_STOCK = {
  capacityKg: 1000,
  remainingKg: 1000,
  usedKg: 0,
}

const DEFAULT_STATION_SETTINGS = {
  openTime: '06:00',
  closeTime: '23:00',
  maxPerSlot: 10,
}

export function notifyStationStatusUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('cng-station-status-updated'))
  }
}

export function getOwnerFuelAvailable() {
  try {
    const raw = localStorage.getItem(FUEL_STATUS_KEY)
    return raw === null ? true : raw === 'true'
  } catch {
    return true
  }
}

export function setOwnerFuelAvailable(available) {
  try {
    localStorage.setItem(FUEL_STATUS_KEY, String(available))
  } catch {
    // Ignore storage failures
  }
  void syncStationConfigToFirestore({ fuelAvailable: Boolean(available) })
  notifyStationStatusUpdated()
}

export function getOwnerStationOnline() {
  try {
    const raw = localStorage.getItem(STATION_ONLINE_KEY)
    return raw === null ? true : raw === 'true'
  } catch {
    return true
  }
}

export function setOwnerStationOnline(online) {
  try {
    localStorage.setItem(STATION_ONLINE_KEY, String(online))
  } catch {
    // Ignore storage failures
  }
  void syncStationConfigToFirestore({ stationOnline: Boolean(online) })
  notifyStationStatusUpdated()
}

export function getOwnerFuelPrice() {
  try {
    const raw = localStorage.getItem(FUEL_PRICE_KEY)
    if (raw === null) return 81
    const num = Number(raw)
    return Number.isFinite(num) && num > 0 ? num : 81
  } catch {
    return 81
  }
}

export function hasCustomFuelPrice() {
  try {
    return localStorage.getItem(FUEL_PRICE_CUSTOM_KEY) === 'true'
  } catch {
    return false
  }
}

export function setOwnerFuelPrice(price) {
  try {
    localStorage.setItem(FUEL_PRICE_KEY, String(price))
    localStorage.setItem(FUEL_PRICE_CUSTOM_KEY, 'true')
  } catch {
    // Ignore storage failures
  }
  void syncStationConfigToFirestore({
    fuelPrice: Number(price),
    fuelPriceCustom: true,
  })
  notifyStationStatusUpdated()
}

export function getStationTankStock() {
  try {
    const raw = localStorage.getItem(TANK_STOCK_KEY)
    if (!raw) return DEFAULT_TANK_STOCK
    const parsed = JSON.parse(raw)
    const capacityKg =
      Number.isFinite(Number(parsed?.capacityKg)) && Number(parsed?.capacityKg) > 0
        ? Number(parsed.capacityKg)
        : DEFAULT_TANK_STOCK.capacityKg
    const remainingKg =
      Number.isFinite(Number(parsed?.remainingKg)) && Number(parsed?.remainingKg) >= 0
        ? Number(parsed.remainingKg)
        : capacityKg
    const usedKg = Number.isFinite(Number(parsed?.usedKg))
      ? Number(parsed.usedKg)
      : Number(Math.max(0, capacityKg - remainingKg).toFixed(2))

    return { capacityKg, remainingKg, usedKg }
  } catch {
    return DEFAULT_TANK_STOCK
  }
}

export function deductTankStockKg(kg) {
  const current = getStationTankStock()
  const amountKg = Number(kg) || 0
  const nextRemaining = Number(Math.max(0, current.remainingKg - amountKg).toFixed(2))
  const nextUsed = Number((current.usedKg + Math.min(amountKg, current.remainingKg)).toFixed(2))

  const next = {
    capacityKg: current.capacityKg,
    remainingKg: nextRemaining,
    usedKg: nextUsed,
  }
  try {
    localStorage.setItem(TANK_STOCK_KEY, JSON.stringify(next))
    if (nextRemaining <= 0) {
      localStorage.setItem(FUEL_STATUS_KEY, 'false')
    }
  } catch {
    // Ignore storage failures
  }
  void syncStationConfigToFirestore({
    tankStock: next,
    ...(nextRemaining <= 0 ? { fuelAvailable: false } : {}),
  })
  notifyStationStatusUpdated()
  return next
}

export function refillStationTank(newCapacityKg) {
  const current = getStationTankStock()
  const cap =
    Number.isFinite(Number(newCapacityKg)) && Number(newCapacityKg) > 0
      ? Number(newCapacityKg)
      : current.capacityKg
  const next = { capacityKg: cap, remainingKg: cap, usedKg: 0 }
  try {
    localStorage.setItem(TANK_STOCK_KEY, JSON.stringify(next))
    localStorage.setItem(FUEL_STATUS_KEY, 'true')
  } catch {
    // Ignore storage failures
  }
  void syncStationConfigToFirestore({
    tankStock: next,
    fuelAvailable: true,
  })
  notifyStationStatusUpdated()
  return next
}

export function getStationOperatingSettings() {
  try {
    const raw = localStorage.getItem(STATION_SETTINGS_KEY)
    if (!raw) return DEFAULT_STATION_SETTINGS
    const parsed = JSON.parse(raw)
    return {
      openTime: parsed?.openTime || DEFAULT_STATION_SETTINGS.openTime,
      closeTime: parsed?.closeTime || DEFAULT_STATION_SETTINGS.closeTime,
      maxPerSlot:
        Number.isFinite(Number(parsed?.maxPerSlot)) &&
        Number(parsed?.maxPerSlot) > 0
          ? Number(parsed.maxPerSlot)
          : DEFAULT_STATION_SETTINGS.maxPerSlot,
    }
  } catch {
    return DEFAULT_STATION_SETTINGS
  }
}

export function saveStationOperatingSettings(settings) {
  try {
    localStorage.setItem(STATION_SETTINGS_KEY, JSON.stringify(settings))
  } catch {
    // Ignore storage failures
  }
  void syncStationConfigToFirestore({ operatingSettings: settings })
  notifyStationStatusUpdated()
}

export function getFavoriteStationIds() {
  try {
    const raw = localStorage.getItem(FAVORITE_STATIONS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function isStationFavorited(stationId) {
  return getFavoriteStationIds().includes(Number(stationId))
}

export function toggleFavoriteStation(stationId) {
  const id = Number(stationId)
  const current = getFavoriteStationIds()
  const next = current.includes(id)
    ? current.filter((item) => item !== id)
    : [...current, id]
  try {
    localStorage.setItem(FAVORITE_STATIONS_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage failures
  }
  void syncStationConfigToFirestore({ favoriteStationIds: next })
  notifyStationStatusUpdated()
  return next.includes(id)
}

export function getStationLiveState(station) {
  const tank = getStationTankStock()
  const fuelAvailable = getOwnerFuelAvailable() && tank.remainingKg > 0
  const stationOnline = getOwnerStationOnline()
  const ownerPrice = getOwnerFuelPrice()
  const useOwnerPrice = hasCustomFuelPrice() || station.id === 2

  return {
    ...station,
    price: useOwnerPrice ? ownerPrice : station.price,
    fuelAvailable,
    stationOnline,
    remainingKg: tank.remainingKg,
    usedKg: tank.usedKg,
    capacityKg: tank.capacityKg,
    isFavorite: isStationFavorited(station.id),
  }
}
