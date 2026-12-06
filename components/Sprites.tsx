/** Inline SVG symbols reused across the site (logo beans, arrow). */
export function Sprites() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <symbol id="logo-beans" viewBox="0 0 64 64">
          <g fill="currentColor">
            <ellipse cx="20" cy="40" rx="13" ry="16" transform="rotate(-25 20 40)" />
            <ellipse cx="44" cy="40" rx="13" ry="16" transform="rotate(25 44 40)" />
            <ellipse cx="32" cy="19" rx="12" ry="14" />
          </g>
          <g fill="none" stroke="var(--logo-cut,#49291c)" strokeWidth="2.6" strokeLinecap="round">
            <path d="M14 30c7 5 5 15 12 21" />
            <path d="M50 30c-7 5-5 15-12 21" />
            <path d="M29 7c5 6-2 14 4 24" />
          </g>
        </symbol>
        <symbol id="arrow-down" viewBox="0 0 24 24">
          <path d="M12 4v16m0 0-6-6m6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </symbol>
      </defs>
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <use href="#logo-beans" />
    </svg>
  );
}
