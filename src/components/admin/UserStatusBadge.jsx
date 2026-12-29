import { STATUS_LABELS } from '../../utils/format'

const STYLES = {
  active: ['bg-[#d2e4ff]/40 text-secondary', 'bg-[#10b981]'],
  inactive: ['bg-surface-container text-on-surface-variant/70', 'bg-[#dcd9d9]'],
  invited: ['bg-[#fffae6] text-[#974f0c]', 'bg-[#f77737]'],
}

export default function UserStatusBadge({ statut }) {
  const [style, dot] = STYLES[statut] || STYLES.inactive
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${style}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {STATUS_LABELS[statut] || statut}
    </span>
  )
}
