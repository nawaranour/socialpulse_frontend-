export default function MetricCard({ label, valeur, icone, couleur, delta, sousTexte, sousClasse, note, progression, barre }) {
  return (
    <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">{label}</span>
        <div className={`w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center ${couleur}`}>
          <span className="material-symbols-outlined text-[18px]">{icone}</span>
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="font-display text-5xl font-extralight">{valeur}</span>
        {delta && (
          <span className="flex items-center text-xs font-medium text-[#00875a]">
            <span className="material-symbols-outlined text-[14px]">arrow_upward</span>
            {delta}
          </span>
        )}
        {sousTexte && <span className={`text-xs ${sousClasse}`}>{sousTexte}</span>}
      </div>
      {note && <span className="text-xs text-on-surface-variant truncate" title={note}>{note}</span>}
      <div className="h-1 w-full bg-surface-container-low rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${barre}`} style={{ width: `${progression}%` }} />
      </div>
    </div>
  )
}