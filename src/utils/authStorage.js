import { syncUserToFirestore } from '../services/firestoreSync'

const REGISTERED_USERS_KEY = 'cng_registered_users'
const CURRENT_USER_KEY = 'cng_user'

const DEFAULT_USER_PROFILE = {
  name: 'Dikshant',
  phone: '8275238798',
  email: '',
  city: 'Nashik',
  address: '',
  dob: '',
  licenseNumber: '',
  photo: '',
}

const DEFAULT_REGISTERED_USERS = [
  { name: 'Dikshant', phone: '8275238798' },
]

export function normalizePhone(phone) {
  return String(phone || '').replace(/\D/g, '').slice(-10)
}

export function getRegisteredUsers() {
  try {
    const raw = localStorage.getItem(REGISTERED_USERS_KEY)
    if (raw === null) {
      localStorage.setItem(
        REGISTERED_USERS_KEY,
        JSON.stringify(DEFAULT_REGISTERED_USERS)
      )
      return DEFAULT_REGISTERED_USERS
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : DEFAULT_REGISTERED_USERS
  } catch {
    return DEFAULT_REGISTERED_USERS
  }
}

export function registerUserAccount(name, phone) {
  const cleanName = name.trim()
  const cleanPhone = normalizePhone(phone) || phone.trim()
  const users = getRegisteredUsers()
  const filtered = users.filter((u) => normalizePhone(u.phone) !== cleanPhone)
  const nextUsers = [{ name: cleanName, phone: cleanPhone }, ...filtered]

  const profile = {
    ...DEFAULT_USER_PROFILE,
    name: cleanName,
    phone: cleanPhone,
  }

  try {
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(nextUsers))
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(profile))
  } catch {
    // Ignore storage failures
  }

  void syncUserToFirestore(profile)
  return profile
}

export function findRegisteredUserByPhone(phone) {
  const target = normalizePhone(phone)
  if (!target) return null
  const users = getRegisteredUsers()
  return users.find((u) => normalizePhone(u.phone) === target) || null
}

export function getActiveUserProfile() {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY)
    if (!raw) return DEFAULT_USER_PROFILE
    const parsed = JSON.parse(raw)
    return {
      ...DEFAULT_USER_PROFILE,
      ...parsed,
      name: parsed?.name || DEFAULT_USER_PROFILE.name,
      phone: parsed?.phone || DEFAULT_USER_PROFILE.phone,
    }
  } catch {
    return DEFAULT_USER_PROFILE
  }
}

export function setActiveUser(user) {
  const current = getActiveUserProfile()
  const merged = {
    ...current,
    ...user,
  }
  try {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(merged))
  } catch {
    // Ignore storage failures
  }
  return merged
}

export function updateActiveUserProfile(updates) {
  const updated = setActiveUser(updates)
  const cleanPhone = normalizePhone(updated.phone) || updated.phone

  try {
    const users = getRegisteredUsers()
    const exists = users.some((u) => normalizePhone(u.phone) === cleanPhone)
    const nextUsers = exists
      ? users.map((u) =>
          normalizePhone(u.phone) === cleanPhone
            ? { ...u, name: updated.name, phone: cleanPhone }
            : u
        )
      : [{ name: updated.name, phone: cleanPhone }, ...users]
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(nextUsers))
  } catch {
    // Ignore storage failures
  }

  void syncUserToFirestore(updated)
  return updated
}
