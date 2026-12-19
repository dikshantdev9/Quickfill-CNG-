import React from 'react'

export function UnderlinedInput({
  id,
  label,
  type = 'text',
  inputMode,
  value,
  onChange,
  placeholder,
  className = '',
}) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="block text-[13.5px] font-semibold text-[#1D1D1F] mb-2"
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        inputMode={inputMode}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full pl-4 pb-2.5 text-[14.5px] text-[#1D1D1F] placeholder:text-[#8E8E93] bg-transparent border-b border-[#B8B8BE] focus:border-[#36B57B] focus:outline-none transition-colors"
      />
    </div>
  )
}

export function PrimaryButton({ children, type = 'button', onClick, className = '' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`w-full h-[46px] rounded-[6px] bg-[#36B57B] hover:bg-[#2FA36E] active:scale-[0.99] text-white text-[15.5px] font-normal shadow-[0_4px_12px_rgba(54,181,123,0.28)] transition cursor-pointer ${className}`}
    >
      {children}
    </button>
  )
}
