import { Lock, TriangleAlert } from 'lucide-react'

export default function Notice({ title, children, icon, tone = 'info' }) {
  const Icon = icon ?? (tone === 'warn' ? TriangleAlert : Lock)
  return (
    <div className={`notice notice--${tone}`} role={tone === 'warn' ? 'status' : undefined}>
      <Icon size={17} aria-hidden="true" />
      <div>
        {title && <strong>{title}</strong>}
        <span>{children}</span>
      </div>
    </div>
  )
}
