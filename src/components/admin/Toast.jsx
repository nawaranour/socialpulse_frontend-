export default function Toast({ toast }) {
  return (
    <div
      className={`fixed bottom-8 right-8 z-50 bg-on-surface text-white px-4 py-2.5 rounded-full text-xs font-medium shadow-xl flex items-center gap-2 transition-all pointer-events-none ${
        toast ? 'translate-y-0 opacity-100' : 'translate-y-16 opacity-0'
      }`}
    >
      <span className={`material-symbols-outlined text-[18px] ${toast?.avertissement ? 'text-[#f77737]' : 'text-[#10b981]'}`}>
        {toast?.avertissement ? 'info' : 'check_circle'}
      </span>
      <span>{toast?.message}</span>
    </div>
  )
}