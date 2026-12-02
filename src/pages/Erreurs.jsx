import { useState } from 'react'
import ErreurFichier from '../components/erreurs/ErreurFichier'
import Erreur404 from '../components/erreurs/Erreur404'

export default function Erreurs() {
  const [vue, setVue] = useState('file')

  const onglet = (actif) =>
    `flex items-center gap-1 px-5 py-2 rounded-full text-xs font-medium transition-all duration-300 ${
      actif ? 'bg-white text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
    }`

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-12">
        <div className="flex items-center gap-1 bg-surface-container-low p-1.5 rounded-full self-start shadow-sm">
          <button type="button" className={onglet(vue === 'file')} onClick={() => setVue('file')}>
            <span className={`material-symbols-outlined text-[16px] ${vue === 'file' ? 'text-primary' : ''}`}>
              upload_file
            </span>
            Erreur de fichier
          </button>
          <button type="button" className={onglet(vue === '404')} onClick={() => setVue('404')}>
            <span className={`material-symbols-outlined text-[16px] ${vue === '404' ? 'text-primary' : ''}`}>
              travel_explore
            </span>
            Page introuvable (404)
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#da2a67] animate-pulse" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
            Diagnostic système • Prêt
          </span>
        </div>
      </div>

      {vue === 'file' ? <ErreurFichier /> : <Erreur404 />}

      <div className="mt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-on-surface-variant px-4 gap-4">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-secondary text-[18px]">support_agent</span>
          Besoin d'assistance sur la structure de votre fichier ?
        </div>
        <a href="mailto:support@socialpulse.io" className="font-medium text-secondary hover:underline">
          Contacter l'équipe support
        </a>
      </div>
    </div>
  )
}