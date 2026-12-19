import React from 'react'

export default function MobileShell({ children, className = '' }) {
  return (
    <div className="min-h-screen w-full bg-neutral-100 flex justify-center md:py-3">
      <main
        className={`w-full max-w-[430px] min-h-screen md:min-h-[calc(100vh-1.5rem)] bg-white flex flex-col px-6 pt-12 pb-10 md:rounded-[24px] md:overflow-hidden md:shadow-[0_14px_45px_rgba(15,23,42,0.12)] md:border md:border-black/5 ${className}`}
      >
        {children}
      </main>
    </div>
  )
}
