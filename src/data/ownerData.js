import {
  syncWorkerActivityToFirestore,
  syncWorkersListToFirestore,
} from '../services/firestoreSync'

export const OWNER_ORDERS = []

const OWNER_WORKERS_KEY = 'cng_owner_workers'
const WORKER_ACTIVITY_KEY = 'cng_worker_activity'

export const DEFAULT_OWNER_WORKERS = [
  {
    id: 'WK-1',
    name: 'sample',
    phone: '9876543210',
    passcode: '1234',
    qrScans: 0,
    revenueCollected: 0,
  },
]

function notifyWorkersUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('cng-workers-updated'))
  }
}

export function loadOwnerWorkers() {
  try {
    const raw = localStorage.getItem(OWNER_WORKERS_KEY)
    if (raw === null) {
      localStorage.setItem(
        OWNER_WORKERS_KEY,
        JSON.stringify(DEFAULT_OWNER_WORKERS)
      )
      return DEFAULT_OWNER_WORKERS
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return DEFAULT_OWNER_WORKERS
    return parsed.map((w) => ({
      ...w,
      qrScans: Number.isFinite(Number(w.qrScans)) ? Number(w.qrScans) : 0,
      revenueCollected: Number.isFinite(Number(w.revenueCollected))
        ? Number(w.revenueCollected)
        : 0,
    }))
  } catch {
    return DEFAULT_OWNER_WORKERS
  }
}

export function saveOwnerWorkers(workers) {
  try {
    localStorage.setItem(OWNER_WORKERS_KEY, JSON.stringify(workers))
  } catch {
    // Ignore storage failures
  }
  void syncWorkersListToFirestore(workers)
  notifyWorkersUpdated()
}

export function incrementWorkerQrScanCount(workerSession, fillAmount = 0) {
  if (!workerSession) return
  const workers = loadOwnerWorkers()
  const targetId = workerSession.id
  const targetPhone = String(workerSession.phone || '').replace(/\D/g, '').slice(-10)
  const addAmount = Number(fillAmount) || 0

  const updated = workers.map((w) => {
    const wPhone = String(w.phone || '').replace(/\D/g, '').slice(-10)
    const matches =
      (targetId && w.id === targetId) || (targetPhone && wPhone === targetPhone)
    if (!matches) return w
    return {
      ...w,
      qrScans: (Number(w.qrScans) || 0) + 1,
      revenueCollected: (Number(w.revenueCollected) || 0) + addAmount,
    }
  })

  saveOwnerWorkers(updated)
}

export function loadWorkerActivity() {
  try {
    const raw = localStorage.getItem(WORKER_ACTIVITY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function recordWorkerFillActivity(entry) {
  const fullEntry = {
    id: `ACT-${Date.now().toString().slice(-6)}`,
    filledAt: new Date().toISOString(),
    ...entry,
  }
  try {
    const existing = loadWorkerActivity()
    const next = [fullEntry, ...existing].slice(0, 30)
    localStorage.setItem(WORKER_ACTIVITY_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage failures
  }
  void syncWorkerActivityToFirestore(fullEntry)
  notifyWorkersUpdated()
}
