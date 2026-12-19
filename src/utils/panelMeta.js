function encodeSvgFavicon(svg) {
  return `data:image/svg+xml,${encodeURIComponent(svg.trim())}`
}

const USER_FAVICON = encodeSvgFavicon(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#2FB974"/>
    <rect x="16" y="14" width="22" height="34" rx="4" fill="#FFFFFF"/>
    <rect x="20" y="19" width="14" height="10" rx="2" fill="#2FB974"/>
    <path d="M38 24H43C45.2 24 47 25.8 47 28V40C47 42.2 45.2 44 43 44C40.8 44 39 42.2 39 40V35" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" fill="none"/>
    <rect x="13" y="48" width="28" height="4" rx="2" fill="#FFFFFF"/>
  </svg>
`)

const OWNER_FAVICON = encodeSvgFavicon(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#1677FF"/>
    <path d="M12 24L32 13L52 24V29H12V24Z" fill="#FFFFFF"/>
    <rect x="17" y="31" width="7" height="17" rx="1.5" fill="#FFFFFF"/>
    <rect x="28.5" y="31" width="7" height="17" rx="1.5" fill="#FFFFFF"/>
    <rect x="40" y="31" width="7" height="17" rx="1.5" fill="#FFFFFF"/>
    <rect x="12" y="48" width="40" height="4" rx="2" fill="#FFFFFF"/>
  </svg>
`)

const WORKER_FAVICON = encodeSvgFavicon(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="16" fill="#0F766E"/>
    <rect x="14" y="14" width="14" height="14" rx="3" stroke="#FFFFFF" stroke-width="3.5" fill="none"/>
    <rect x="36" y="14" width="14" height="14" rx="3" stroke="#FFFFFF" stroke-width="3.5" fill="none"/>
    <rect x="14" y="36" width="14" height="14" rx="3" stroke="#FFFFFF" stroke-width="3.5" fill="none"/>
    <rect x="36" y="36" width="6" height="6" rx="1.5" fill="#FFFFFF"/>
    <rect x="44" y="44" width="6" height="6" rx="1.5" fill="#FFFFFF"/>
    <rect x="36" y="44" width="6" height="6" rx="1.5" fill="#FFFFFF"/>
    <rect x="44" y="36" width="6" height="6" rx="1.5" fill="#FFFFFF"/>
  </svg>
`)

export function getPanelMeta(pathname) {
  if (pathname.startsWith('/owner')) {
    let section = 'Station Owner'
    if (pathname.includes('/login')) section = 'Station Owner Login'
    else if (pathname.includes('/signup')) section = 'Station Owner Sign Up'
    else if (pathname.includes('/orders')) section = 'Station Owner — Orders'
    else if (pathname.includes('/update/fuel'))
      section = 'Station Owner — Fuel Availability'
    else if (pathname.includes('/update/status'))
      section = 'Station Owner — Station Status'
    else if (pathname.includes('/update/pricing'))
      section = 'Station Owner — Update Pricing'
    else if (pathname.includes('/workers'))
      section = 'Station Owner — Workers'
    else if (pathname.includes('/analytics'))
      section = 'Station Owner — Analytics'
    else if (pathname.includes('/dashboard'))
      section = 'Station Owner — Dashboard'

    return { title: `${section} | QuickFill`, icon: OWNER_FAVICON }
  }

  if (pathname.startsWith('/worker')) {
    const section = pathname.includes('/login')
      ? 'Station Worker Login'
      : 'Station Worker — QR Scanner'
    return { title: `${section} | QuickFill`, icon: WORKER_FAVICON }
  }

  let section = 'User Panel'
  if (pathname === '/' || pathname.startsWith('/signup')) section = 'User — Sign Up'
  else if (pathname.startsWith('/login')) section = 'User — Sign In'
  else if (pathname.startsWith('/home')) section = 'User — Nearby CNG Stations'
  else if (pathname.includes('/book')) section = 'User — Book CNG Slot'
  else if (pathname.startsWith('/station')) section = 'User — Station Details'
  else if (pathname.startsWith('/vehicles/add')) section = 'User — Add Vehicle'
  else if (pathname.startsWith('/vehicles')) section = 'User — Vehicles'
  else if (pathname.startsWith('/settings')) section = 'User — Settings'
  else if (pathname.startsWith('/profile')) section = 'User — Profile'
  else if (pathname.startsWith('/wallet')) section = 'User — Wallet'
  else if (pathname.startsWith('/bookings')) section = 'User — Bookings'

  return { title: `${section} | QuickFill`, icon: USER_FAVICON }
}

export function applyPanelMeta(pathname) {
  if (typeof document === 'undefined') return
  const { title, icon } = getPanelMeta(pathname)
  document.title = title

  let link = document.querySelector("link[rel~='icon']")
  if (!link) {
    link = document.createElement('link')
    link.rel = 'icon'
    document.head.appendChild(link)
  }
  link.type = 'image/svg+xml'
  link.href = icon
}
