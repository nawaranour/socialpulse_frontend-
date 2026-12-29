import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import MetricCard from '../components/analyses/MetricCard'
import AnalysisRow from '../components/analyses/AnalysisRow'
import { analysesApi, errorMessage } from '../api/client'
import { EmptyState, ErrorState, Loader } from '../components/common/States'
import { GRADIENT } from '../constants'
import { num, pct, signedPct } from '../utils/format'

const FILTRES = [
  { cle: '', label: 'Toutes' },
  { cle: 'completed', label: 'Terminées' },
  { cle: 'running', label: 'En cours' },
  { cle: 'failed', label: 'Échecs' },
]

function buildMetrics(stats) {
  const model = stats.latest_model
  return [
    {
      label: "Taux d'engagement moyen",
      valeur: pct(stats.avg_engagement_rate, 2),
      icone: 'trending_up',
      couleur: 'text-primary',
      sousTexte: 'sur vos analyses terminées',
      sousClasse: 'text-on-surface-variant',
      progression: stats.avg_engagement_rate != null ? Math.min(100, stats.avg_engagement_rate) : 0,
      barre: 'bg-gradient-to-r from-[#e1306c] to-[#f77737]',
    },
    {
      label: 'Publications analysées',
      valeur: num(stats.posts_analyzed),
      icone: 'movie',
      couleur: 'text-secondary',
      sousTexte: `${num(stats.completed)} analyse(s) terminée(s)`,
      sousClasse: 'text-on-surface-variant',
      progression: stats.analyses ? (100 * stats.completed) / stats.analyses : 0,
      barre: 'bg-secondary',
    },
    {
      label: 'Fiabilité prédictive',
      valeur: signedPct(model?.improvement_vs_baseline_pct),
      icone: 'verified',
      couleur: 'text-tertiary',
      sousTexte: model
        ? model.reliable
          ? 'plus précis que la moyenne'
          : 'modèle non fiable'
        : 'aucun modèle entraîné',
      sousClasse: model?.reliable ? 'text-[#00875a]' : 'text-on-surface-variant',
      note: model ? `${model.is_latest ? 'dernière analyse' : 'analyse'} : ${model.file_name}` : null,
      progression: model?.improvement_vs_baseline_pct > 0 ? Math.min(100, model.improvement_vs_baseline_pct) : 0,
      barre: 'bg-gradient-to-r from-[#f77737] to-[#fcaf45]',
    },
  ]
}

export default function MesAnalyses() {
  const [filtre, setFiltre] = useState('')
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  const derniere = useRef(0) // seule la dernière demande compte (changement rapide de filtre)

  const load = useCallback(async () => {
    const demande = ++derniere.current
    setError('')
    try {
      const reponse = await analysesApi.list(filtre)
      if (demande === derniere.current) setData(reponse)
    } catch (err) {
      if (demande === derniere.current) setError(errorMessage(err))
    }
  }, [filtre])

  useEffect(() => {
    load()
  }, [load])

  // Rafraîchissement automatique tant qu'une analyse est en cours
  useEffect(() => {
    if (!data?.items.some((a) => a.status === 'pending' || a.status === 'running')) return
    const t = setTimeout(load, 3000)
    return () => clearTimeout(t)
  }, [data, load])

  async function supprimer(analyse) {
    if (!window.confirm(`Supprimer « ${analyse.file_name} » et tous ses résultats ? Cette action est définitive.`)) return
    setDeleting(true)
    try {
      await analysesApi.remove(analyse.id)
      await load()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  const onglet = (actif) =>
    `px-5 py-2 rounded-full text-sm transition ${actif ? 'bg-on-surface text-surface-container-lowest' : 'text-on-surface-variant hover:text-on-surface'}`

  if (!data && !error) return <Loader label="Chargement de vos analyses…" />

  return (
    <div className="flex flex-col gap-10 py-space-lg">
      {error && <ErrorState message={error} onRetry={load} />}

      {data && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {buildMetrics(data.stats).map((m) => <MetricCard key={m.label} {...m} />)}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 bg-surface-container-lowest p-2 rounded-full shadow-sm">
            <div className="flex flex-wrap gap-1">
              {FILTRES.map((f) => (
                <button key={f.cle} type="button" className={onglet(filtre === f.cle)} onClick={() => setFiltre(f.cle)}>
                  {f.label}
                </button>
              ))}
            </div>
            <Link to="/nouvelle-analyse" className={`px-5 py-2 rounded-full text-sm text-white ${GRADIENT}`}>
              Nouvelle analyse
            </Link>
          </div>

          {data.items.length > 0 ? (
            <div className="bg-surface-container-lowest rounded-2xl shadow-sm overflow-hidden">
              <div className="hidden md:grid grid-cols-12 px-6 py-4 bg-surface-container-low text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                <div className="col-span-5">Jeu de données & Source</div>
                <div className="col-span-3">Date d'import</div>
                <div className="col-span-2">Statut</div>
                <div className="col-span-2 text-right">Action</div>
              </div>
              {data.items.map((a) => (
                <AnalysisRow key={a.id} analyse={a} onDelete={supprimer} deleting={deleting} />
              ))}
            </div>
          ) : (
            <EmptyState
              title={filtre ? 'Aucune analyse dans cette catégorie' : 'Aucune analyse pour le moment'}
              text="Importez l'historique de vos publications pour commencer à décrypter les signaux d'attention."
              action={
                <Link to="/nouvelle-analyse" className={`mt-space-sm px-6 py-3 rounded-full ${GRADIENT} text-white font-medium`}>
                  Importer un fichier
                </Link>
              }
            />
          )}
        </>
      )}
    </div>
  )
}
