import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase'

const USER_BOOKINGS_KEY = 'cng_bookings'
const OWNER_ORDERS_KEY = 'cng_owner_orders'
const WALLET_BALANCE_KEY = 'cng_wallet'
const WALLET_TX_KEY = 'cng_wallet_transactions'
const FUEL_STATUS_KEY = 'cng_owner_fuel_available'
const STATION_ONLINE_KEY = 'cng_owner_station_online'
const FUEL_PRICE_KEY = 'cng_owner_fuel_price'
const FUEL_PRICE_CUSTOM_KEY = 'cng_owner_fuel_price_updated'
const FAVORITE_STATIONS_KEY = 'cng_favorite_stations'
const TANK_STOCK_KEY = 'cng_owner_tank_stock'
const STATION_SETTINGS_KEY = 'cng_owner_station_settings'
const OWNER_WORKERS_KEY = 'cng_owner_workers'
const WORKER_ACTIVITY_KEY = 'cng_worker_activity'
const VEHICLES_KEY = 'cng_vehicles'
const REGISTERED_USERS_KEY = 'cng_registered_users'
const CURRENT_USER_KEY = 'cng_user'
const OWNER_ACCOUNTS_KEY = 'cng_owner_accounts'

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

let syncStarted = false
const unsubscribers = []
let bootstrapFlagsPromise = null

function dispatchEvents(names) {
  if (typeof window === 'undefined') return
  names.forEach((name) => window.dispatchEvent(new Event(name)))
}

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function safeWriteJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage failures
  }
}

function safeWriteString(key, value) {
  try {
    localStorage.setItem(key, String(value))
  } catch {
    // Ignore storage failures
  }
}

function normalizePhone(phone) {
  return String(phone || '').replace(/\D/g, '').slice(-10)
}

function getBootstrapRef() {
  return doc(db, 'meta', 'bootstrap')
}

async function getBootstrapFlags() {
  if (!bootstrapFlagsPromise) {
    bootstrapFlagsPromise = getDoc(getBootstrapRef())
      .then((snap) => (snap.exists() ? snap.data() : {}))
      .catch(() => ({}))
  }
  return bootstrapFlagsPromise
}

async function markBootstrapSeeded(flagName) {
  try {
    await setDoc(
      getBootstrapRef(),
      { [flagName]: true, updatedAt: new Date().toISOString() },
      { merge: true }
    )
    const current = await getBootstrapFlags()
    bootstrapFlagsPromise = Promise.resolve({ ...current, [flagName]: true })
  } catch {
    // Ignore network/rules errors
  }
}

function buildOwnerOrderFromBooking(b) {
  const [slotStart = '10', slotEnd = '11'] = String(b.slot || '10-11').split('-')
  return {
    id: b.id,
    userName: b.userName || 'Dikshant',
    vehicleNumber: b.vehicleNumber || '',
    vehicleName: b.vehicleName || '',
    stationName: b.stationName || '',
    stationAddress: b.stationAddress || '',
    pricePerKg: Number(b.pricePerKg) || 81,
    kgRequested: b.kgRequested ?? null,
    slotStart: b.slotStart || slotStart,
    slotEnd: b.slotEnd || slotEnd,
    amount: Number(b.amount) || 0,
    status: b.status || 'Placed',
    createdAt: b.createdAt || '',
  }
}

function readLocalStationConfig() {
  return {
    fuelAvailable: localStorage.getItem(FUEL_STATUS_KEY) !== 'false',
    stationOnline: localStorage.getItem(STATION_ONLINE_KEY) !== 'false',
    fuelPrice: Number(localStorage.getItem(FUEL_PRICE_KEY)) || 81,
    fuelPriceCustom: localStorage.getItem(FUEL_PRICE_CUSTOM_KEY) === 'true',
    tankStock: safeReadJson(TANK_STOCK_KEY, {
      capacityKg: 1000,
      remainingKg: 1000,
      usedKg: 0,
    }),
    operatingSettings: safeReadJson(STATION_SETTINGS_KEY, {
      openTime: '06:00',
      closeTime: '23:00',
      maxPerSlot: 10,
    }),
    favoriteStationIds: safeReadJson(FAVORITE_STATIONS_KEY, []),
    updatedAt: new Date().toISOString(),
  }
}

/**
 * Starts real-time Firestore listeners so User, Owner, and Worker panels
 * stay synchronized across devices and browser sessions.
 */
