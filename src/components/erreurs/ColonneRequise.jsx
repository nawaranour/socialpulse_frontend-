export default function ColonneRequise({ titre, description, icone, couleur }) {
  return (
    <div className="bg-white rounded-2xl p-4 flex items-start gap-3 shadow-sm">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${couleur}`}>
        <span className="material-symbols-outlined text-[18px]">{icone}</span>
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold">{titre}</p>
        <p className="text-xs text-on-surface-variant">{description}</p>
      </div>
    </div>
  )
}