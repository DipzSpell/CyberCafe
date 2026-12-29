/** Green hill, blue sky. An original drawing of the view everybody remembers. */
export default function Wallpaper() {
  return (
    <svg
      className="os-wallpaper"
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1F66D6" />
          <stop offset="0.6" stopColor="#6FB4F5" />
          <stop offset="1" stopColor="#D3ECFF" />
        </linearGradient>
        <linearGradient id="wp-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4FA83A" />
          <stop offset="1" stopColor="#2F7F2B" />
        </linearGradient>
        <linearGradient id="wp-near" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#A5DB3F" />
          <stop offset="0.55" stopColor="#5DB52F" />
          <stop offset="1" stopColor="#2E8A28" />
        </linearGradient>
        <filter id="wp-soft" x="-20%" y="-40%" width="140%" height="180%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      <rect width="400" height="220" fill="url(#wp-sky)" />
      <g fill="#fff" filter="url(#wp-soft)">
        <ellipse cx="215" cy="58" rx="52" ry="11" opacity="0.9" />
        <ellipse cx="240" cy="48" rx="28" ry="11" opacity="0.9" />
        <ellipse cx="330" cy="104" rx="62" ry="10" opacity="0.75" />
        <ellipse cx="120" cy="128" rx="58" ry="8" opacity="0.7" />
        <ellipse cx="60" cy="38" rx="38" ry="7" opacity="0.55" />
      </g>
      <path d="M0 196Q90 150 200 182T400 160V300H0Z" fill="url(#wp-far)" />
      <path d="M0 226Q120 168 250 206T400 214V300H0Z" fill="url(#wp-near)" />
    </svg>
  )
}
