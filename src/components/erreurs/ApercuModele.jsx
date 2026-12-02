import { exemplesLignes } from '../../data/erreurs'

export default function ApercuModele() {
  return (
    <div className="w-full bg-surface-container-low rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-error" />
          <span className="text-xs font-medium text-on-surface-variant">Aperçu du modèle CSV / Excel</span>
        </div>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#c35110] bg-[#ffdbcd] px-2.5 py-1 rounded-full">
          2 requis
        </span>
      </div>

      <div className="bg-white rounded-2xl overflow-hidden shadow-sm">
        <div className="grid grid-cols-12 bg-surface-container-high/60 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-primary">
          <div className="col-span-5 flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[15px]">check_circle</span>
            Date
          </div>
          <div className="col-span-7 flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[15px]">check_circle</span>
            Texte / Légende
          </div>
        </div>

        <div className="divide-y divide-surface-container-low">
          {exemplesLignes.map((l) => (
            <div key={l.date} className="grid grid-cols-12 px-4 py-3 text-xs items-center hover:bg-surface-container-low/40">
              <div className="col-span-5 font-mono text-on-surface-variant">{l.date}</div>
              <div className="col-span-7 truncate font-medium">{l.texte}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-on-surface-variant">
        <span className="material-symbols-outlined text-secondary text-[18px]">verified</span>
        Formats compatibles : .CSV, .XLSX ou export natif Meta
      </div>
    </div>
  )
}