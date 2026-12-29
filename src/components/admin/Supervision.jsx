import { useCallback, useEffect, useRef, useState } from 'react'
import Pagination from './Pagination'
import StatusBadge from '../analyses/StatusBadge'
import { ErrorState, Loader } from '../common/States'
import { adminApi, errorMessage } from '../../api/client'
import { DASH, date, num, time } from '../../utils/format'

const PAGE_SIZE = 20
const RAFRAICHIR_MS = 5000

const CARTES = [
  { cle: 'users', label: 'Utilisateurs', icone: 'group', couleur: 'text-primary' },
  { cle: 'analyses', label: 'Analyses', icone: 'query_stats', couleur: 'text-secondary' },
  { cle: 'completed', label: 'Terminées', icone: 'check_circle', couleur: 'text-[#00875a]' },
  { cle: 'running', label: 'En cours', icone: 'hourglass_top', couleur: 'text-tertiary' },
  { cle: 'failed', label: 'En échec', icone: 'error', couleur: 'text-error' },
]

const FILTRES = [
  { cle: '', label: 'Toutes', stat: 'analyses' },
  { cle: 'completed', label: 'Terminées', stat: 'completed' },
  { cle: 'running', label: 'En cours', stat: 'running' },
  { cle: 'failed', label: 'Échecs', stat: 'failed' },
]

// Lecture seule : ni lien vers une analyse, ni suppression
export default function Supervision() {
  const [stats, setStats] = useState(null)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [filtre, setFiltre] = useState('')
  const [page, setPage] = useState(1)
  const derniere = useRef(0) // seule la dernière demande compte (changement rapide de filtre)

  const load = useCallback(async () => {
    const demande = ++derniere.current
    try {
      const [s, d] = await Promise.all([
        adminApi.stats(),
        adminApi.analyses({ page, page_size: PAGE_SIZE, ...(filtre ? { status: filtre } : {}) }),
      ])
      if (demande !== derniere.current) return
      setStats(s)
      setData(d)
      setError('')
      const dernierePage = Math.max(1, Math.ceil(d.total / PAGE_SIZE))
      if (page > dernierePage) setPage(dernierePage) // des analyses ont été supprimées entre-temps
    } catch (err) {
      if (demande === derniere.current) setError(errorMessage(err))
    }
  }, [page, filtre])

  useEffect(() => {
    load()
    return () => { derniere.current++ } // réponse arrivée après un changement : ignorée
  }, [load])

  // Mise à jour automatique tant qu'une analyse est en cours
  useEffect(() => {
    if (!stats?.running) return
    const t = setTimeout(load, RAFRAICHIR_MS)
    return () => clearTimeout(t)
  }, [stats, load])

  return (
    <>
      {error && <ErrorState message={error} onRetry={load} />}

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        {CARTES.map((c) => (
          <div key={c.cle} className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">{c.label}</span>
              <div className={`w-8 h-8 shrink-0 rounded-full bg-surface-container-low flex items-center justify-center ${c.couleur}`}>
                <span className="material-symbols-outlined text-[18px]">{c.icone}</span>
              </div>
            </div>
            <span data-stat={c.cle} className="font-display text-4xl font-extralight text-on-surface">{num(stats?.[c.cle])}</span>
          </div>
        ))}
      </div>

      <div className="w-full bg-surface-container-lowest rounded-3xl shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center gap-1 px-10 py-4">
          {FILTRES.map((f) => (
            <button
              key={f.cle}
              type="button"
              aria-pressed={filtre === f.cle}
              onClick={() => { setFiltre(f.cle); setPage(1) }}
              className={`px-3.5 py-1 rounded-full text-xs font-medium transition ${
                filtre === f.cle
                  ? 'bg-on-surface text-surface-container-lowest'
                  : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {f.label} <span className="ml-1 opacity-70">{num(stats?.[f.stat])}</span>
            </button>
          ))}
        </div>

        {!data ? (!error && <Loader label="Chargement des analyses…" />) : (
          <>
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low/50 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                    <th className="py-4 pl-10 pr-4">Fichier</th>
                    <th className="py-4 px-4">Utilisateur</th>
                    <th className="py-4 px-4">Date</th>
                    <th className="py-4 pl-4 pr-10">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((a) => (
                    <tr key={a.id} className="hover:bg-surface-container-low/40 transition-colors">
                      <td className="py-4 pl-10 pr-4 max-w-md">
                        <div className="text-sm font-medium text-on-surface break-words">{a.file_name}</div>
                        {a.error_message && <div className="text-xs text-error">{a.error_message}</div>}
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-sm text-on-surface">{a.user?.full_name ?? DASH}</div>
                        <div className="text-xs text-on-surface-variant">{a.user?.email}</div>
                      </td>
                      <td className="py-4 px-4 text-sm text-on-surface whitespace-nowrap">
                        {date(a.created_at)}
                        <div className="text-xs text-on-surface-variant">{time(a.created_at)}</div>
                      </td>
                      <td className="py-4 pl-4 pr-10 whitespace-nowrap"><StatusBadge statut={a.status} progression={a.progress} /></td>
                    </tr>
                  ))}
                  {data.items.length === 0 && (
                    <tr>
                      <td colSpan="4" className="py-12 text-center text-sm text-on-surface-variant">
                        {filtre ? 'Aucune analyse dans cette catégorie.' : 'Aucune analyse pour le moment.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <Pagination page={page} totalPages={Math.max(1, Math.ceil(data.total / PAGE_SIZE))} onPage={setPage}>
              Affichage de <span className="font-medium text-on-surface">{data.items.length}</span> analyse(s) sur {num(data.total)}
            </Pagination>
          </>
        )}
      </div>
    </>
  )
}