export function startFirestoreSync() {
  if (syncStarted || typeof window === 'undefined') return () => {}
  syncStarted = true

  // 1. Bookings & Owner Orders
  unsubscribers.push(
    onSnapshot(
      collection(db, 'bookings'),
      (snap) => {
        const items = snap.docs
          .map((d) => d.data())
          .filter((b) => b && b.id && !LEGACY_DEMO_IDS.has(b.id))
          .sort((a, b) =>
            String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
          )

        safeWriteJson(USER_BOOKINGS_KEY, items)
        safeWriteJson(OWNER_ORDERS_KEY, items.map(buildOwnerOrderFromBooking))
        dispatchEvents(['cng-bookings-updated'])
      },
      () => {}
    )
  )

  // 2. Wallet Balance
  unsubscribers.push(
    onSnapshot(
      doc(db, 'wallets', 'main'),
      async (snap) => {
        if (snap.exists()) {
          const bal = Number(snap.data()?.balance)
          if (Number.isFinite(bal)) {
            safeWriteString(WALLET_BALANCE_KEY, bal)
            dispatchEvents(['cng-wallet-updated'])
          }
          return
        }
        if (!snap.metadata.fromCache) {
          const localBal = Number(localStorage.getItem(WALLET_BALANCE_KEY))
          const initialBal = Number.isFinite(localBal) ? localBal : 1688
          await setDoc(
            doc(db, 'wallets', 'main'),
            { balance: initialBal, updatedAt: new Date().toISOString() },
            { merge: true }
          ).catch(() => {})
        }
      },
      () => {}
    )
  )

  // 3. Wallet Transactions
  unsubscribers.push(
    onSnapshot(
      collection(db, 'walletTransactions'),
      (snap) => {
        const items = snap.docs
          .map((d) => d.data())
          .filter((t) => t && t.id)
          .sort((a, b) =>
            String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
          )
          .slice(0, 30)

        safeWriteJson(WALLET_TX_KEY, items)
        dispatchEvents(['cng-wallet-updated'])
      },
      () => {}
    )
  )

  // 4. Station Config (Status, Fuel Availability, Pricing, Tank Stock, Settings, Favorites)
  unsubscribers.push(
    onSnapshot(
      doc(db, 'stationConfig', 'main'),
      async (snap) => {
        if (snap.exists()) {
          const data = snap.data() || {}
          if (typeof data.fuelAvailable === 'boolean') {
            safeWriteString(FUEL_STATUS_KEY, data.fuelAvailable)
          }
          if (typeof data.stationOnline === 'boolean') {
            safeWriteString(STATION_ONLINE_KEY, data.stationOnline)
          }
          if (Number.isFinite(Number(data.fuelPrice)) && Number(data.fuelPrice) > 0) {
            safeWriteString(FUEL_PRICE_KEY, Number(data.fuelPrice))
          }
          if (typeof data.fuelPriceCustom === 'boolean') {
            safeWriteString(FUEL_PRICE_CUSTOM_KEY, data.fuelPriceCustom)
          }
          if (data.tankStock && typeof data.tankStock === 'object') {
            safeWriteJson(TANK_STOCK_KEY, data.tankStock)
          }
          if (data.operatingSettings && typeof data.operatingSettings === 'object') {
            safeWriteJson(STATION_SETTINGS_KEY, data.operatingSettings)
          }
          if (Array.isArray(data.favoriteStationIds)) {
            safeWriteJson(FAVORITE_STATIONS_KEY, data.favoriteStationIds)
          }
          dispatchEvents(['cng-station-status-updated'])
          return
        }
        if (!snap.metadata.fromCache) {
          await setDoc(
            doc(db, 'stationConfig', 'main'),
            readLocalStationConfig(),
            { merge: true }
          ).catch(() => {})
        }
      },
      () => {}
    )
  )

  // 5. Workers
  unsubscribers.push(
    onSnapshot(
      collection(db, 'workers'),
      async (snap) => {
        const flags = await getBootstrapFlags()
        if (!snap.empty) {
          const items = snap.docs
            .map((d) => d.data())
            .filter((w) => w && w.id)
          safeWriteJson(OWNER_WORKERS_KEY, items)
          dispatchEvents(['cng-workers-updated'])
          return
        }
        if (snap.metadata.fromCache) return
        if (flags.workersSeeded) {
          safeWriteJson(OWNER_WORKERS_KEY, [])
          dispatchEvents(['cng-workers-updated'])
          return
        }
        const localWorkers = safeReadJson(OWNER_WORKERS_KEY, [])
        if (Array.isArray(localWorkers) && localWorkers.length > 0) {
          await syncWorkersListToFirestore(localWorkers)
        }
      },
      () => {}
    )
  )

  // 6. Worker Fill Activity
  unsubscribers.push(
    onSnapshot(
      collection(db, 'workerActivity'),
      (snap) => {
        const items = snap.docs
          .map((d) => d.data())
          .filter((a) => a && a.id)
          .sort((a, b) =>
            String(b.filledAt || '').localeCompare(String(a.filledAt || ''))
          )
          .slice(0, 30)

        safeWriteJson(WORKER_ACTIVITY_KEY, items)
        dispatchEvents(['cng-workers-updated'])
      },
      () => {}
    )
  )

  // 7. User Vehicles
  unsubscribers.push(
    onSnapshot(
      collection(db, 'vehicles'),
      async (snap) => {
        const flags = await getBootstrapFlags()
        if (!snap.empty) {
          const items = snap.docs
            .map((d) => d.data())
            .filter((v) => v && v.id)
          safeWriteJson(VEHICLES_KEY, items)
          dispatchEvents(['cng-vehicles-updated'])
          return
        }
        if (snap.metadata.fromCache) return
        if (flags.vehiclesSeeded) {
          safeWriteJson(VEHICLES_KEY, [])
          dispatchEvents(['cng-vehicles-updated'])
          return
        }
        const localVehicles = safeReadJson(VEHICLES_KEY, [])
        if (Array.isArray(localVehicles) && localVehicles.length > 0) {
          await syncVehiclesListToFirestore(localVehicles)
        }
      },
      () => {}
    )
  )

  // 8. Registered Users & Active Profile Sync
  unsubscribers.push(
    onSnapshot(
      collection(db, 'users'),
      async (snap) => {
        const flags = await getBootstrapFlags()
        if (!snap.empty) {
          const items = snap.docs
            .map((d) => d.data())
            .filter((u) => u && (u.phone || u.email || u.uid))
          safeWriteJson(REGISTERED_USERS_KEY, items)

          const current = safeReadJson(CURRENT_USER_KEY, null)
          if (current?.phone || current?.email || current?.uid) {
            const match = items.find(
              (u) =>
                (current.phone &&
                  u.phone &&
                  normalizePhone(u.phone) === normalizePhone(current.phone)) ||
                (current.uid && u.uid && u.uid === current.uid) ||
                (current.email &&
                  u.email &&
                  u.email.toLowerCase() === current.email.toLowerCase())
            )
            if (match) {
              safeWriteJson(CURRENT_USER_KEY, { ...current, ...match })
            }
          }
          dispatchEvents(['cng-users-updated'])
          return
        }
        if (snap.metadata.fromCache || flags.usersSeeded) return
        const localUsers = safeReadJson(REGISTERED_USERS_KEY, [])
        const current = safeReadJson(CURRENT_USER_KEY, null)
        if (Array.isArray(localUsers) && localUsers.length > 0) {
          for (const u of localUsers) {
            const merged =
              current && normalizePhone(current.phone) === normalizePhone(u.phone)
                ? { ...u, ...current }
                : u
            await syncUserToFirestore(merged)
          }
          await markBootstrapSeeded('usersSeeded')
        }
      },
      () => {}
    )
  )

  // 9. Station Owner Accounts
  unsubscribers.push(
    onSnapshot(
      collection(db, 'owners'),
      async (snap) => {
        const flags = await getBootstrapFlags()
        if (!snap.empty) {
          const items = snap.docs
            .map((d) => d.data())
            .filter((o) => o && o.id)
          safeWriteJson(OWNER_ACCOUNTS_KEY, items)
          dispatchEvents(['cng-station-status-updated', 'cng-owners-updated'])
          return
        }
        if (snap.metadata.fromCache) return
        if (flags.ownersSeeded) {
          safeWriteJson(OWNER_ACCOUNTS_KEY, [])
          dispatchEvents(['cng-station-status-updated', 'cng-owners-updated'])
          return
        }
        const localOwners = safeReadJson(OWNER_ACCOUNTS_KEY, [])
        if (Array.isArray(localOwners) && localOwners.length > 0) {
          for (const owner of localOwners) {
            await syncOwnerAccountToFirestore(owner)
          }
          await markBootstrapSeeded('ownersSeeded')
        }
      },
      () => {}
    )
  )

  return () => {
    unsubscribers.splice(0).forEach((unsub) => {
      try {
        unsub()
      } catch {
        // Ignore unsubscribe errors
      }
    })
    syncStarted = false
  }
}

