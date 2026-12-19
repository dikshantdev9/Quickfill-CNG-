const THEME_STORAGE_KEY = 'cng_theme'

export const THEME_OPTIONS = [
  { id: 'light', label: 'Light Mode' },
  { id: 'dark', label: 'Dark Mode' },
  { id: 'system', label: 'System Default' },
]

export function getStoredTheme() {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY)
    if (value === 'light' || value === 'dark' || value === 'system') {
      return value
    }
    return 'light'
  } catch {
    return 'light'
  }
}

export function resolveIsDark(mode) {
  if (mode === 'dark') return true
  if (mode === 'light') return false
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  }
  return false
}

export function applyThemeMode(mode) {
  const isDark = resolveIsDark(mode)
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', isDark)
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode)
  } catch {
    // Ignore storage failures
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('cng-theme-updated'))
  }
  return isDark
}

export function getThemeLabel(mode) {
  return THEME_OPTIONS.find((opt) => opt.id === mode)?.label || 'Light Mode'
}
