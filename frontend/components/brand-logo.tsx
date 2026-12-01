import Link from 'next/link'

export function BrandLogo({ href = '/', className = '' }: { href?: string; className?: string }) {
  return (
    <Link className={`brand-lockup ${className}`} href={href} aria-label="Jengopro — Build with confidence">
      <img className="brand-mark-image" src="/icdbo-logo.png" alt="ICDBO Data Analytics" />
      <span className="brand-lockup-copy">
        <span className="brand-lockup-name">jengo<span className="brand-accent">pro</span></span>
        <small>BUILD WITH CONFIDENCE</small>
      </span>
    </Link>
  )
}
