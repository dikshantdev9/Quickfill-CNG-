import React from 'react'

/**
 * Circular green & orange flame emblem matching the Station Details header icon.
 */
export default function CngLogoIcon({ className = 'w-[86px] h-[86px]' }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Light lime-green circular badge */}
      <circle cx="50" cy="50" r="46" fill="#D4E89E" />

      {/* Subtle green side crescents */}
      <path
        d="M11 33C8 44 8 56 11 67"
        stroke="#4CA86F"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M89 33C92 44 92 56 89 67"
        stroke="#4CA86F"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Outer white flame silhouette */}
      <path
        d="M49 12C54 24 66 32 69 47C71 58 67 74 53 81C41 86 28 79 25 65C22 52 29 40 34 33C33 41 37 46 40 48C37 35 42 22 49 12Z"
        fill="#FFFFFF"
      />

      {/* Main orange flame */}
      <path
        d="M49 15C53.5 26 64 34 67 48C69 58 65 72 52 78.5C41 83.5 30 77 27.5 64.5C25 53 31 42 35.5 36C34.5 43 38 48 41.5 50C38.5 38 43 25 49 15Z"
        fill="#F26C21"
      />

      {/* Inner golden-yellow flame highlights */}
      <path
        d="M48 21C46 31 48 39 54 46C59 52 60 64 52 72C45 78 36 74 34 65C32 58 35 51 39 46C38 53 41 59 46 62C43 53 43 36 48 21Z"
        fill="#F9C734"
      />
      <path
        d="M48 49C53 54 55 63 50 69C46 73 41 71 39 65C38 61 40 57 42 54C42 58 44 61 47 62C46 57 46 53 48 49Z"
        fill="#FFF3B0"
      />
    </svg>
  )
}
