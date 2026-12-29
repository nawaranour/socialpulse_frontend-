import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import ErreurFichier from '../components/erreurs/ErreurFichier'
import Erreur404 from '../components/erreurs/Erreur404'

export default function Erreurs() {
  // Détails d'un import refusé, transmis par la page Nouvelle analyse
  const { state } = useLocation()
  const erreur = state?.missing_columns ? state : null
  const [vue, setVue] = useState('file')

  const onglet = (actif) =>
    `flex items-center gap-1 px-5 py-2 rounded-full text-xs font-medium transition-all duration-300 ${
      actif ? 'bg-surface-container-lowest text-on-surface shadow-sm' : 'text-on-surface-variant hover:text-on-surface'
    }`

  return (
    <div className="w-full max-w-6xl mx-auto py-space-lg">
      <div className="flex items-center gap-1 bg-surface-container-low p-1.5 rounded-full w-fit shadow-sm mb-12">
        <button type="button" className={onglet(vue === 'file')} onClick={() => setVue('file')}>
          <span className={`material-symbols-outlined text-[16px] ${vue === 'file' ? 'text-primary' : ''}`}>upload_file</span>
          Format de fichier
        </button>
        <button type="button" className={onglet(vue === '404')} onClick={() => setVue('404')}>
          <span className={`material-symbols-outlined text-[16px] ${vue === '404' ? 'text-primary' : ''}`}>travel_explore</span>
          Page introuvable (404)
        </button>
      </div>

      {vue === 'file' ? <ErreurFichier erreur={erreur} /> : <Erreur404 />}
    </div>
  )
}
