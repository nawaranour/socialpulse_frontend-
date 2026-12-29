import { useState } from 'react'
import { errorMessage } from '../../api/client'
import { initials, ROLE_LABELS } from '../../utils/format'

const champ =
  'w-full mt-0.5 px-3 py-1.5 rounded-xl bg-surface-container-low text-on-surface text-sm font-bold focus:outline-none focus:bg-surface-container-lowest border border-transparent focus:border-outline-variant'

export default function ProfilIdentite({ profil, onSauver }) {
  const [edition, setEdition] = useState(false)
  const [brouillon, setBrouillon] = useState({ full_name: '', job_title: '' })
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)

  const ouvrir = () => {
    setBrouillon({ full_name: profil.full_name, job_title: profil.job_title || '' })
    setErreur('')
    setEdition(true)
  }
  const maj = (e) => setBrouillon({ ...brouillon, [e.target.name]: e.target.value })
  const sauver = async () => {
    if (brouillon.full_name.trim().length < 2) return setErreur('Le nom doit contenir au moins 2 caractères.')
    setEnvoi(true)
    try {
      await onSauver({ full_name: brouillon.full_name.trim(), job_title: brouillon.job_title.trim() || null })
      setEdition(false)
    } catch (err) {
      setErreur(errorMessage(err))
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant block">Identité</span>
          <h2 className="text-base font-semibold mt-0.5 text-on-surface">Informations personnelles</h2>
        </div>
        {edition ? (
          <div className="flex gap-2">
            <button type="button" onClick={() => setEdition(false)}
              className="px-4 py-2 rounded-full bg-surface-container-low text-on-surface text-sm font-semibold hover:bg-surface-container-high transition-colors">
              Annuler
            </button>
            <button type="button" onClick={sauver} disabled={envoi}
              className="px-4 py-2 rounded-full bg-on-surface text-surface-container-lowest text-sm font-semibold hover:opacity-90 transition disabled:opacity-60">
              {envoi ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </div>
        ) : (
          <button type="button" onClick={ouvrir}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-low text-on-surface text-sm font-semibold hover:bg-surface-container-high transition-colors">
            <span className="material-symbols-outlined text-[18px]">edit</span>
            Modifier
          </button>
        )}
      </div>

      <div className="flex flex-col md:flex-row items-start md:items-center gap-6 pt-2">
        <div className="w-24 h-24 rounded-full p-[3px] bg-gradient-to-tr from-[#E1306C] via-[#F77737] to-[#FCAF45] shadow-sm shrink-0">
          <div className="w-full h-full bg-surface-container-lowest rounded-full flex items-center justify-center text-2xl font-light text-on-surface-variant">
            {initials(profil.full_name)}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
          <div className="flex flex-col">
            <span className="text-xs font-medium text-on-surface-variant">Nom complet</span>
            {edition ? (
              <input name="full_name" value={brouillon.full_name} onChange={maj} maxLength={100} className={champ} />
            ) : (
              <span className="text-sm font-bold mt-0.5 text-on-surface">{profil.full_name}</span>
            )}
          </div>

          <div className="flex flex-col">
            <span className="text-xs font-medium text-on-surface-variant">Adresse e-mail</span>
            <span className="text-sm font-bold mt-0.5 break-all text-on-surface">{profil.email}</span>
            <span className="text-xs text-on-surface-variant mt-1">Identifiant de connexion (non modifiable)</span>
          </div>

          <div className="flex flex-col">
            <span className="text-xs font-medium text-on-surface-variant">Poste</span>
            {edition ? (
              <input name="job_title" value={brouillon.job_title} onChange={maj} maxLength={100} placeholder="ex. Responsable social media" className={champ} />
            ) : (
              <span className="text-sm font-bold mt-0.5 text-on-surface">{profil.job_title || '—'}</span>
            )}
            <span className="text-xs text-primary font-medium mt-1 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-primary" />
              {ROLE_LABELS[profil.role]}
            </span>
          </div>
        </div>
      </div>
      {erreur && <p role="alert" className="mt-3 text-xs text-error">{erreur}</p>}
    </div>
  )
}
