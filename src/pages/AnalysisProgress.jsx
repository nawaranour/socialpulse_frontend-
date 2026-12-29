import { Fragment, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { GRADIENT } from "../constants";
import { analysesApi, errorMessage } from "../api/client";
import { ErrorState, Loader } from "../components/common/States";
import { duration, num } from "../utils/format";

// Bornes des 3 étapes (identiques au backend) : sert à remplir les traits entre les étapes
const STAGE_END = { verification: 25, cleaning: 60, analysis: 100 };
const POLL_MS = 1500;

const statusText = { done: "Terminé", active: "En cours…", pending: "En attente", failed: "Échec" };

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
      <span className="material-symbols-outlined text-[32px] text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>
        check_circle
      </span>
    );
  }
  if (status === "failed") return <span className="material-symbols-outlined text-[32px] text-error">cancel</span>;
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
  const [params] = useSearchParams();
  const id = params.get("analyse");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  // Interrogation régulière du serveur jusqu'à la fin (réussite ou échec) du traitement
  useEffect(() => {
    if (!id) return;
    let stopped = false;
    let timer;
    const poll = async () => {
      try {
        const res = await analysesApi.status(id);
        if (stopped) return;
        setData(res);
        setError("");
        if (res.status === "pending" || res.status === "running") timer = setTimeout(poll, POLL_MS);
      } catch (err) {
        if (stopped) return;
        setError(errorMessage(err));
        // Refus définitif (analyse introuvable, accès refusé) : inutile d'insister.
        const status = err.response?.status;
        if (status >= 400 && status < 500) return;
        timer = setTimeout(poll, POLL_MS * 3); // nouvelle tentative (coupure réseau passagère)
      }
    };
    poll();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [id]);

  if (!id) return <div className="max-w-4xl mx-auto py-space-xl"><ErrorState message="Aucune analyse indiquée. Ouvrez-la depuis Mes analyses." /></div>;
  if (!data) return error ? <div className="max-w-4xl mx-auto py-space-xl"><ErrorState message={error} /></div> : <Loader label="Lecture de l'avancement…" />;

  const progress = data.progress ?? 0;
  const done = data.status === "completed";
  const failed = data.status === "failed";
  const eta = data.eta_seconds ? duration(data.eta_seconds) : null; // 0 s au démarrage : pas encore une estimation

  return (
    <div className="w-full max-w-4xl mx-auto py-space-xl flex flex-col items-center">
      {/* Retour + état */}
      <div className="w-full flex items-center justify-between mb-space-xl">
        <Link
          to="/mes-analyses"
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
            className={`w-2 h-2 rounded-full ${
              done ? "bg-emerald-500" : failed ? "bg-error" : "bg-primary animate-pulse motion-reduce:animate-none"
            }`}
          ></span>
          {done ? "Terminé" : failed ? "Échec" : "Traitement en cours"}
        </span>
      </div>

      {error && <div className="w-full mb-space-md"><ErrorState message={`${error} Nouvelle tentative en cours…`} /></div>}

      {/* Carte principale */}
      <div className="w-full bg-surface-container-lowest rounded-lg shadow-[0_1px_3px_rgba(0,0,0,0.03)] px-space-md sm:px-space-lg py-space-xl flex flex-col items-center text-center">
        <h1 className="font-headline-lg text-headline-lg text-on-surface font-light">
          {done ? "Analyse terminée" : failed ? "L'analyse a échoué" : "Analyse en cours"}
        </h1>

        {/* Les 3 étapes, telles que le serveur les rapporte */}
        <div
          className="w-full max-w-2xl mx-auto my-space-lg flex items-start justify-between"
          role="progressbar"
          aria-label="Progression de l'analyse"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          {data.stages.map((s, i) => {
            const next = data.stages[i + 1];
            const end = STAGE_END[s.key] ?? 100;
            const nextEnd = next ? STAGE_END[next.key] ?? 100 : 100;
            const fill = next ? Math.min(100, Math.max(0, ((progress - end) / (nextEnd - end)) * 100)) : 0;
            return (
              <Fragment key={s.key}>
                <div className="flex flex-col items-center w-20 sm:w-28 shrink-0" aria-current={s.status === "active" ? "step" : undefined}>
                  <div className="w-14 h-14 flex items-center justify-center mb-space-sm">
                    <StepIcon status={s.status} progress={progress} isLast={i === data.stages.length - 1} />
                  </div>
                  <span className={`font-label-inline text-label-inline font-semibold ${s.status === "active" ? "text-primary" : "text-on-surface"}`}>
                    {i + 1}. {s.label}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{statusText[s.status]}</span>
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
              {data.file_name}
              {data.rows_detected ? ` · ${num(data.rows_detected)} lignes` : ""}
            </div>
          </div>
        </div>

        {/* Message selon l'état */}
        {done && (
          <>
            <p className="mt-space-lg font-body-md text-body-md text-on-surface-variant">Vos résultats sont prêts.</p>
            <Link
              to={`/analyses/nettoyage?analyse=${id}`}
              className={`mt-space-md px-8 py-3.5 rounded-full ${GRADIENT} text-white font-body-md text-body-md font-medium shadow-[0_4px_16px_rgba(225,48,108,0.25)] hover:opacity-95 transition-opacity`}
            >
              Voir les résultats
            </Link>
          </>
        )}
        {failed && (
          <div className="mt-space-lg w-full max-w-lg flex flex-col items-center gap-space-md">
            <ErrorState message={data.error?.message || "Le traitement a échoué."} />
            <Link to="/nouvelle-analyse" className={`px-8 py-3 rounded-full ${GRADIENT} text-white font-body-md text-body-md font-medium`}>
              Importer un autre fichier
            </Link>
          </div>
        )}
        {!done && !failed && (
          <p className="mt-space-lg flex items-center justify-center gap-space-xs text-on-surface-variant font-body-md text-body-md">
            <span className="material-symbols-outlined text-[18px]">lock_clock</span>
            Vous pouvez quitter cette page, l'analyse continue en arrière-plan.
          </p>
        )}
      </div>

      {/* Informations complémentaires */}
      <div className="w-full mt-space-xl grid grid-cols-1 md:grid-cols-3 gap-gutter">
        {[
          { icon: "smart_toy", color: "text-primary", label: "Traitement", value: "Nettoyage, statistiques et modèle prédictif" },
          { icon: "history", color: "text-on-surface-variant", label: "Résultats", value: "Dans Mes analyses" },
          {
            icon: "timer",
            color: "text-on-surface-variant",
            label: "Temps estimé restant",
            value: done ? "Terminé" : failed ? "—" : eta ? `Environ ${eta}` : "Estimation en cours…",
          },
        ].map((c) => (
          <div key={c.label} className="bg-surface-container-lowest p-space-md rounded shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex items-center gap-space-md">
            <div className={`w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center shrink-0 ${c.color}`}>
              <span className="material-symbols-outlined text-[20px]">{c.icon}</span>
            </div>
            <div className="min-w-0">
              <p className="font-body-sm text-body-sm text-on-surface-variant">{c.label}</p>
              <p className="font-label-inline text-label-inline text-on-surface">{c.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
