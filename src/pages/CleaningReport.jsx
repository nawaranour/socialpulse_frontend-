import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { GRADIENT } from "../constants";
import { analysesApi, errorMessage } from "../api/client";
import { ErrorState, Loader } from "../components/common/States";
import { fileDate, num } from "../utils/format";

const fmt = (n) => num(n);

// Les trois cartes, construites à partir du vrai rapport renvoyé par l'API
function buildMetrics(r) {
  const optionalMissing = Object.values(r.optional_missing || {}).reduce((a, b) => a + b, 0);
  return [
    {
      label: "Doublons",
      value: r.duplicates_removed,
      text: "doublons supprimés",
      icon: "content_copy",
      iconColor: "text-primary",
      foot: r.duplicate_key === "post_id" ? "Détectés par identifiant de publication" : "Détectés par date et contenu",
    },
    {
      label: "Valeurs manquantes",
      value: r.missing_metrics_removed,
      text: "lignes écartées, sans j'aime ou commentaires valides",
      icon: "auto_fix_high",
      iconColor: "text-tertiary",
      foot:
        [
          r.invalid_numbers ? `${fmt(r.invalid_numbers)} nombre(s) illisible(s)` : null,
          optionalMissing ? `${fmt(optionalMissing)} case(s) facultative(s) laissée(s) vide(s)` : null,
        ].filter(Boolean).join(" · ") || "Aucune valeur inventée",
    },
    {
      label: "Dates",
      value: r.dates_normalized + r.invalid_dates_removed,
      text: `date(s) normalisée(s) ou illisible(s)`,
      icon: "schedule",
      iconColor: "text-secondary",
      foot: r.invalid_dates_removed
        ? `${fmt(r.invalid_dates_removed)} ligne(s) écartée(s) : date illisible`
        : r.date_order_ambiguous ? "Ordre jour/mois déduit de la langue du fichier" : "Format de date unifié",
    },
  ];
}

