import React from 'react'

export function BackHeader({ onBack, label = 'Go back' }) {
  return (
    <div className="px-4 pt-4 pb-2">
      <button
        type="button"
        onClick={onBack}
        aria-label={label}
        className="p-1 -ml-1 text-[#1A1A1A] hover:opacity-70 cursor-pointer bg-transparent border-0 flex items-center"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <line x1="19" y1="12" x2="5" y2="12" />
          <polyline points="12 19 5 12 12 5" />
        </svg>
      </button>
    </div>
  )
}

export function BottomActionBar({ children, type = 'button', form, onClick }) {
  return (
    <button
      type={type}
      form={form}
      onClick={onClick}
      className="w-full min-h-[64px] pb-[env(safe-area-inset-bottom)] bg-[#2FB974] hover:bg-[#28A667] active:bg-[#23965C] text-white text-[16px] font-semibold flex items-center justify-center shrink-0 cursor-pointer border-0 transition-colors"
    >
      <span className="py-4">{children}</span>
    </button>
  )
}
