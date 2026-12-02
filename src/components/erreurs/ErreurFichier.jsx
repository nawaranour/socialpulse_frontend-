import { Link } from 'react-router-dom'
import ColonneRequise from './ColonneRequise'
import ApercuModele from './ApercuModele'
import { colonnesRequises } from '../../data/erreurs'

export default function ErreurFichier() {
  return (
    <div className="relative bg-white rounded-3xl p-8 md:p-14 shadow-sm overflow-hidden">
      <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-gradient-to-br from-[#ffd9df] to-[#d2e4ff] opacity-30 blur-3xl pointer-events-none" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-[#ffdad6]/60 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[20px]">warning</span>
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-primary">
              Format &amp; conformité
            </span>
          </div>

          <div className="bg-surface-container-low rounded-2xl p-6 flex flex-col gap-4 max-w-xl">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
              Colonnes obligatoires attendues
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {colonnesRequises.map((c) => (
                <ColonneRequise key={c.cle} {...c} />
              ))}
            </div>
          </div>

          <div className="pt-4">
            <Link
              to="/nouvelle-analyse"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-xs font-medium text-white bg-gradient-to-r from-[#e1306c] via-[#f77737] to-[#fcaf45] shadow-[0_4px_16px_rgba(225,48,108,0.25)] hover:shadow-[0_6px_22px_rgba(225,48,108,0.35)] hover:-translate-y-0.5 transition-all duration-300"
            >
              <span className="material-symbols-outlined text-[20px]">cloud_upload</span>
              Réimporter un fichier
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col items-center">
          <ApercuModele />
        </div>
      </div>
    </div>
  )
}