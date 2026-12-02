import Logo from './Logo'

export default function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-16 bg-white/90 backdrop-blur flex items-center justify-between px-10 shadow-sm">
      <Logo />
      <div className="flex items-center gap-6">
        <div className="flex bg-surface-container-low rounded-full p-0.5 text-xs font-medium">
          <button className="px-3 py-1 rounded-full bg-white shadow-sm">FR</button>
          <button className="px-3 py-1 rounded-full text-on-surface-variant">EN</button>
        </div>
        <div className="p-0.5 rounded-full bg-gradient-to-tr from-[#e1306c] via-[#f77737] to-[#fcaf45]">
          <div className="w-8 h-8 rounded-full bg-primary border-2 border-white flex items-center justify-center">
            <span className="material-symbols-outlined text-white text-[18px]">person</span>
          </div>
        </div>
      </div>
    </header>
  )
}