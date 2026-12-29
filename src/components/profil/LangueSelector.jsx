// L'interface est aujourd'hui entièrement en français : l'anglais est affiché comme
// « bientôt disponible » plutôt que de proposer un choix qui ne changerait rien.
const LANGUES = [
  { code: 'fr', sigle: 'FR', label: 'Français (FR)', detail: 'Interface et rapports', disponible: true },
  { code: 'en', sigle: 'EN', label: 'English (EN)', detail: 'Bientôt disponible', disponible: false },
]

export default function LangueSelector({ valeur, onChange }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Langue de l'interface</span>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {LANGUES.map((l) => {
          const actif = valeur === l.code
          return (
            <button
              key={l.code}
              type="button"
              disabled={!l.disponible}
              aria-pressed={actif}
              onClick={() => onChange(l.code)}
              className="flex items-center justify-between p-4 rounded-2xl bg-surface-container-lowest border border-surface-container shadow-sm hover:bg-surface-container-low transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                  actif ? 'bg-[#ffd9df]/40 text-primary' : 'bg-surface-container-high text-on-surface-variant'}`}>
                  {l.sigle}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-on-surface">{l.label}</span>
                  <span className="text-xs text-on-surface-variant">{l.detail}</span>
                </div>
              </div>
              <div className="flex items-center justify-center w-6 h-6 rounded-full bg-surface-container-low shadow-inner">
                {actif && <div className="w-3.5 h-3.5 rounded-full bg-gradient-to-tr from-[#E1306C] via-[#F77737] to-[#FCAF45]" />}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