export default function CleaningReport() {
  const [params] = useSearchParams();
  const id = params.get("analyse");
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    let stale = false;
    setReport(null);
    setError("");
    analysesApi.cleaningReport(id)
      .then((r) => !stale && setReport(r))
      .catch((err) => !stale && setError(errorMessage(err)));
    return () => { stale = true; };
  }, [id]);

  if (!id) return <div className="max-w-4xl mx-auto py-space-xl"><ErrorState message="Aucune analyse indiquée. Ouvrez-la depuis Mes analyses." /></div>;
  if (error) return <div className="max-w-4xl mx-auto py-space-xl"><ErrorState message={error} /></div>;
  if (!report) return <Loader label="Chargement du rapport…" />;

  const fileName = report.file_name;
  const kept = report.rows_final;
  const keptPercent = report.kept_percent; // déjà arrondi vers le bas par le serveur;
  const metrics = buildMetrics(report);

  return (
    <div className="w-full max-w-4xl mx-auto py-space-xl flex flex-col items-center">
      {/* Retour */}
      <div className="w-full mb-space-lg">
        <Link
          to="/mes-analyses"
          className="inline-flex items-center gap-space-xs font-label-inline text-label-inline text-on-surface-variant hover:text-on-surface transition-colors group"
        >
          <span className="material-symbols-outlined text-[18px] transition-transform group-hover:-translate-x-0.5 motion-reduce:transform-none">
            arrow_back
          </span>
          Retour à Mes analyses
        </Link>
      </div>

      {/* Titre */}
      <div className="w-full text-center flex flex-col gap-space-xs">
        <h1 className="font-headline-lg text-headline-lg text-on-surface font-light">Rapport de nettoyage</h1>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Voici ce que SocialPulse a corrigé dans {fileName ? <strong className="font-medium text-on-surface">{fileName}</strong> : "votre fichier"}.
        </p>
      </div>

      {/* Les 3 cartes de chiffres */}
      <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-gutter my-space-xl">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="bg-surface-container-lowest rounded-lg p-space-lg shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
          >
            <div className="flex items-center justify-between mb-space-md">
              <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">{m.label}</span>
              <div
                className={`w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center ${m.iconColor} group-hover:scale-105 motion-reduce:transform-none transition-transform`}
              >
                <span className="material-symbols-outlined text-[20px]">{m.icon}</span>
              </div>
            </div>

            <div>
              <div className="font-headline-metric-lg text-headline-metric-lg text-on-surface font-extralight tracking-tight">
                {fmt(m.value)}
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs">{m.text}</p>
            </div>

            <div className={`mt-space-md pt-space-sm flex items-center gap-space-xs ${m.iconColor}`}>
              <span className="material-symbols-outlined text-[16px]">check_circle</span>
              <span className="font-label-inline text-label-inline">{m.foot}</span>
            </div>
          </div>
        ))}
      </div>

      {/* État du jeu de données */}
      <div className="w-full bg-surface-container-lowest rounded-lg p-space-lg shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-lg mb-space-lg">
        <div className="flex items-center gap-space-md min-w-0">
          <div className={`p-0.5 rounded-full ${GRADIENT} shrink-0`}>
            <div className="w-12 h-12 rounded-full bg-surface-container-lowest flex items-center justify-center">
              <span className="material-symbols-outlined text-primary text-[24px]">task_alt</span>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">État du jeu de données</span>
            <p className="font-headline-md text-headline-md text-on-surface font-light tracking-tight mt-0.5">
              Votre jeu de données contient{" "}
              <span className={`font-medium ${GRADIENT} bg-clip-text text-transparent`}>{fmt(kept)} publications</span>{" "}
              prêtes pour l'analyse.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-space-sm bg-surface-container-low px-4 py-2 rounded-full shrink-0">
          <span className="material-symbols-outlined text-on-surface-variant text-[18px]">verified_user</span>
          <span className="font-label-inline text-label-inline text-on-surface">Prêt pour l'analyse</span>
        </div>
      </div>

      {/* Part des publications conservées (anneau) */}
      <div className="w-full bg-surface-container-low/60 rounded-lg p-space-md flex flex-wrap items-center justify-between gap-space-md mb-space-xl">
        <div className="flex items-center gap-space-md">
          <svg className="w-10 h-10 -rotate-90 shrink-0" viewBox="0 0 36 36" aria-hidden="true">
            <circle cx="18" cy="18" r="15.9155" fill="none" strokeWidth="3" className="stroke-surface-container-highest" />
            <circle
              cx="18"
              cy="18"
              r="15.9155"
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={`${keptPercent} 100`}
              className="stroke-primary"
            />
          </svg>
          <div>
            <span className="font-body-md text-body-md text-on-surface font-medium block">Publications conservées</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              {fmt(kept)} sur {fmt(report.rows_initial)} lignes du fichier, du {fileDate(report.coverage_start)} au{" "}
              {fileDate(report.coverage_end)}.
              {report.empty_rows_removed > 0 && ` ${fmt(report.empty_rows_removed)} ligne(s) vide(s) ignorée(s).`}
            </span>
            {report.engagement_check && (
              <span className="block font-body-sm text-body-sm text-on-surface-variant">
                Taux d'engagement recalculé : identique à celui du fichier pour{" "}
                {num(report.engagement_check.match_percent, 1)} % des lignes.
              </span>
            )}
          </div>
        </div>
        <span className="font-headline-metric-md text-headline-metric-md text-primary font-light">{num(keptPercent, keptPercent === 100 ? 0 : 1)} %</span>
      </div>

      {/* Action principale */}
      <div className="flex flex-col items-center gap-space-sm">
        <div className="flex flex-wrap justify-center gap-space-md">
          <Link
            to={`/tableau-de-bord?analyse=${id}`}
            className={`group inline-flex items-center justify-center gap-space-sm px-10 py-4 rounded-full ${GRADIENT} text-white font-body-lg text-body-lg font-medium shadow-md hover:shadow-xl hover:scale-[1.02] active:scale-[0.99] motion-reduce:transform-none transition-all duration-300`}
          >
            <span>Voir le tableau de bord</span>
            <span className="material-symbols-outlined text-[22px] group-hover:translate-x-1 motion-reduce:transform-none transition-transform">
              arrow_forward
            </span>
          </Link>
          <Link
            to={`/recommandations?analyse=${id}`}
            className="inline-flex items-center gap-space-sm px-8 py-4 rounded-full bg-surface-container-low text-on-surface font-body-lg text-body-lg hover:bg-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">science</span>
            Tester une publication
          </Link>
        </div>
        <span className="font-body-sm text-body-sm text-on-surface-variant">
          Vos résultats sont aussi disponibles dans Mes analyses.
        </span>
      </div>
    </div>
  );
}