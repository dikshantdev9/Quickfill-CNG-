import { syncUserToFirestore } from '../services/firestoreSync'

const REGISTERED_USERS_KEY = 'cng_registered_users'
const CURRENT_USER_KEY = 'cng_user'

const DEFAULT_USER_PROFILE = {
  name: 'Dikshant',
  phone: '8275238798',
  passcode: '1234',
  email: '',
  city: 'Nashik',
  address: '',
  dob: '',
  licenseNumber: '',
  photo: '',
}

const DEFAULT_REGISTERED_USERS = [
  { name: 'Dikshant', phone: '8275238798', passcode: '1234' },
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

export function registerUserAccount(name, phone, passcode = '1234') {
  const cleanName = name.trim()
  const cleanPhone = normalizePhone(phone) || phone.trim()
  const cleanPasscode = String(passcode || '1234').trim()
  const users = getRegisteredUsers()
  const filtered = users.filter((u) => normalizePhone(u.phone) !== cleanPhone)
  const nextUsers = [
    { name: cleanName, phone: cleanPhone, passcode: cleanPasscode },
    ...filtered,
  ]

  const profile = {
    ...DEFAULT_USER_PROFILE,
    name: cleanName,
    phone: cleanPhone,
    passcode: cleanPasscode,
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

export function authenticateUserByPasscode(phone, passcode) {
  const user = findRegisteredUserByPhone(phone)
  if (!user) {
    return { ok: false, reason: 'not_found', user: null }
  }
  const expected = String(user.passcode || '1234').trim()
  if (expected !== String(passcode || '').trim()) {
    return { ok: false, reason: 'wrong_passcode', user: null }
  }
  return { ok: true, reason: '', user }
}

export function signInOrCreateGoogleUser({ uid, displayName, email, photoURL }) {
  const cleanEmail = String(email || '').trim().toLowerCase()
  const cleanName = String(displayName || '').trim() || cleanEmail.split('@')[0] || 'User'
  const users = getRegisteredUsers()

  const existing = users.find(
    (u) =>
      (uid && u.uid === uid) ||
      (cleanEmail && String(u.email || '').trim().toLowerCase() === cleanEmail)
  )

  const profile = {
    ...DEFAULT_USER_PROFILE,
    phone: existing?.phone || '',
    passcode: existing?.passcode || '1234',
    ...existing,
    uid: uid || existing?.uid || '',
    name: existing?.name || cleanName,
    email: cleanEmail || existing?.email || '',
    photo: existing?.photo || photoURL || '',
    authProvider: 'google',
    lastLoginAt: new Date().toISOString(),
  }

  const others = users.filter(
    (u) =>
      !(
        (uid && u.uid === uid) ||
        (cleanEmail && String(u.email || '').trim().toLowerCase() === cleanEmail)
      )
  )
  const nextUsers = [profile, ...others]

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
      phone:
        parsed?.authProvider === 'google'
          ? parsed?.phone || ''
          : parsed?.phone || DEFAULT_USER_PROFILE.phone,
    }
  } catch {
    return DEFAULT_USER_PROFILE
  }
}

export function setActiveUser(user) {
  const current = getActiveUserProfile()
  const sameUser =
    (user?.phone &&
      current?.phone &&
      normalizePhone(user.phone) === normalizePhone(current.phone)) ||
    (user?.uid && current?.uid && user.uid === current.uid) ||
    (user?.email &&
      current?.email &&
      String(user.email).toLowerCase() === String(current.email).toLowerCase())

  const merged = sameUser
    ? { ...current, ...user }
    : { ...DEFAULT_USER_PROFILE, phone: user?.phone || '', ...user }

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
    const matchIndex = users.findIndex(
      (u) =>
        (cleanPhone && normalizePhone(u.phone) === cleanPhone) ||
        (updated.uid && u.uid === updated.uid) ||
        (updated.email &&
          u.email &&
          u.email.toLowerCase() === updated.email.toLowerCase())
    )
    const nextUsers =
      matchIndex >= 0
        ? users.map((u, idx) =>
            idx === matchIndex
              ? {
                  ...u,
                  ...updated,
                  name: updated.name,
                  phone: cleanPhone,
                  passcode: updated.passcode || u.passcode || '1234',
                }
              : u
          )
        : [
            {
              ...updated,
              name: updated.name,
              phone: cleanPhone,
              passcode: updated.passcode || '1234',
            },
            ...users,
          ]
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(nextUsers))
  } catch {
    // Ignore storage failures
  }

  void syncUserToFirestore(updated)
  return updated
}
