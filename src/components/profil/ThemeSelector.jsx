const THEMES = [
  { cle: 'light', label: 'Thème clair', detail: 'Optimisé pour la journée', icone: 'light_mode' },
  { cle: 'dark', label: 'Thème sombre', detail: 'Environnement tamisé', icone: 'dark_mode' },
]

export default function ThemeSelector({ valeur, onChange }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Thème de l'interface</span>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {THEMES.map((t) => {
          const actif = valeur === t.cle
          return (
            <button
              key={t.cle}
              type="button"
              aria-pressed={actif}
              onClick={() => onChange(t.cle)}
              className={`flex items-center justify-between p-4 rounded-2xl bg-surface-container-lowest border border-surface-container text-left transition-all ${
                actif ? 'shadow-md' : 'shadow-sm hover:bg-surface-container-low'}`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  actif ? 'bg-[#ffd9df] text-primary' : 'bg-surface-container-high text-on-surface-variant'}`}>
                  <span className="material-symbols-outlined text-[20px]">{t.icone}</span>
                </div>
                <div className="flex flex-col">
                  <span className={`text-sm text-on-surface ${actif ? 'font-bold' : 'font-semibold'}`}>{t.label}</span>
                  <span className="text-xs text-on-surface-variant">{t.detail}</span>
                </div>
              </div>
              {actif && <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#ffd9df] text-primary">Sélectionné</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
