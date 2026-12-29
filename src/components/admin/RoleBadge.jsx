export default function RoleBadge({ role }) {
  if (role === 'Administrateur') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-[#ffd9df]/50 text-[#90003d]">
        <span className="w-1 h-1 rounded-full bg-primary" />
        Administrateur
      </span>
    )
  }

  return <span className="inline-flex text-xs font-medium px-2.5 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant/80">{role}</span>
}