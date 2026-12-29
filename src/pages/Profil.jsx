import { useEffect, useState } from 'react'
import ProfilIdentite from '../components/profil/ProfilIdentite'
import SecuriteCard from '../components/profil/SecuriteCard'
import PreferencesCard from '../components/profil/PreferencesCard'
import { useAuth } from '../auth/AuthContext'
import useTheme from '../hooks/useTheme'
import { errorMessage } from '../api/client'
import { date } from '../utils/format'

export default function Profil() {
  const { user, updateProfile } = useAuth()
  const [, setTheme] = useTheme()
  const [prefs, setPrefs] = useState(user.preferences)
  const [retour, setRetour] = useState(null) // { ok, texte }
  const [envoi, setEnvoi] = useState(false)

  // Préférences modifiées ailleurs (bouton thème de l'en-tête) : on se resynchronise
  const prefsServeur = `${user.preferences.language}|${user.preferences.theme}`
  useEffect(() => {
    setPrefs(user.preferences)
  }, [prefsServeur]) // eslint-disable-line react-hooks/exhaustive-deps

  const modifie = prefs.language !== user.preferences.language || prefs.theme !== user.preferences.theme

  const choisir = (cle) => (valeur) => {
    setPrefs({ ...prefs, [cle]: valeur })
    setRetour(null)
    if (cle === 'theme') setTheme(valeur) // aperçu immédiat
  }

  const reinitialiser = () => {
    setPrefs(user.preferences)
    setTheme(user.preferences.theme)
    setRetour(null)
  }

  async function enregistrer() {
    setEnvoi(true)
    try {
      await updateProfile({ preferences: prefs })
      setRetour({ ok: true, texte: 'Vos préférences ont été enregistrées.' })
    } catch (err) {
      setRetour({ ok: false, texte: errorMessage(err) })
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6 py-space-lg">
      <div className="flex items-center justify-between py-1 text-xs text-on-surface-variant flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="font-medium">Espace de travail</span>
          <span>/</span>
          <span className="font-semibold text-on-surface">Gestion du profil</span>
        </div>
        <span className="font-medium">Compte créé le {date(user.created_at)}</span>
      </div>

      <ProfilIdentite profil={user} onSauver={updateProfile} />
      <SecuriteCard />
      <PreferencesCard langue={prefs.language} onLangue={choisir('language')} theme={prefs.theme} onTheme={choisir('theme')} />

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <div className="text-xs font-medium text-on-surface-variant flex items-center gap-2">
          {retour ? (
            <>
              <span className={`material-symbols-outlined text-[18px] ${retour.ok ? 'text-primary' : 'text-error'}`}>
                {retour.ok ? 'check_circle' : 'error'}
              </span>
              <span className={`font-bold ${retour.ok ? 'text-on-surface' : 'text-error'}`}>{retour.texte}</span>
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[18px]">info</span>
              <span>Vos préférences sont enregistrées dans votre compte et retrouvées à chaque connexion.</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-4 w-full sm:w-auto">
          <button type="button" onClick={reinitialiser} disabled={!modifie}
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-surface-container-low text-on-surface text-sm font-semibold hover:bg-surface-container-high transition-colors disabled:opacity-50">
            Annuler
          </button>
          <button type="button" onClick={enregistrer} disabled={!modifie || envoi}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 rounded-full bg-gradient-to-r from-[#E1306C] via-[#F77737] to-[#FCAF45] text-sm font-semibold text-white shadow-sm hover:shadow-md transition-all active:scale-[0.98] disabled:opacity-50">
            <span className="material-symbols-outlined text-[18px]">check</span>
            {envoi ? 'Enregistrement…' : 'Enregistrer les préférences'}
          </button>
        </div>
      </div>
    </div>
  )
}
