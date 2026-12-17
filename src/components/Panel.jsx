/** Бірыңғай стильдегі панель: кішкене жазу (eyebrow), тақырып, оң жақта белгіше немесе әрекет. */
export default function Panel({ eyebrow, title, icon: Icon, action, className = '', children }) {
  return (
    <section className={`panel ${className}`.trim()}>
      {(eyebrow || title) && (
        <div className="panel-heading">
          <div>
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            {title && <h2>{title}</h2>}
          </div>
          {action ?? (Icon && <Icon className="muted-icon" size={18} aria-hidden="true" />)}
        </div>
      )}
      {children}
    </section>
  )
}
