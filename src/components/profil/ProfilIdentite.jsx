import { useState } from 'react'

function initiales(nom) {
  return nom
    .split(' ')
    .map((m) => m[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

const champ =
  'w-full mt-0.5 px-3 py-1.5 rounded-xl bg-surface-container-low text-sm font-bold focus:outline-none focus:bg-white border border-transparent focus:border-[#e2bec3]'

export default function ProfilIdentite({ profil, onSauver }) {
  const [edition, setEdition] = useState(false)
  const [brouillon, setBrouillon] = useState(profil)

  const ouvrir = () => {
    setBrouillon(profil)
    setEdition(true)
  }
  const maj = (e) => setBrouillon({ ...brouillon, [e.target.name]: e.target.value })
  const sauver = () => {
    onSauver(brouillon)
    setEdition(false)
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8e6f74] block">Identité</span>
          <h2 className="text-base font-semibold mt-0.5">Informations personnelles</h2>
        </div>

        {edition ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEdition(false)}
              className="px-4 py-2 rounded-full bg-surface-container-low text-sm font-semibold hover:bg-surface-container-high transition-colors"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={sauver}
              className="px-4 py-2 rounded-full bg-on-surface text-white text-sm font-semibold hover:opacity-90 transition"
            >
              Enregistrer
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={ouvrir}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-low text-sm font-semibold hover:bg-surface-container-high transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">edit</span>
            Modifier
          </button>
        )}
      </div>

      <div className="flex flex-col md:flex-row items-start md:items-center gap-6 pt-2">
        <div className="relative shrink-0">
          <div className="w-24 h-24 rounded-full p-0.75 bg-gradient-to-tr from-[#E1306C] via-[#F77737] to-[#FCAF45] shadow-sm">
            <div className="w-full h-full bg-white rounded-full flex items-center justify-center text-2xl font-light text-on-surface-variant">
              {initiales(profil.nom)}
            </div>
          </div>
          <span className="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-[#121212] text-white flex items-center justify-center shadow-md">
            <span className="material-symbols-outlined text-[13px]">verified</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
          <div className="flex flex-col">
            <span className="text-xs font-medium text-on-surface-variant">Nom complet</span>
            {edition ? (
              <input name="nom" value={brouillon.nom} onChange={maj} className={champ} />
            ) : (
              <span className="text-sm font-bold mt-0.5">{profil.nom}</span>
            )}
            <span className="text-xs text-[#404040] mt-1">{profil.identifiant}</span>
          </div>

          <div className="flex flex-col">
            <span className="text-xs font-medium text-on-surface-variant">Adresse email</span>
            {edition ? (
              <input name="email" type="email" value={brouillon.email} onChange={maj} className={champ} />
            ) : (
              <span className="text-sm font-bold mt-0.5 break-all">{profil.email}</span>
            )}
            <span className="text-xs text-primary font-medium mt-1">{profil.sso}</span>
          </div>

          <div className="flex flex-col">
            <span className="text-xs font-medium text-on-surface-variant">Rôle actuel</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-[#da2a67]" />
              <span className="text-sm font-bold">{profil.role}</span>
            </div>
            <span className="text-xs text-[#404040] mt-1">{profil.acces}</span>
          </div>
        </div>
      </div>
    </div>
  )
}