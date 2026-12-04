/** One line-icon set (16px, 1.5 stroke) used across the app. */

const base = {
  width: 16,
  height: 16,
  viewBox: '0 0 16 16',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: 'false' as const,
}

export function SearchIcon({ className = '' }: { className?: string }) {
  return (
    <svg {...base} className={className}>
      <circle cx="7" cy="7" r="4.25" />
      <path d="m10.2 10.2 3 3" />
    </svg>
  )
}

export function MenuIcon({ className = '' }: { className?: string }) {
  return (
    <svg {...base} className={className}>
      <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />
    </svg>
  )
}

export function ChevronIcon({ className = '' }: { className?: string }) {
  return (
    <svg {...base} className={className}>
      <path d="m6 3.5 4.5 4.5L6 12.5" />
    </svg>
  )
}

export function GitHubIcon({ className = '' }: { className?: string }) {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="currentColor" aria-hidden focusable="false" className={className}>
      <path d="M8 .8a7.2 7.2 0 0 0-2.28 14.03c.36.07.49-.15.49-.34v-1.2c-2 .44-2.43-.97-2.43-.97-.33-.83-.8-1.05-.8-1.05-.66-.45.05-.44.05-.44.72.05 1.1.74 1.1.74.64 1.1 1.69.78 2.1.6.07-.47.25-.79.46-.97-1.6-.18-3.28-.8-3.28-3.56 0-.79.28-1.43.74-1.94-.07-.18-.32-.92.07-1.91 0 0 .6-.2 1.98.74a6.85 6.85 0 0 1 3.6 0c1.37-.94 1.97-.74 1.97-.74.4 1 .15 1.73.07 1.91.46.5.74 1.15.74 1.94 0 2.77-1.68 3.38-3.29 3.56.26.22.49.66.49 1.33v1.97c0 .2.13.42.5.35A7.2 7.2 0 0 0 8 .8Z" />
    </svg>
  )
}

export function BookIcon({ className = '' }: { className?: string }) {
  return (
    <svg {...base} className={className}>
      <path d="M2.75 3.25h3.5A1.75 1.75 0 0 1 8 5v8a1.4 1.4 0 0 0-1.4-1.4H2.75z" />
      <path d="M13.25 3.25h-3.5A1.75 1.75 0 0 0 8 5v8a1.4 1.4 0 0 1 1.4-1.4h3.85z" />
    </svg>
  )
}

export function ArchiveIcon({ className = '' }: { className?: string }) {
  return (
    <svg {...base} className={className}>
      <rect x="2.25" y="3" width="11.5" height="2.75" rx="0.9" />
      <path d="M3.25 5.75v6a1.5 1.5 0 0 0 1.5 1.5h6.5a1.5 1.5 0 0 0 1.5-1.5v-6" />
      <path d="M6.25 8.25h3.5" />
    </svg>
  )
}

export function AwardIcon({ className = '' }: { className?: string }) {
  return (
    <svg {...base} className={className}>
      <circle cx="8" cy="6" r="3.25" />
      <path d="M5.75 8.75 5 13.5l3-1.5 3 1.5-.75-4.75" />
    </svg>
  )
}

export function CopyIcon({ className = '' }: { className?: string }) {
  return (
    <svg {...base} className={className}>
      <rect x="5.75" y="5.75" width="7.5" height="7.5" rx="1.4" />
      <path d="M10.25 5.75v-1.4a1.1 1.1 0 0 0-1.1-1.1h-5.4a1.1 1.1 0 0 0-1.1 1.1v5.4a1.1 1.1 0 0 0 1.1 1.1h1.4" />
    </svg>
  )
}

export function ExternalIcon({ className = '' }: { className?: string }) {
  return (
    <svg {...base} className={className}>
      <path d="M9 3.25h3.75V7" />
      <path d="M12.75 3.25 7.5 8.5" />
      <path d="M11 9.5v2.25a1.25 1.25 0 0 1-1.25 1.25h-6A1.25 1.25 0 0 1 2.5 11.75v-6A1.25 1.25 0 0 1 3.75 4.5H6" />
    </svg>
  )
}
