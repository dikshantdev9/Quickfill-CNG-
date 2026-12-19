import React from 'react'

/**
 * Crisp isometric fuel/CNG station illustration matching the Sign Up screen artwork.
 */
export default function StationIllustration({ className = '' }) {
  return (
    <svg
      viewBox="0 0 380 185"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Fuel station illustration"
    >
      {/* Ground soft shadow */}
      <ellipse cx="190" cy="166" rx="164" ry="5" fill="#E6E1E6" />
      <polygon points="34,163 346,163 338,167 42,167" fill="#B5A7B4" />
      <polygon points="44,160 338,160 346,163 34,163" fill="#CFC4CE" />

      {/* Left Kiosk ("Market") */}
      <g>
        {/* Back/inner shaded wall */}
        <polygon points="62,115 112,110 112,160 62,160" fill="#6F4F6D" />
        {/* Left side pillar */}
        <polygon points="56,116 64,115 64,160 56,160" fill="#A98CA7" />
        {/* Interior dark doorway */}
        <polygon points="73,120 100,118 100,160 73,160" fill="#513650" />
        {/* Counter window / desk */}
        <rect x="65" y="138" width="12" height="22" fill="#9D7F9B" />
        <rect x="67" y="140" width="8" height="3" fill="#E5DCE5" />
        {/* Right kiosk pillar */}
        <polygon points="100,117 112,116 112,160 100,160" fill="#9C7E9A" />
        {/* Kiosk roof */}
        <polygon points="48,113 108,105 124,109 64,117" fill="#9FB141" />
        <polygon points="48,113 108,105 108,112 48,119" fill="#85962D" />
        <polygon points="108,105 124,109 124,115 108,112" fill="#6D7B21" />
        <text
          x="77"
          y="112"
          fill="#F5E99B"
          fontSize="6.5"
          fontWeight="600"
          fontFamily="Poppins, sans-serif"
          textAnchor="middle"
          transform="rotate(-5 77 112)"
        >
          Market
        </text>
      </g>

      {/* Background Right Shop ("24/7") under canopy */}
      <g>
        <polygon points="154,116 206,113 206,160 154,160" fill="#6C4C6A" />
        <polygon points="175,119 202,117 202,160 175,160" fill="#876685" />
        {/* Window/door dark cutout */}
        <polygon points="182,122 199,121 199,158 182,158" fill="#523751" />
        {/* Small 24/7 roof */}
        <polygon points="148,114 202,109 214,112 160,117" fill="#9FB141" />
        <polygon points="148,114 202,109 202,115 148,119" fill="#85962D" />
        <text
          x="189"
          y="114"
          fill="#F5E99B"
          fontSize="5"
          fontWeight="600"
          fontFamily="Poppins, sans-serif"
          textAnchor="middle"
        >
          24/7
        </text>
      </g>

      {/* Fuel Dispenser / Pump */}
      <g>
        {/* Outer pump housing */}
        <rect x="148" y="118" width="24" height="42" rx="1.5" fill="#EDE9ED" />
        <rect x="149" y="119" width="22" height="41" rx="1" fill="#553A54" />
        {/* Top brand bar */}
        <rect x="150" y="120" width="20" height="5" fill="#A688A4" />
        {/* Screen */}
        <rect x="153" y="127" width="14" height="8" rx="0.8" fill="#FFFFFF" />
        <rect x="154.5" y="128.5" width="11" height="2.5" fill="#D5CDD5" />
        <rect x="154.5" y="132" width="7" height="2" fill="#9FB141" />
        {/* Nozzle panels */}
        <rect x="151" y="138" width="5.5" height="17" rx="0.5" fill="#E6B83C" />
        <rect x="157.5" y="138" width="5.5" height="17" rx="0.5" fill="#C94A58" />
        <rect x="164" y="138" width="5" height="17" rx="0.5" fill="#4D8FA8" />
        {/* Hose lines */}
        <path d="M148 129 C145 135, 145 147, 148 153" stroke="#3F293E" strokeWidth="1.5" fill="none" />
        <path d="M172 129 C175 135, 175 147, 172 153" stroke="#3F293E" strokeWidth="1.5" fill="none" />
        {/* Pump plinth */}
        <rect x="146" y="158" width="28" height="3" fill="#7D5E7B" />
      </g>

      {/* Main Left Support Pillar */}
      <g>
        {/* Front face */}
        <polygon points="116,74 134,71 142,160 110,160" fill="#B296B0" />
        {/* Right side shaded face */}
        <polygon points="134,71 153,75 156,160 142,160" fill="#745372" />
        {/* Dark olive/plum pillar base trim */}
        <polygon points="110,152 142,150 142,160 110,160" fill="#5A6122" />
        <polygon points="142,150 156,153 156,160 142,160" fill="#463145" />
      </g>

      {/* Center-Right Short Pedestal / Bollard */}
      <g>
        <polygon points="205,127 224,125 224,160 205,160" fill="#8C6D8A" />
        <polygon points="224,125 231,128 231,160 224,160" fill="#5E425D" />
      </g>

      {/* Main Right Support Pillar */}
      <g>
        {/* Left inner shaded face */}
        <polygon points="236,64 252,61 255,160 232,160" fill="#7C5C7A" />
        {/* Front-right wide face */}
        <polygon points="252,61 286,65 280,160 255,160" fill="#B59AB3" />
        {/* Outer right shaded edge */}
        <polygon points="286,65 294,68 286,160 280,160" fill="#6F4F6D" />
        {/* Dark olive/plum base */}
        <polygon points="232,151 255,148 255,160 232,160" fill="#4B344A" />
        <polygon points="255,148 280,152 280,160 255,160" fill="#5E6623" />
      </g>

      {/* Price Totem / Pylon on Far Right */}
      <g>
        {/* Light grey/plum outer frame */}
        <polygon points="304,69 336,73 332,160 301,160" fill="#C6B7C5" />
        {/* Side thickness */}
        <polygon points="336,73 341,75 337,160 332,160" fill="#8D738B" />
        {/* Inner dark display panel */}
        <polygon points="307,75 332,78 329,153 305,153" fill="#462F45" />
        {/* LED price rows */}
        {[0, 1, 2, 3, 4].map((idx) => {
          const y = 82 + idx * 12
          return (
            <g key={idx}>
              <polygon
                points={`309,${y} 329,${y + 1.5} 328.5,${y + 9} 308.5,${y + 7.5}`}
                fill={idx % 2 === 0 ? '#9B294B' : '#7D1E3B'}
              />
              <rect x="311" y={y + 2.5} width="4" height="3" rx="0.5" fill="#F2D7DF" opacity="0.85" />
            </g>
          )
        })}
      </g>

      {/* Main Canopy Roof */}
      <g>
        {/* Underside soffit */}
        <polygon points="88,75 236,53 348,68 205,86" fill="#E9E4E9" />
        {/* Recessed ceiling light panels */}
        <polygon points="150,74 176,70 185,72 159,76" fill="#FFFFFF" />
        <polygon points="196,68 224,64 233,66 205,70" fill="#FFFFFF" />
        <polygon points="244,65 272,68 264,71 236,68" fill="#FFFFFF" />

        {/* Canopy dark inner shadow lip */}
        <polygon points="86,73 236,50 236,55 86,77" fill="#5D425C" />

        {/* Top roof surface (olive-lime) */}
        <polygon points="82,66 234,37 354,57 236,50" fill="#A5B744" />
        {/* Front-left main green fascia */}
        <polygon points="82,66 236,49 236,59 82,75" fill="#8A9C30" />
        {/* Top trim highlight */}
        <polygon points="82,66 236,49 236,51 82,68" fill="#B6C856" />
        {/* Front-right darker green fascia */}
        <polygon points="236,49 354,62 354,71 236,59" fill="#6F7F22" />
      </g>

      {/* Rooftop "Oil" Sign Box */}
      <g>
        {/* Top face */}
        <polygon points="230,27 278,34 287,32 239,25" fill="#B4C652" />
        {/* Front face */}
        <polygon points="230,27 278,34 278,54 230,48" fill="#8F9F34" />
        {/* Right side face */}
        <polygon points="278,34 287,32 287,52 278,54" fill="#6B7B20" />
        {/* "Oil" text */}
        <text
          x="254"
          y="45"
          fill="#FAF1A8"
          fontSize="12"
          fontWeight="600"
          fontFamily="Poppins, sans-serif"
          textAnchor="middle"
          transform="rotate(7.5 254 45)"
        >
          Oil
        </text>
      </g>
    </svg>
  )
}
