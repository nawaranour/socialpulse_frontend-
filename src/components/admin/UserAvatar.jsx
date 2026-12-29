import { initials } from '../../utils/format'

export default function UserAvatar({ user }) {
  if (user.role === 'admin') {
    return (
      <div className="w-10 h-10 rounded-full bg-[#ffd9df] text-primary flex items-center justify-center shrink-0 shadow-sm">
        <span className="material-symbols-outlined text-[20px]">manage_accounts</span>
      </div>
    )
  }
  const inactif = user.status !== 'active'
  return (
    <div
      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-xs font-semibold shadow-sm ${
        inactif ? 'bg-surface-container text-on-surface-variant/70' : 'bg-surface-container-high text-on-surface-variant'
      }`}
    >
      {initials(user.full_name)}
    </div>
  )
}
