import { useNavigate } from 'react-router-dom'
import StatusBadge from './StatusBadge'
import { rememberAnalysis } from '../../hooks/useCurrentAnalysis'
import { date, fileSize, num, time } from '../../utils/format'

export default function AnalysisRow({ analyse, onDelete, deleting }) {
  const navigate = useNavigate()
  const enCours = analyse.status === 'pending' || analyse.status === 'running'

  const ouvrir = () => {
    rememberAnalysis(analyse.id)
    if (analyse.status === 'completed') navigate(`/tableau-de-bord?analyse=${analyse.id}`)
    else navigate(`/analyses/suivi?analyse=${analyse.id}`)
  }

  const detail = [
    analyse.posts_count != null ? `${num(analyse.posts_count)} publications` : analyse.rows_detected != null ? `${num(analyse.rows_detected)} lignes` : null,
    analyse.platforms?.length ? analyse.platforms.join(', ') : null,
    fileSize(analyse.file_size),
  ].filter(Boolean).join(' • ')

  return (
    <div className="mx-6 border-b border-surface-container-high last:border-0">
      <div className="grid grid-cols-12 gap-2 py-6 items-center">
        <div className="col-span-12 md:col-span-5 flex items-center gap-4 min-w-0">
          <div className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center shrink-0 text-primary">
            <span className="material-symbols-outlined text-[20px]">{analyse.file_type === 'xlsx' ? 'grid_on' : 'table_chart'}</span>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-display text-base font-medium truncate text-on-surface">{analyse.file_name}</span>
            <span className="text-xs text-on-surface-variant truncate">{detail}</span>
            {analyse.status === 'failed' && analyse.error && (
              <span className="text-xs text-error truncate">{analyse.error.message}</span>
            )}
          </div>
        </div>
        <div className="col-span-5 md:col-span-3 flex flex-col text-sm font-light text-on-surface">
          {date(analyse.created_at)}
          <span className="text-xs text-on-surface-variant">{time(analyse.created_at)}</span>
        </div>
        <div className="col-span-3 md:col-span-2">
          <StatusBadge statut={analyse.status} progression={analyse.progress} />
        </div>
        <div className="col-span-4 md:col-span-2 flex justify-end gap-1">
          {analyse.status !== 'failed' && (
            <button
              type="button"
              onClick={ouvrir}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-surface-container-low text-sm text-on-surface shadow-sm hover:bg-on-surface hover:text-surface-container-lowest transition"
            >
              {enCours ? 'Suivre' : 'Ouvrir'}
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          )}
          {!enCours && (
            <button
              type="button"
              onClick={() => onDelete(analyse)}
              disabled={deleting}
              aria-label={`Supprimer ${analyse.file_name}`}
              title="Supprimer"
              className="w-8 h-8 rounded-full flex items-center justify-center text-error/80 hover:text-error hover:bg-error-container/30 transition disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[18px]">delete</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
