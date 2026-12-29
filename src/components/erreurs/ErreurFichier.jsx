import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ColonneRequise from './ColonneRequise'
import ApercuModele from './ApercuModele'
import { errorMessage, templatesApi } from '../../api/client'
import { ErrorState } from '../common/States'

const ICONES = { published_at: 'calendar_today', likes: 'favorite', comments: 'chat_bubble_outline' }

// erreur : informations renvoyées par le serveur lors d'un import refusé
// ({ fileName, missing_columns, found_columns }) ; absente si on ouvre la page directement.
export default function ErreurFichier({ erreur }) {
  const [colonnes, setColonnes] = useState(null)
  const [chargement, setChargement] = useState('')

  useEffect(() => {
    templatesApi.requiredColumns().then((r) => setColonnes(r.columns)).catch((err) => setChargement(errorMessage(err)))
  }, [])

  const manquantes = new Set((erreur?.missing_columns || []).map((c) => c.key))
  const requises = (colonnes || []).filter((c) => c.required)

  return (
    <div className="relative bg-surface-container-lowest rounded-3xl p-8 md:p-14 shadow-sm overflow-hidden">
      <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-gradient-to-br from-[#ffd9df] to-[#d2e4ff] opacity-30 blur-3xl pointer-events-none" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start relative z-10">
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-[#ffdad6]/60 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-[20px]">warning</span>
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-primary">Format &amp; conformité</span>
          </div>

          {erreur ? (
            <div>
              <h1 className="font-display text-3xl font-light text-on-surface">Le fichier n'a pas pu être analysé</h1>
              <p className="text-sm text-on-surface-variant mt-2">
                <strong className="text-on-surface">{erreur.fileName}</strong> ne contient pas toutes les colonnes
                obligatoires. Colonnes trouvées : {erreur.found_columns?.join(', ') || 'aucune'}.
              </p>
            </div>
          ) : (
            <h1 className="font-display text-3xl font-light text-on-surface">Format de fichier attendu</h1>
          )}

          {chargement && <ErrorState message={chargement} />}

          <div className="bg-surface-container-low rounded-2xl p-6 flex flex-col gap-4 max-w-xl">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
              Colonnes obligatoires
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {requises.map((c) => (
                <ColonneRequise
                  key={c.key}
                  titre={c.label}
                  description={`${c.description}. Noms acceptés : ${c.accepted_names.slice(0, 4).join(', ')}…`}
                  icone={manquantes.has(c.key) ? 'close' : ICONES[c.key] || 'check'}
                  couleur={manquantes.has(c.key) ? 'bg-error-container text-on-error-container' : 'bg-[#d2e4ff] text-[#00497e]'}
                  manquante={manquantes.has(c.key)}
                />
              ))}
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/nouvelle-analyse"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-xs font-medium text-white bg-gradient-to-r from-[#e1306c] via-[#f77737] to-[#fcaf45] shadow-[0_4px_16px_rgba(225,48,108,0.25)] hover:-translate-y-0.5 transition-all duration-300"
            >
              <span className="material-symbols-outlined text-[20px]">cloud_upload</span>
              Réimporter un fichier
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col items-center">
          <ApercuModele colonnes={colonnes || []} />
        </div>
      </div>
    </div>
  )
}
