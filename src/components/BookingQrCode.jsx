import React, { useEffect, useState } from 'react'
import QRCode from 'qrcode'

export default function BookingQrCode({
  value,
  bookingId,
  size = 176,
  showDownload = true,
}) {
  const [dataUrl, setDataUrl] = useState('')

  useEffect(() => {
    let active = true
    if (!value) return undefined

    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 2,
      color: {
        dark: '#111827',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setDataUrl(url)
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [value, size])

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="mx-auto rounded-lg bg-neutral-100 animate-pulse"
      />
    )
  }

  return (
    <div className="flex flex-col items-center">
      <div className="p-2 bg-white rounded-[10px] border border-[#E5E7EB] shadow-xs inline-block">
        <img
          src={dataUrl}
          alt={`Booking QR for ${bookingId || 'slot'}`}
          width={size}
          height={size}
          className="block rounded-[4px]"
        />
      </div>

      {showDownload && (
        <a
          href={dataUrl}
          download={`cng-booking-${String(bookingId || 'qr').slice(0, 8)}.png`}
          className="mt-2 text-[12.5px] font-semibold text-[#1677FF] hover:underline"
        >
          Download QR PNG
        </a>
      )}
    </div>
  )
}
