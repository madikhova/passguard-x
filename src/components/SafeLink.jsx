import { ExternalLink } from 'lucide-react'
import { safeUrl } from '../lib/safeUrl.js'

/**
 * Деректерден келген сыртқы сілтеме (B1-2 шарасы).
 * Хаттама ақ тізім бойынша тексеріледі; target="_blank" үшін
 * rel="noopener noreferrer" міндетті — әйтпесе ашылған бет window.opener алып,
 * біздің қойындыны ауыстыра алады (tabnabbing).
 */
export default function SafeLink({ href, children, className }) {
  const safe = safeUrl(href)
  if (!safe) {
    return (
      <span className="link-blocked" title="Сілтеме бұғатталды: тек http және https рұқсат етілген">
        {children} <span className="pill pill--danger">сілтеме бұғатталды</span>
      </span>
    )
  }
  return (
    <a href={safe} target="_blank" rel="noopener noreferrer" className={className ?? 'text-link'}>
      {children}
      <ExternalLink size={12} aria-hidden="true" />
      <span className="visually-hidden"> (жаңа қойындыда ашылады)</span>
    </a>
  )
}
