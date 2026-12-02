import { themes } from '../../data/profil'

export default function ThemeSelector({ valeur, onChange }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
        Thème de l'interface
      </span>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {themes.map((t) => {
          const actif = valeur === t.cle
          return (
            <button
              key={t.cle}
              type="button"
              onClick={() => onChange(t.cle)}
              className={`flex items-center justify-between p-4 rounded-2xl bg-white border border-[#EFEFEF] text-left transition-all ${
                actif ? 'shadow-md' : 'shadow-sm hover:bg-surface-container-low'
              }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    actif ? 'bg-[#ffd9df] text-primary' : 'bg-surface-container-high text-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">{t.icone}</span>
                </div>
                <div className="flex flex-col">
                  <span className={`text-sm ${actif ? 'font-bold' : 'font-semibold'}`}>{t.label}</span>
                  <span className="text-xs text-[#404040]">{t.detail}</span>
                </div>
              </div>
              {actif && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#ffd9df] text-primary">
                  Sélectionné
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}