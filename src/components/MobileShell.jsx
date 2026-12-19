import React from 'react'

export default function MobileShell({ children, className = '' }) {
  return (
    <div className="h-[100dvh] w-full bg-neutral-100 flex justify-center overflow-hidden md:py-3">
      <main
        className={`w-full max-w-[430px] h-full bg-white flex flex-col overflow-x-hidden overflow-y-auto px-5 sm:px-6 pt-6 sm:pt-10 pb-6 sm:pb-8 md:rounded-[24px] md:shadow-[0_14px_45px_rgba(15,23,42,0.12)] md:border md:border-black/5 ${className}`}
      >
        {children}
      </main>
    </div>
  )
}
