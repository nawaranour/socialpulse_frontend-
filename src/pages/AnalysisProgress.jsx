import { Fragment, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { GRADIENT } from "../constants";

// Les 3 étapes du traitement. "end" = le pourcentage où l'étape est terminée.
const stages = [
  { label: "Vérification", end: 25 },
  { label: "Nettoyage", end: 60 },
  { label: "Analyse", end: 100 },
];

const statusText = { done: "Terminé", active: "En cours…", pending: "En attente" };

// Retourne "done", "active" ou "pending" pour l'étape i
function stateOf(i, progress) {
  const start = i === 0 ? 0 : stages[i - 1].end;
  if (progress >= stages[i].end) return "done";
  if (progress >= start) return "active";
  return "pending";
}

function formatTime(seconds) {
  if (seconds >= 60) return `${Math.floor(seconds / 60)} min ${seconds % 60} s`;
  return `${seconds} s`;
}

// Anneau de progression : le dégradé se remplit selon le pourcentage
function ProgressRing({ value }) {
  const r = 24;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative w-14 h-14">
      <svg viewBox="0 0 56 56" className="w-full h-full -rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id="ring-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d6246e" />
            <stop offset="100%" stopColor="#ee6a22" />
          </linearGradient>
        </defs>
       <circle cx="28" cy="28" r={r} fill="none" strokeWidth="4" className="stroke-surface-container-high" />
        <circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          strokeWidth="4"
          stroke="url(#ring-gradient)"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / 100)}
          className="transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-headline-md text-[13px] font-semibold text-primary">
        {value}%
      </span>
    </div>
  );
}

function StepIcon({ status, progress, isLast }) {
  if (status === "done") {
    return (
      <span
        className="material-symbols-outlined text-[32px] text-secondary"
        style={{ fontVariationSettings: "'FILL' 1" }}
      >
        check_circle
      </span>
    );
  }
  if (status === "active" && isLast) return <ProgressRing value={progress} />;
  if (status === "active") {
    return (
      <span className="material-symbols-outlined text-[32px] text-primary animate-spin motion-reduce:animate-none">
        progress_activity
      </span>
    );
  }
  return <span className="material-symbols-outlined text-[32px] text-outline-variant">radio_button_unchecked</span>;
}

