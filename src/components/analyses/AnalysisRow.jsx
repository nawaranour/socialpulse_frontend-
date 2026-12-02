import StatusBadge from './StatusBadge'

export default function AnalysisRow({ analyse }) {
  return (
    <div className="mx-6 border-b border-surface-container-high last:border-0">
      <div className="grid grid-cols-12 py-6 items-center">
        <div className="col-span-5 flex items-center gap-4 min-w-0">
          <div className={`w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center shrink-0 ${analyse.couleur}`}>
            <span className="material-symbols-outlined text-[20px]">{analyse.icone}</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-display text-base font-medium truncate">{analyse.fichier}</span>
            <span className="text-xs text-on-surface-variant truncate">{analyse.detail}</span>
          </div>
        </div>
        <div className="col-span-3 flex flex-col text-sm font-light">
          {analyse.date}
          <span className="text-xs text-on-surface-variant">{analyse.heure}</span>
        </div>
        <div className="col-span-2">
          <StatusBadge statut={analyse.statut} progression={analyse.progression} />
        </div>
        <div className="col-span-2 flex justify-end">
          <button className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-surface-container-low text-sm shadow-sm hover:bg-on-surface hover:text-white transition">
            Ouvrir
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  )
}