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
      <defs>
        <linearGradient id="lp-brand" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#E4E4E8" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#lp-brand)" />
      <path
        d="M8 20h5.5l3.5-8 6 16 3.5-8H32"
        stroke="#0A0A0B"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
