export default function BrandLogo({ size = 36 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="brand-svg"
    >
      <rect x="1" y="1" width="38" height="38" rx="11" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1.5" />
      <path
        d="M10 24.5L16.2 18.2L20.8 22.6L29.5 13.5"
        stroke="#1D4ED8"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24 13.5H29.5V19"
        stroke="#1D4ED8"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16.2" cy="18.2" r="2.6" fill="#059669" />
    </svg>
  );
}
