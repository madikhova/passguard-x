export default function SectionTitle({ eyebrow, title, description }) {
  return (
    <div className="section-title">
      <div className="eyebrow">{eyebrow}</div>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
  )
}
