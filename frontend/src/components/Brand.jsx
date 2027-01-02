export function BrandMark() {
  return <img className="brand-mark" src="/images/amu-academic-scheduler-logo.png" alt="AMU Academic Scheduler" />
}

export default function Brand({ href, className = '' }) {
  return (
    <a className={`brand ${className}`} href={href}>
      <BrandMark />
    </a>
  )
}
