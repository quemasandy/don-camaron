export function Logo({ small }: { small?: boolean }) {
  return (
    <span className={small ? 'logo logo-small' : 'logo'}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="#F4B728" />
        <path d="M18 40c4-16 26-22 30-6" stroke="#B8661C" strokeWidth="12" fill="none" strokeLinecap="round" />
        <path d="M18 40c4-16 26-22 30-6" stroke="#E39A35" strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M13 45l7-11 6 11z" fill="#FF5A3C" />
      </svg>
      <span>Don Camarón</span>
    </span>
  );
}