export async function syncBookingToFirestore(booking) {
  if (!booking?.id) return
  try {
    await setDoc(doc(db, 'bookings', String(booking.id)), booking, {
      merge: true,
    })
  } catch {
    // Ignore write errors so local flow remains responsive
  }
}

export async function updateBookingStatusInFirestore(bookingId, status) {
  if (!bookingId) return
  try {
    await setDoc(
      doc(db, 'bookings', String(bookingId)),
      { status, updatedAt: new Date().toISOString() },
      { merge: true }
    )
  } catch {
    // Ignore write errors
  }
}

export async function syncWalletBalanceToFirestore(balance) {
  const num = Number(balance)
  if (!Number.isFinite(num)) return
  try {
    await setDoc(
      doc(db, 'wallets', 'main'),
      { balance: num, updatedAt: new Date().toISOString() },
      { merge: true }
    )
  } catch {
    // Ignore write errors
  }
}

export async function syncWalletTransactionToFirestore(tx) {
  if (!tx?.id) return
  try {
    await setDoc(doc(db, 'walletTransactions', String(tx.id)), tx, {
      merge: true,
    })
  } catch {
    // Ignore write errors
  }
}

export async function syncStationConfigToFirestore(partialConfig) {
  try {
    await setDoc(
      doc(db, 'stationConfig', 'main'),
      { ...partialConfig, updatedAt: new Date().toISOString() },
      { merge: true }
    )
  } catch {
    // Ignore write errors
  }
}

