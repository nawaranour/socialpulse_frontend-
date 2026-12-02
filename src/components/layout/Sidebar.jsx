import { NavLink } from 'react-router-dom'
import Logo from './Logo'

const liens = [
  { to: '/nouvelle-analyse', label: 'Nouvelle analyse', icone: 'add_circle' },
  { to: '/mes-analyses', label: 'Mes analyses', icone: 'query_stats' },
  { to: '/tableau-de-bord', label: 'Tableau de bord', icone: 'dashboard' },
  { to: '/prediction', label: 'Prédiction et recommandations', icone: 'auto_awesome' },
  { to: '/rapport', label: 'Rapport', icone: 'description' },
]

const styleLien = ({ isActive }) =>
  `relative flex items-center gap-3 px-4 py-2.5 rounded-2xl overflow-hidden transition ${
    isActive
      ? 'bg-[#fffae6]/40 text-primary font-medium shadow-sm'
      : 'text-on-surface-variant hover:bg-surface-container-low'
  }`

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-16 bottom-0 w-64 bg-white py-6 shadow-sm z-30 flex flex-col justify-between">
      {/* Haut : logo + navigation principale */}
      <div className="flex flex-col gap-6">
        <div className="px-6">
          <Logo />
        </div>

        <nav className="px-3 space-y-1">
          {liens.map((l) => (
            <NavLink key={l.to} to={l.to} className={styleLien}>
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#e1306c] to-[#f77737]" />
                  )}
                  <span className="material-symbols-outlined text-[20px]">{l.icone}</span>
                  {l.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bas : administration, profil, déconnexion */}
      <div className="px-3 flex flex-col gap-1 text-sm border-t border-surface-container-high pt-3 mx-1">
        <NavLink
          to="/administration"
          className={({ isActive }) =>
            `relative flex items-center justify-between px-4 py-2.5 rounded-2xl overflow-hidden transition ${
              isActive
                ? 'bg-gradient-to-r from-[#ffd9df] to-surface-container-low text-primary font-semibold shadow-sm'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            }`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && <span className="absolute left-1 w-1 h-5 rounded-full bg-primary" />}
              <span className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">shield</span>
                Administration
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary text-white">
                Admin
              </span>
            </>
          )}
        </NavLink>

        <NavLink to="/profil" className={styleLien}>
          <span className="material-symbols-outlined text-[18px]">person</span>
          Gestion du profil
        </NavLink>

        <NavLink
          to="/connexion"
          className="flex items-center gap-3 px-4 py-2.5 rounded-2xl text-error hover:bg-red-50"
        >
          <span className="material-symbols-outlined text-[18px]">logout</span>
          Déconnexion
        </NavLink>
      </div>
    </aside>
  )
}