export default function AnalysisProgress() {
  // Informations envoyées par la page "Nouvelle analyse" (avec un plan B si on arrive directement)
  const location = useLocation();
  const { fileName = "votre fichier", rows = null } = location.state ?? {};

  const [progress, setProgress] = useState(0);
  const done = progress >= 100;

  // Simulation : +1 % toutes les 250 ms (environ 25 secondes au total).
  // Sera remplacée par un appel à l'API qui renvoie le vrai avancement.
  useEffect(() => {
    if (done) return;
    const id = setInterval(() => setProgress((p) => Math.min(100, p + 1)), 250);
    return () => clearInterval(id); // nettoyage quand on quitte la page
  }, [done]);

  const remaining = formatTime(Math.ceil((100 - progress) * 0.25));

  return (
    <div className="w-full max-w-4xl mx-auto py-space-xl flex flex-col items-center">
      {/* Retour + état */}
      <div className="w-full flex items-center justify-between mb-space-xl">
        <Link
          to="/analyses"
          className="inline-flex items-center gap-space-xs font-label-inline text-label-inline text-on-surface-variant hover:text-on-surface transition-colors group"
        >
          <span className="material-symbols-outlined text-[18px] transition-transform group-hover:-translate-x-0.5 motion-reduce:transform-none">
            arrow_back
          </span>
          Retour à Mes analyses
        </Link>
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-label-uppercase text-label-uppercase"
          aria-live="polite"
        >
          <span
            className={`w-2 h-2 rounded-full ${done ? "bg-emerald-500" : "bg-primary animate-pulse motion-reduce:animate-none"}`}
          ></span>
          {done ? "Terminé" : "Traitement en cours"}
        </span>
      </div>

      {/* Carte principale */}
      <div className="w-full bg-surface-container-lowest rounded-lg shadow-[0_1px_3px_rgba(0,0,0,0.03)] px-space-md sm:px-space-lg py-space-xl flex flex-col items-center text-center">
        <h1 className="font-headline-lg text-headline-lg text-on-surface font-light">
          {done ? "Analyse terminée" : "Analyse en cours"}
        </h1>

        {/* Les 3 étapes */}
        <div
          className="w-full max-w-2xl mx-auto my-space-lg flex items-start justify-between"
          role="progressbar"
          aria-label="Progression de l'analyse"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          {stages.map((s, i) => {
            const status = stateOf(i, progress);
            const next = stages[i + 1];
            // Remplissage du trait qui relie cette étape à la suivante
            const fill = next ? Math.min(100, Math.max(0, ((progress - s.end) / (next.end - s.end)) * 100)) : 0;

            return (
              <Fragment key={s.label}>
                <div className="flex flex-col items-center w-20 sm:w-28 shrink-0" aria-current={status === "active" ? "step" : undefined}>
                  <div className="w-14 h-14 flex items-center justify-center mb-space-sm">
                    <StepIcon status={status} progress={progress} isLast={i === stages.length - 1} />
                  </div>
                  <span
                    className={`font-label-inline text-label-inline font-semibold ${
                      status === "active" ? "text-primary" : "text-on-surface"
                    }`}
                  >
                    {i + 1}. {s.label}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{statusText[status]}</span>
                </div>

                {next && (
                  <div className="flex-1 h-0.5 mt-7 bg-surface-container overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-secondary-container to-primary-container transition-[width] duration-500"
                      style={{ width: `${fill}%` }}
                    ></div>
                  </div>
                )}
              </Fragment>
            );
          })}
        </div>

        {/* Fichier en cours de traitement */}
        <div className="mt-space-lg p-space-md rounded bg-surface-container-low max-w-lg w-full flex items-center gap-space-md text-left">
          <div className="w-10 h-10 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary shrink-0">
            <span className="material-symbols-outlined text-[20px]">description</span>
          </div>
          <div className="min-w-0">
            <div className="font-label-uppercase text-label-uppercase text-on-surface-variant">Fichier analysé</div>
            <div className="font-body-md text-body-md text-on-surface font-medium truncate">
              {fileName}
              {rows && ` · ${rows.toLocaleString("fr-FR")} publications`}
            </div>
          </div>
        </div>

        {/* Message selon l'état */}
        {done ? (
          <>
            <p className="mt-space-lg font-body-md text-body-md text-on-surface-variant">
              Vos résultats sont prêts.
            </p>
            <Link
              to="/analyses/nettoyage"
             state={{ fileName }}
              className={`mt-space-md px-8 py-3.5 rounded-full ${GRADIENT} text-white font-body-md text-body-md font-medium shadow-[0_4px_16px_rgba(225,48,108,0.25)] hover:opacity-95 transition-opacity`}
            >
              Voir les résultats
            </Link>
          </>
        ) : (
          <p className="mt-space-lg flex items-center justify-center gap-space-xs text-on-surface-variant font-body-md text-body-md">
            <span className="material-symbols-outlined text-[18px]">lock_clock</span>
            Vous pouvez quitter cette page, l'analyse continue en arrière-plan.
          </p>
        )}

        <Link
          to="/analyses"
          className="mt-space-xl px-6 py-2.5 rounded-full bg-surface-container-low hover:bg-surface-container text-on-surface font-label-inline text-label-inline transition-all"
        >
          Retourner à mes analyses
        </Link>
      </div>

      {/* Informations complémentaires */}
      <div className="w-full mt-space-xl grid grid-cols-1 md:grid-cols-3 gap-gutter">
        <div className="bg-surface-container-lowest p-space-md rounded shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex items-center gap-space-md">
          <div className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center shrink-0 text-primary">
            <span className="material-symbols-outlined text-[20px]">smart_toy</span>
          </div>
          <div className="min-w-0">
            <p className="font-body-sm text-body-sm text-on-surface-variant">Traitement</p>
            <p className="font-label-inline text-label-inline text-on-surface">Sentiment et prédiction</p>
          </div>
        </div>
        <div className="bg-surface-container-lowest p-space-md rounded shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex items-center gap-space-md">
          <div className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center shrink-0 text-on-surface-variant">
            <span className="material-symbols-outlined text-[20px]">history</span>
          </div>
          <div className="min-w-0">
            <p className="font-body-sm text-body-sm text-on-surface-variant">Résultats</p>
            <p className="font-label-inline text-label-inline text-on-surface">Dans Mes analyses</p>
          </div>
        </div>
        <div className="bg-surface-container-lowest p-space-md rounded shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex items-center gap-space-md">
          <div className="w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center shrink-0 text-on-surface-variant">
            <span className="material-symbols-outlined text-[20px]">timer</span>
          </div>
          <div className="min-w-0">
            <p className="font-body-sm text-body-sm text-on-surface-variant">Temps estimé restant</p>
            <p className="font-label-inline text-label-inline text-on-surface">{done ? "Terminé" : `Environ ${remaining}`}</p>
          </div>
        </div>
      </div>
    </div>
  );
}