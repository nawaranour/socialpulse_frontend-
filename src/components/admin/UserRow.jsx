import UserAvatar from './UserAvatar'
import RoleBadge from './RoleBadge'
import UserStatusBadge from './UserStatusBadge'

export default function UserRow({ user, onToggleStatut, onSupprimer }) {
  const actif = user.statut === 'actif'

  return (
    <tr className={`hover:bg-surface-container-low/40 transition-colors ${actif ? '' : 'opacity-80'}`}>
      <td className="py-4 pl-10 pr-4">
        <div className="flex items-center gap-4">
          <UserAvatar user={user} />
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-medium truncate">{user.nom}</span>
              {user.proprietaire && (
                <span className="material-symbols-outlined text-[14px] text-[#e1306c]" title="Propriétaire de l'espace">
                  verified
                </span>
              )}
            </div>
            <span className="text-xs text-on-surface-variant/70">{user.connexion}</span>
          </div>
        </div>
      </td>
      <td className="py-4 px-4 text-xs text-on-surface-variant">{user.email}</td>
      <td className="py-4 px-4"><RoleBadge role={user.role} /></td>
      <td className="py-4 px-4"><UserStatusBadge statut={user.statut} /></td>
      <td className="py-4 pl-4 pr-10 text-right">
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleStatut(user.id)}
            className={`px-3 py-1 text-xs rounded-full transition-colors ${
              actif
                ? 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
                : 'text-secondary font-medium hover:underline'
            }`}
          >
            {actif ? 'Suspendre' : 'Réactiver'}
          </button>
          <button
            type="button"
            onClick={() => onSupprimer(user.id)}
            className="px-3 py-1 text-xs text-error/80 hover:text-error hover:bg-red-50 rounded-full transition-colors"
          >
            Supprimer
          </button>
        </div>
      </td>
    </tr>
  )
}