export async function syncWorkersListToFirestore(workers) {
  if (!Array.isArray(workers)) return
  try {
    const existingSnap = await getDocs(collection(db, 'workers'))
    const nextIds = new Set(workers.map((w) => String(w.id)))
    const batch = writeBatch(db)

    existingSnap.docs.forEach((docSnap) => {
      if (!nextIds.has(docSnap.id)) {
        batch.delete(docSnap.ref)
      }
    })

    workers.forEach((worker) => {
      if (!worker?.id) return
      batch.set(doc(db, 'workers', String(worker.id)), worker, { merge: true })
    })

    await batch.commit()
    await markBootstrapSeeded('workersSeeded')
  } catch {
    // Ignore write errors
  }
}

export async function syncWorkerActivityToFirestore(entry) {
  if (!entry?.id) return
  try {
    await setDoc(doc(db, 'workerActivity', String(entry.id)), entry, {
      merge: true,
    })
  } catch {
    // Ignore write errors
  }
}

export async function syncVehiclesListToFirestore(vehicles) {
  if (!Array.isArray(vehicles)) return
  try {
    const existingSnap = await getDocs(collection(db, 'vehicles'))
    const nextIds = new Set(vehicles.map((v) => String(v.id)))
    const batch = writeBatch(db)

    existingSnap.docs.forEach((docSnap) => {
      if (!nextIds.has(docSnap.id)) {
        batch.delete(docSnap.ref)
      }
    })

    vehicles.forEach((vehicle) => {
      if (!vehicle?.id) return
      batch.set(doc(db, 'vehicles', String(vehicle.id)), vehicle, {
        merge: true,
      })
    })

    await batch.commit()
    await markBootstrapSeeded('vehiclesSeeded')
  } catch {
    // Ignore write errors
  }
}

export async function syncVehicleToFirestore(vehicle) {
  if (!vehicle?.id) return
  try {
    await setDoc(doc(db, 'vehicles', String(vehicle.id)), vehicle, {
      merge: true,
    })
    await markBootstrapSeeded('vehiclesSeeded')
  } catch {
    // Ignore write errors
  }
}

export async function deleteVehiclesFromFirestore(vehicleIds) {
  if (!Array.isArray(vehicleIds) || vehicleIds.length === 0) return
  try {
    await Promise.all(
      vehicleIds.map((id) => deleteDoc(doc(db, 'vehicles', String(id))))
    )
    await markBootstrapSeeded('vehiclesSeeded')
  } catch {
    // Ignore delete errors
  }
}

export async function syncUserToFirestore(user) {
  const cleanPhone = normalizePhone(user?.phone)
  const cleanEmail = String(user?.email || '')
    .trim()
    .toLowerCase()
    .replace(/\//g, '')
  const docId =
    (user?.authProvider === 'google' && cleanEmail) ||
    cleanPhone ||
    cleanEmail ||
    user?.uid ||
    ''
  if (!docId) return
  try {
    await setDoc(
      doc(db, 'users', docId),
      {
        ...user,
        ...(cleanPhone ? { phone: cleanPhone } : {}),
        ...(cleanEmail ? { email: cleanEmail } : {}),
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    )
    if (user?.uid && docId !== user.uid) {
      await deleteDoc(doc(db, 'users', String(user.uid))).catch(() => {})
    }
    await markBootstrapSeeded('usersSeeded')
  } catch {
    // Ignore write errors
  }
}

export async function syncOwnerAccountToFirestore(ownerAccount) {
  if (!ownerAccount?.id) return
  try {
    await setDoc(doc(db, 'owners', String(ownerAccount.id)), ownerAccount, {
      merge: true,
    })
    await markBootstrapSeeded('ownersSeeded')
  } catch {
    // Ignore write errors
  }
}
