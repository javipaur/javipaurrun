/**
 * Marca de RunHub.
 */
export default function Logo({
  size = 36,
  markOnly = false,
  className = "",
  showWordmark = true,
}: {
  size?: number;
  markOnly?: boolean;
  className?: string;
  showWordmark?: boolean;
}) {
  const gradId = `rh-logo-${size}`;
  const showText = showWordmark && !markOnly;

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="RunHub"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#c9e85c" />
            <stop offset="1" stopColor="#daf18a" />
          </linearGradient>
        </defs>

        <rect x="2" y="2" width="60" height="60" rx="16" fill="#14271f" stroke={`url(#${gradId})`} strokeWidth="3" />
        <path d="M14 50 C20 34, 26 30, 32 32 C38 34, 42 22, 50 14" stroke={`url(#${gradId})`} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="50" cy="14" r="4.2" fill="#f4f7f1" />
        <path d="M20 20h8M20 26h5M40 40h8M40 46h5" stroke="#f4f7f1" strokeOpacity="0.45" strokeWidth="2.2" strokeLinecap="round" />
      </svg>

      {showText && (
        <span className="font-display text-[24px] font-extrabold uppercase tracking-[0.02em] text-chalk">
          Run<span className="text-primary-light">Hub</span>
        </span>
      )}
    </div>
  );
}
