import { getCustomOwnerStations } from '../utils/ownerAuthStore'

export const NEARBY_CNG_STATIONS = [
  {
    id: 1,
    name: 'MNGL CNG Station - Vilholi',
    description:
      'Main CNG station operated by MNGL with 24/7 service and high capacity.',
    price: 100,
    address: 'Pakhal Road, Vilholi, Nashik',
    city: 'Nashik',
    postalCode: '422010',
    contact: '9975553027',
    lat: 20.0005,
    lng: 73.7885,
    distanceKm: 0.9,
    status: 'Open',
  },
  {
    id: 2,
    name: 'Mahanagar Gas CNG Station - Pathardi',
    description:
      'High-pressure CNG dispensing station operated by Mahanagar Gas at Pathardi.',
    price: 81,
    address: 'Pathardi Phata, Nashik',
    city: 'Nashik',
    postalCode: '422010',
    contact: '0123456789',
    lat: 19.9785,
    lng: 73.7765,
    distanceKm: 2.1,
    status: 'Open',
  },
]

export function getAllCngStations() {
  return [...NEARBY_CNG_STATIONS, ...getCustomOwnerStations()]
}
