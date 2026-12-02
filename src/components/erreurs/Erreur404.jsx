import { Link } from 'react-router-dom'

export default function Erreur404() {
  return (
    <div className="relative bg-white rounded-3xl p-8 md:p-16 shadow-sm overflow-hidden text-center flex flex-col items-center">
      <div className="absolute inset-0 bg-[radial-gradient(#f0edec_1px,transparent_1px)] [bg-size:20px_20px] opacity-40 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-gradient-to-tr from-[#d2e4ff]/50 to-[#ffd9df]/30 blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center gap-6">
        <div className="relative flex items-center justify-center mb-2">
          <div className="p-0.75 rounded-full bg-gradient-to-tr from-[#e1306c] via-[#f77737] to-[#fcaf45] shadow-lg">
            <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center border-4 border-white">
              <span className="material-symbols-outlined text-4xl text-on-surface-variant font-light">explore_off</span>
            </div>
          </div>
          <span className="absolute -bottom-2 text-[11px] font-semibold uppercase tracking-wider bg-on-surface text-white px-3 py-1 rounded-full">
            Erreur 404
          </span>
        </div>

        <div className="flex flex-col gap-3">
          <h2 className="font-display text-[56px] leading-16 font-extralight tracking-tight">Page introuvable</h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            Cette page n'existe pas ou a été déplacée. Aucune donnée n'a été perdue, vous pouvez reprendre vos
            analyses en toute sérénité.
          </p>
        </div>

        <div className="w-16 h-0.5 bg-surface-container-high rounded-full" />

        <Link
          to="/mes-analyses"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-xs font-medium bg-white shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
        >
          <span className="material-symbols-outlined text-[20px] text-primary">arrow_back</span>
          Retour vers Mes analyses
        </Link>

        <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-on-surface-variant">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8e6f74]">Suggestions :</span>
          <Link to="/mes-analyses" className="hover:text-primary transition-colors flex items-center gap-1">
            <span className="material-symbols-outlined text-[15px]">query_stats</span> Synthèses récentes
          </Link>
          <span className="text-[#dcd9d9]">•</span>
          <Link to="/nouvelle-analyse" className="hover:text-primary transition-colors flex items-center gap-1">
            <span className="material-symbols-outlined text-[15px]">add_circle</span> Nouveau rapport
          </Link>
        </div>
      </div>
    </div>
  )
}