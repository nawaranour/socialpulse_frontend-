export default function ColonneRequise({ titre, description, icone, couleur, manquante }) {
  return (
    <div className={`bg-surface-container-lowest rounded-2xl p-4 flex items-start gap-3 shadow-sm ${manquante ? 'ring-1 ring-error/40' : ''}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${couleur}`}>
        <span className="material-symbols-outlined text-[18px]">{icone}</span>
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-on-surface">
          {titre}
          {manquante && <span className="ml-1.5 text-error">— manquante</span>}
        </p>
        <p className="text-xs text-on-surface-variant">{description}</p>
      </div>
    </div>
  )
}
