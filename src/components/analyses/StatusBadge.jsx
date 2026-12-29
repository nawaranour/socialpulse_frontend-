const STYLES = {
  completed: ['bg-[#e3fcef] text-[#006644]', 'Terminée'],
  running: ['bg-[#fffae6] text-[#974f0c]', 'En cours'],
  pending: ['bg-[#fffae6] text-[#974f0c]', 'En attente'],
  failed: ['bg-error-container/50 text-on-error-container', 'Échec'],
}

export default function StatusBadge({ statut, progression }) {
  const [style, label] = STYLES[statut] || STYLES.pending
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium ${style}`}>
      {label}
      {statut === 'running' && ` (${progression ?? 0} %)`}
    </span>
  )
}
