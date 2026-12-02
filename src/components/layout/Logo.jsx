export default function Logo() {
  return (
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#e1306c] via-[#f77737] to-[#fcaf45] flex items-center justify-center">
        <span className="material-symbols-outlined text-white text-[18px]">insights</span>
      </div>
      <span className="font-display text-[22px] font-light tracking-tight">
        Social
        <span className="font-medium bg-gradient-to-r from-[#e1306c] to-[#f77737] bg-clip-text text-transparent">Pulse</span>
      </span>
    </div>
  )
}