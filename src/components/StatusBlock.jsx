import { CircleAlert, Inbox, LoaderCircle } from 'lucide-react'

/** loading / error / empty күйлерінің бірыңғай көрінісі. */
export function Loading({ children = 'Жүктелуде…' }) {
  return (
    <div className="loading-box" role="status" aria-live="polite">
      <LoaderCircle className="spin" size={17} aria-hidden="true" />
      <span>{children}</span>
    </div>
  )
}

export function ErrorBox({ title = 'Қате', children, onRetry, actions }) {
  return (
    <div className="result-box error-box" role="alert">
      <CircleAlert size={20} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        <span>{children}</span>
        {(onRetry || actions) && (
          <div className="row-actions">
            {onRetry && (
              <button type="button" className="secondary-button" onClick={onRetry}>
                Қайталау
              </button>
            )}
            {actions}
          </div>
        )}
      </div>
    </div>
  )
}

export function Empty({ title, children, icon: Icon = Inbox }) {
  return (
    <div className="empty-state">
      <div className="empty-icon" aria-hidden="true">
        <Icon size={18} />
      </div>
      <strong>{title}</strong>
      {children && <span>{children}</span>}
    </div>
  )
}
