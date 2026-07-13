export function BrandMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="10" fill="#1B3A2F" />
      <path d="M32 10 L20 34 H27 L18 50 H46 L37 34 H44 Z" fill="#C4A35A" />
      <circle cx="32" cy="54" r="2.5" fill="#E8EEE9" />
    </svg>
  )
}
