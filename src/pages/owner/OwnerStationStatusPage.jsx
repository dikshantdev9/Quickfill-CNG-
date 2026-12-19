import React from 'react'
import OwnerStatusTogglePage from '../../components/OwnerStatusTogglePage'

export default function OwnerStationStatusPage() {
  return (
    <OwnerStatusTogglePage
      title="Station Status"
      storageKey="cng_owner_station_online"
      activeLabel="Online"
      inactiveLabel="Offline"
    />
  )
}
