export default function StatusBadge({ statut, progression }) {
  const terminee = statut === 'terminee'
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium ${terminee ? 'bg-[#e3fcef] text-[#006644]' : 'bg-[#fffae6] text-[#974f0c]'}`}>
      {terminee ? 'Terminée' : `En cours (${progression}%)`}
    </span>
  )
}