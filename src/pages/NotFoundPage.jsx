import { SearchX } from 'lucide-react'
import { Link } from 'react-router-dom'
import Panel from '../components/Panel.jsx'
import { Empty } from '../components/StatusBlock.jsx'

export default function NotFoundPage() {
  return (
    <Panel>
      <Empty title="Бөлім табылмады" icon={SearchX}>
        Мұндай бет жоқ. <Link to="/">Құпиясөзді тексеру</Link> бетіне оралыңыз.
      </Empty>
    </Panel>
  )
}
