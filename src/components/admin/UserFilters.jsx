import { ROLE_LABELS } from '../../utils/format'

export default function UserFilters({ filtre, onFiltre, role, onRole, compteurs }) {
  const pastilles = [
    { cle: 'tous', label: 'Tous', nb: compteurs.tous },
    { cle: 'active', label: 'Actifs', nb: compteurs.active },
    { cle: 'inactive', label: 'Suspendus', nb: compteurs.inactive },
    { cle: 'invited', label: 'Invités', nb: compteurs.invited },
  ]

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between px-10 py-4 gap-2">
      <div className="flex flex-wrap items-center gap-1">
        {pastilles.map((p) => (
          <button
            key={p.cle}
            type="button"
            onClick={() => onFiltre(p.cle)}
            className={`px-3.5 py-1 rounded-full text-xs font-medium transition ${
              filtre === p.cle
                ? 'bg-on-surface text-surface-container-lowest'
                : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {p.label} <span className="ml-1 opacity-70">{p.nb}</span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-4 text-xs font-medium text-on-surface-variant">
        <span className="flex items-center gap-1">
          <span className="material-symbols-outlined text-[16px]">tune</span>
          Rôles :
        </span>
        <select
          value={role}
          onChange={(e) => onRole(e.target.value)}
          className="bg-surface-container-low text-on-surface px-3 py-1 rounded-full text-xs focus:outline-none cursor-pointer"
        >
          <option value="all">Tous les rôles</option>
          {Object.entries(ROLE_LABELS).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
      </div>
    </div>
  )
}
