export default function Pagination({ page, totalPages, onPage, children }) {
  const bouton = 'p-1 rounded-full text-on-surface-variant disabled:opacity-40 disabled:cursor-not-allowed hover:bg-surface-container-low'
  return (
    <div className="px-10 py-4 flex items-center justify-between text-xs text-on-surface-variant">
      <span>{children}</span>
      <div className="flex items-center gap-2">
        <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Page précédente" className={bouton}>
          <span className="material-symbols-outlined text-[18px]">chevron_left</span>
        </button>
        <span className="text-on-surface font-medium px-2">Page {page} / {totalPages}</span>
        <button type="button" disabled={page >= totalPages} onClick={() => onPage(page + 1)} aria-label="Page suivante" className={bouton}>
          <span className="material-symbols-outlined text-[18px]">chevron_right</span>
        </button>
      </div>
    </div>
  )
}
