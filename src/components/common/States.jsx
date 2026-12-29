// États d'affichage communs : chargement, erreur, vide.
import { Link } from "react-router-dom";
import { GRADIENT } from "../../constants";

export function Loader({ label = "Chargement…", full = false }) {
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center gap-space-sm text-on-surface-variant ${
        full ? "min-h-screen bg-surface-bright" : "py-space-xl"
      }`}
    >
      <span className="material-symbols-outlined text-[28px] text-primary animate-spin motion-reduce:animate-none">
        progress_activity
      </span>
      <span className="font-body-md text-body-md">{label}</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-md p-space-md rounded bg-error-container/40 text-on-error-container font-body-md text-body-md"
    >
      <span className="flex items-start gap-space-sm">
        <span className="material-symbols-outlined text-[20px] text-error">error</span>
        {message}
      </span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 px-4 py-1.5 rounded-full bg-surface-container-lowest text-on-surface font-label-inline text-label-inline"
        >
          Réessayer
        </button>
      )}
    </div>
  );
}

export function Notice({ icon = "info", children }) {
  return (
    <div className="flex items-start gap-space-sm p-space-md rounded bg-surface-container-low text-on-surface-variant font-body-sm text-body-sm">
      <span className="material-symbols-outlined text-[18px]">{icon}</span>
      <span>{children}</span>
    </div>
  );
}

export function EmptyState({ icon = "cloud_upload", title, text, action }) {
  return (
    <div className="flex flex-col items-center bg-surface-container-lowest rounded-lg p-space-xl shadow-sm text-center gap-space-sm">
      <span className="material-symbols-outlined text-[48px] text-on-surface-variant/50">{icon}</span>
      <h2 className="font-headline-md text-headline-md text-on-surface font-light">{title}</h2>
      {text && <p className="font-body-md text-body-md text-on-surface-variant max-w-md">{text}</p>}
      {action}
    </div>
  );
}

// Aucune analyse terminée : on invite à importer un fichier
export function NoAnalysis() {
  return (
    <EmptyState
      title="Aucune analyse terminée"
      text="Importez l'historique de vos publications pour obtenir votre tableau de bord, vos prédictions et votre rapport."
      action={
        <Link
          to="/nouvelle-analyse"
          className={`mt-space-sm px-6 py-3 rounded-full ${GRADIENT} text-white font-body-md text-body-md font-medium`}
        >
          Lancer une analyse
        </Link>
      }
    />
  );
}
