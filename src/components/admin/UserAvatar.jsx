function initiales(nom) {
  return nom
    .split(' ')
    .map((m) => m[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export default function UserAvatar({ user }) {
  if (user.avatar === 'admin') {
    return (
      <div className="w-10 h-10 rounded-full bg-[#ffd9df] text-primary flex items-center justify-center shrink-0 shadow-sm">
        <span className="material-symbols-outlined text-[20px]">manage_accounts</span>
      </div>
    )
  }

  if (user.proprietaire) {
    return (
      <div className="p-0.5 rounded-full bg-gradient-to-tr from-[#e1306c] via-[#f77737] to-[#fcaf45] shrink-0 shadow-sm">
        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-xs font-semibold text-on-surface-variant">
          {initiales(user.nom)}
        </div>
      </div>
    )
  }

  const inactif = user.statut === 'inactif'
  return (
    <div
      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold shadow-sm ${
        inactif ? 'bg-surface-container text-on-surface-variant/70' : 'bg-surface-container-high text-on-surface-variant'
      }`}
    >
      {initiales(user.nom)}
    </div>
  )
}