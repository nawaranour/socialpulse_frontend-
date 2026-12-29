import UserAvatar from './UserAvatar'
import UserStatusBadge from './UserStatusBadge'
import { relative, ROLE_LABELS } from '../../utils/format'

export default function UserRow({ user, estMoi, busy, onToggleStatut, onRole, onSupprimer }) {
  const actif = user.status === 'active'
  const connexion =
    user.status === 'invited' ? 'Invitation en attente'
      : user.last_login_at ? `Connecté(e) ${relative(user.last_login_at)}` : 'Jamais connecté(e)'

  return (
    <tr className={`hover:bg-surface-container-low/40 transition-colors ${user.status === 'inactive' ? 'opacity-80' : ''}`}>
      <td className="py-4 pl-10 pr-4">
        <div className="flex items-center gap-4">
          <UserAvatar user={user} />
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-medium truncate text-on-surface">
              {user.full_name}
              {estMoi && <span className="ml-1.5 text-[11px] text-primary">(vous)</span>}
            </span>
            <span className="text-xs text-on-surface-variant/70">{connexion}</span>
          </div>
        </div>
      </td>
      <td className="py-4 px-4 text-xs text-on-surface-variant">{user.email}</td>
      <td className="py-4 px-4">
        <select
          value={user.role}
          disabled={estMoi || busy}
          onChange={(e) => onRole(user, e.target.value)}
          aria-label={`Rôle de ${user.full_name}`}
          className="bg-surface-container-low text-on-surface px-2.5 py-1 rounded-full text-xs focus:outline-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-70"
        >
          {Object.entries(ROLE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </td>
      <td className="py-4 px-4"><UserStatusBadge statut={user.status} /></td>
      <td className="py-4 pl-4 pr-10 text-right">
        {!estMoi && (
          <div className="inline-flex items-center gap-1">
            {user.status !== 'invited' && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onToggleStatut(user)}
                className={`px-3 py-1 text-xs rounded-full transition-colors disabled:opacity-50 ${
                  actif
                    ? 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
                    : 'text-secondary font-medium hover:underline'
                }`}
              >
                {actif ? 'Suspendre' : 'Réactiver'}
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={() => onSupprimer(user)}
              className="px-3 py-1 text-xs text-error/80 hover:text-error hover:bg-error-container/30 rounded-full transition-colors disabled:opacity-50"
            >
              Supprimer
            </button>
          </div>
        )}
      </td>
    </tr>
  )
}
