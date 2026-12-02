export default function UserStatusBadge({ statut }) {
  const actif = statut === 'actif'
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
        actif ? 'bg-[#d2e4ff]/40 text-secondary' : 'bg-[#f0edec] text-on-surface-variant/70'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${actif ? 'bg-[#10b981]' : 'bg-[#dcd9d9]'}`} />
      {actif ? 'Actif' : 'Inactif'}
    </span>
  )
}