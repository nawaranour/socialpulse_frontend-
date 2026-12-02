import { useState } from 'react'
import MetricCard from '../components/analyses/MetricCard'
import AnalysisRow from '../components/analyses/AnalysisRow'
import { analyses, metriques } from '../data/analyses'

export default function MesAnalyses() {
  const [vide, setVide] = useState(false)
  const liste = vide ? [] : analyses

  const onglet = (actif) =>
    `px-5 py-2 rounded-full text-sm transition ${actif ? 'bg-on-surface text-white' : 'text-on-surface-variant hover:text-on-surface'}`

  return (
    <div className="flex flex-col gap-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {metriques.map((m) => <MetricCard key={m.label} {...m} />)}
      </div>

      <div className="flex items-center justify-between bg-white p-2 rounded-full shadow-sm">
        <div className="flex gap-1">
          <button className={onglet(!vide)} onClick={() => setVide(false)}>
            Analyses récentes ({analyses.length})
          </button>
          <button className={onglet(vide)} onClick={() => setVide(true)}>
            Simuler état vierge
          </button>
        </div>
        <span className="flex items-center gap-2 px-4 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
          <span className="material-symbols-outlined text-[18px]">filter_list</span>
          Filtre : Tout afficher
        </span>
      </div>

      {liste.length > 0 ? (
        <div>
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="grid grid-cols-12 px-6 py-4 bg-surface-container-low text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
              <div className="col-span-5">Jeu de données & Source</div>
              <div className="col-span-3">Date d'exécution</div>
              <div className="col-span-2">Statut du modèle</div>
              <div className="col-span-2 text-right">Action</div>
            </div>
            {liste.map((a) => <AnalysisRow key={a.id} analyse={a} />)}
          </div>
          <div className="flex justify-between px-4 py-3 text-xs text-on-surface-variant/70">
            <span>Rétention des données : 180 jours calendaires</span>
            <span className="cursor-pointer hover:text-primary">Exporter l'historique complet</span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center bg-white rounded-2xl p-16 shadow-sm text-center">
          <span className="material-symbols-outlined text-[48px] text-on-surface-variant/50">cloud_upload</span>
          <h3 className="font-display text-2xl font-light mt-4">Aucune analyse pour le moment</h3>
          <p className="text-on-surface-variant font-light max-w-md mt-2">
            Importez vos premières publications pour commencer à décrypter les signaux d'attention.
          </p>
        </div>
      )}

      <div className="bg-white rounded-2xl p-6 shadow-sm flex items-center justify-between gap-6">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-widest text-secondary">Moteur d'apprentissage</span>
          <h2 className="font-display text-3xl font-light mt-1">Analysez instantanément vos contenus</h2>
          <p className="text-on-surface-variant font-light mt-2 max-w-lg">
            Déposez simplement un export Instagram Graph API ou TikTok Ads Manager pour calibrer les prédictions de rétention à 3 secondes.
          </p>
        </div>
        <div className="hidden lg:flex flex-col text-sm shrink-0">
          <span className="font-medium">Recommandation personnalisée</span>
          <span className="text-xs text-on-surface-variant">Basé sur 18 000 signaux créateurs</span>
        </div>
      </div>
    </div>
  )
}