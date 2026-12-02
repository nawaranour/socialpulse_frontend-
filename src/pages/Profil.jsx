import { useState } from 'react'
import { profilInitial } from '../data/profil'
import ProfilIdentite from '../components/profil/ProfilIdentite'
import SecuriteCard from '../components/profil/SecuriteCard'
import PreferencesCard from '../components/profil/PreferencesCard'

export default function Profil() {
  const [profil, setProfil] = useState(profilInitial)
  const [langue, setLangue] = useState('fr')
  const [theme, setTheme] = useState('light')
  const [enregistre, setEnregistre] = useState(false)

  const choisirLangue = (code) => {
    setLangue(code)
    setEnregistre(false)
  }
  const choisirTheme = (cle) => {
    setTheme(cle)
    setEnregistre(false)
  }
  const reinitialiser = () => {
    setLangue('fr')
    setTheme('light')
    setEnregistre(false)
  }

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6">
      {/* Fil d'Ariane + synchronisation */}
      <div className="flex items-center justify-between py-1 text-xs text-on-surface-variant flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="font-medium">Espace de travail</span>
          <span className="text-[#8e6f74]">/</span>
          <span className="font-semibold text-on-surface">Gestion du profil</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span className="font-medium">Dernière synchronisation : {profil.synchro}</span>
        </div>
      </div>

      <ProfilIdentite profil={profil} onSauver={setProfil} />
      <SecuriteCard />
      <PreferencesCard langue={langue} onLangue={choisirLangue} theme={theme} onTheme={choisirTheme} />

      {/* Barre d'actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <div className="text-xs font-medium text-[#8e6f74] flex items-center gap-2">
          {enregistre ? (
            <>
              <span className="material-symbols-outlined text-[18px] text-primary">check_circle</span>
              <span className="font-bold text-on-surface">Vos préférences ont été enregistrées avec succès !</span>
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[18px]">info</span>
              <span>Les modifications s'appliqueront instantanément sur votre session active.</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-4 w-full sm:w-auto">
          <button
            type="button"
            onClick={reinitialiser}
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-surface-container-low text-sm font-semibold hover:bg-surface-container-high transition-colors"
          >
            Réinitialiser
          </button>
          <button
            type="button"
            onClick={() => setEnregistre(true)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 rounded-full bg-gradient-to-r from-[#E1306C] via-[#F77737] to-[#FCAF45] text-sm font-semibold text-white shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[18px]">check</span>
            Enregistrer les préférences
          </button>
        </div>
      </div>
    </div>
  )
}