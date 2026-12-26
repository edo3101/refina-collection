import React from 'react'

export function TulipMark({ className = 'w-7 h-7' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M32 54C32 54 32 36 32 28"
        stroke="#7B2869"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M32 48C22 47 16 40 16 32C24 33 29 39 32 48Z"
        fill="#E4B4B4"
        stroke="#7B2869"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M32 48C42 47 48 40 48 32C40 33 35 39 32 48Z"
        fill="#E4B4B4"
        stroke="#7B2869"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M32 31C23 31 19 23 22 14C26 17 29 20 32 25C35 20 38 17 42 14C45 23 41 31 32 31Z"
        fill="#7B2869"
      />
      <path
        d="M32 10C35 14 36 19 32 26C28 19 29 14 32 10Z"
        fill="#A91D22"
      />
    </svg>
  )
}

export function ProductIllustration({ category, accentColor = '#A91D22' }) {
  if (category === 'craft') {
    return (
      <svg viewBox="0 0 220 150" className="product-svg" aria-hidden="true">
        <defs>
          <linearGradient id="craftBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDF3F3" />
            <stop offset="100%" stopColor="#F5E1E4" />
          </linearGradient>
        </defs>
        <rect width="220" height="150" rx="14" fill="url(#craftBg)" />
        <circle cx="176" cy="34" r="24" fill={accentColor} fillOpacity="0.12" />
        <path
          d="M84 52C84 36 96 28 110 28C124 28 136 36 136 52"
          stroke={accentColor}
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
        <rect
          x="68"
          y="50"
          width="84"
          height="74"
          rx="10"
          fill="#FFFFFF"
          stroke={accentColor}
          strokeWidth="2.5"
        />
        <rect
          x="80"
          y="74"
          width="60"
          height="32"
          rx="6"
          fill={accentColor}
          fillOpacity="0.18"
          stroke={accentColor}
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <circle cx="110" cy="90" r="7" fill={accentColor} fillOpacity="0.7" />
      </svg>
    )
  }

  if (category === 'design') {
    return (
      <svg viewBox="0 0 220 150" className="product-svg" aria-hidden="true">
        <rect width="220" height="150" rx="14" fill="#FAF2F6" />
        <path
          d="M35 125L185 125"
          stroke="#D7B2C4"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <path
          d="M90 26L110 34L130 26L144 48L132 54L126 44L126 118L94 118L94 44L88 54L76 48Z"
          fill="#FFFFFF"
          stroke={accentColor}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M94 56L126 56L122 92L98 92Z"
          fill={accentColor}
          fillOpacity="0.18"
        />
        <circle cx="164" cy="44" r="14" fill="#7B2869" fillOpacity="0.12" />
        <path
          d="M158 44L164 38L170 44L164 50Z"
          fill="#7B2869"
          fillOpacity="0.6"
        />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 220 150" className="product-svg" aria-hidden="true">
      <defs>
        <linearGradient id="fashionBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDF6F0" />
          <stop offset="100%" stopColor="#F4E2E2" />
        </linearGradient>
      </defs>
      <rect width="220" height="150" rx="14" fill="url(#fashionBg)" />
      <circle cx="46" cy="36" r="22" fill={accentColor} fillOpacity="0.1" />
      <path
        d="M96 24L110 30L124 24L136 38L150 62L136 68L128 52L134 126L86 126L92 52L84 68L70 62L84 38Z"
        fill="#FFFFFF"
        stroke={accentColor}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M95 54L125 54L129 112L91 112Z"
        fill={accentColor}
        fillOpacity="0.16"
      />
      <path
        d="M110 30V112"
        stroke={accentColor}
        strokeWidth="1.5"
        strokeDasharray="3 3"
      />
    </svg>
  )
}
