import LangueSelector from './LangueSelector'
import ThemeSelector from './ThemeSelector'

export default function PreferencesCard({ langue, onLangue, theme, onTheme }) {
  return (
    <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="mb-4">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant block">
          Paramètres d'affichage
        </span>
        <h2 className="text-base font-semibold mt-0.5 text-on-surface">Préférences</h2>
        <p className="text-sm text-on-surface-variant mt-1">
          Personnalisez la langue d'affichage et l'ambiance visuelle selon vos habitudes de travail.
        </p>
      </div>

      <div className="flex flex-col gap-6">
        <LangueSelector valeur={langue} onChange={onLangue} />
        <ThemeSelector valeur={theme} onChange={onTheme} />
      </div>
    </div>
  )
}