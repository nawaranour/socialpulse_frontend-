import { useEffect, useState } from "react";
import useCurrentAnalysis from "../hooks/useCurrentAnalysis";
import { analysesApi, errorMessage } from "../api/client";
import AnalysisPicker from "../components/common/AnalysisPicker";
import { ErrorState, Loader, NoAnalysis, Notice } from "../components/common/States";
import { GRADIENT } from "../constants";
import { date, fileDate, mediaLabel, num, pct } from "../utils/format";

function Section({ title, children }) {
  return (
    <section className="bg-surface-container-lowest rounded-lg p-space-lg shadow-sm flex flex-col gap-space-md">
      <h2 className="font-headline-md text-headline-md text-on-surface font-light">{title}</h2>
      {children}
    </section>
  );
}

function Rows({ rows }) {
  return (
    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-space-xl gap-y-space-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-space-md border-b border-surface-container py-1.5">
          <dt className="font-body-md text-body-md text-on-surface-variant">{label}</dt>
          <dd className="font-body-md text-body-md text-on-surface font-medium text-right">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

// Meilleur format d'une plateforme, ou la raison pour laquelle il n'y en a pas
const platformFormat = (p) =>
  p.best_format ? `meilleur format : ${mediaLabel(p.best_format)}`
    : p.only_format ? `un seul format utilisé : ${mediaLabel(p.only_format)}`
    : p.best_format_reason;

export default function Report() {
  const { loading, error, analyses, analysis, select } = useCurrentAnalysis();
  const id = analysis?.id;
  const [report, setReport] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [exportError, setExportError] = useState("");
  const [exporting, setExporting] = useState("");

  useEffect(() => {
    if (!id) return;
    setReport(null);
    setLoadError("");
    setExportError("");
    let left = false; // réponse d'une autre analyse arrivée en retard : ignorée
    analysesApi.report(id)
      .then((r) => !left && setReport(r))
      .catch((err) => !left && setLoadError(errorMessage(err)));
    return () => { left = true; };
  }, [id]);

  async function exportAs(format) {
    setExporting(format);
    setExportError("");
    try {
      await analysesApi.exportReport(id, format);
    } catch (err) {
      setExportError(errorMessage(err, "L'export a échoué."));
    } finally {
      setExporting("");
    }
  }

  if (loading) return <Loader label="Chargement de vos analyses…" />;
  if (error) return <div className="py-space-lg"><ErrorState message={error} /></div>;
  if (!analysis) return <div className="py-space-lg"><NoAnalysis /></div>;

  const isRate = report?.metric?.target === "engagement_rate";
  const unit = isRate ? "point(s)" : "interactions";
  const fmtTarget = (v) => (isRate ? pct(v, 2) : num(v));

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-space-lg py-space-lg">
      <div className="flex flex-wrap items-center justify-between gap-space-md">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface font-light">Rapport</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Synthèse consolidée à partager avec votre équipe ou votre client.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-space-sm">
          <AnalysisPicker analyses={analyses} value={id} onChange={select} />
          {["pdf", "xlsx"].map((f) => (
            <button key={f} type="button" onClick={() => exportAs(f)} disabled={!report || exporting}
              className={`inline-flex items-center gap-space-xs px-5 py-2.5 rounded-full font-label-inline text-label-inline disabled:opacity-50 ${
                f === "pdf" ? `${GRADIENT} text-white` : "bg-surface-container-low text-on-surface"}`}>
              <span className="material-symbols-outlined text-[18px]">{f === "pdf" ? "picture_as_pdf" : "table_view"}</span>
              {exporting === f ? "Export…" : f === "pdf" ? "Exporter en PDF" : "Exporter en Excel"}
            </button>
          ))}
        </div>
      </div>

      {exportError && <ErrorState message={exportError} />}
      {loadError && <ErrorState message={loadError} />}
      {!report && !loadError && <Loader label="Préparation du rapport…" />}

      {report && (
        <>
          <Section title={report.file_name}>
            <Rows rows={[
              ["Période", `${fileDate(report.overview.period_start)} – ${fileDate(report.overview.period_end)}`],
              ["Publications analysées", num(report.overview.posts)],
              ["Indicateur", report.metric.formula],
              [isRate ? "Taux d'engagement moyen" : "Interactions moyennes",
                isRate ? pct(report.overview.avg_engagement_rate, 2) : num(report.overview.avg_interactions)],
              ...(report.overview.avg_views != null ? [["Vues moyennes", num(report.overview.avg_views)]] : []),
              ...(report.overview.viral_share_pct != null ? [["Publications virales", pct(report.overview.viral_share_pct)]] : []),
            ]} />
          </Section>

          <Section title="Qualité des données">
            <Rows rows={[
              ["Lignes du fichier", num(report.cleaning.rows_initial)],
              ["Lignes vides retirées", num(report.cleaning.empty_rows_removed)],
              ["Doublons supprimés", num(report.cleaning.duplicates_removed)],
              ["Dates illisibles retirées", num(report.cleaning.invalid_dates_removed)],
              ["Lignes sans métrique obligatoire", num(report.cleaning.missing_metrics_removed)],
              ["Publications conservées", `${num(report.cleaning.rows_final)} (${pct(report.cleaning.kept_percent)})`],
            ]} />
          </Section>

          <Section title="Ce qui fonctionne">
            <Rows rows={[
              ["Meilleur format", report.best_format.value
                ? `${mediaLabel(report.best_format.value)} · ${fmtTarget(report.best_format.mean)} (${num(report.best_format.posts)} posts)`
                : report.best_format.reason],
              ["Meilleurs créneaux", report.best_slots.length
                ? report.best_slots.slice(0, 3).map((s) => s.label).join(", ") : "Pas assez de données"],
              ["Hashtags", report.hashtags_effect.best
                ? `${report.hashtags_effect.best.bucket} hashtags · ${fmtTarget(report.hashtags_effect.best.mean)}`
                : report.hashtags_effect.reason],
              ["Fréquence", report.frequency.posts_per_week ? report.frequency.label : report.frequency.reason],
            ]} />
          </Section>

          {report.platforms.length > 0 && (
            <Section title="Par plateforme">
              <Rows rows={report.platforms.map((p) => [
                p.name, `${num(p.posts)} posts · ${fmtTarget(p.mean)} · ${platformFormat(p)}`,
              ])} />
            </Section>
          )}

          {report.sentiment.available && (
            <Section title="Sentiment">
              <Rows rows={report.sentiment.parts.map((p) => [
                { positive: "Positif", neutral: "Neutre", negative: "Négatif" }[p.label], `${pct(p.percent)} (${num(p.posts)} posts)`,
              ])} />
            </Section>
          )}

          <Section title="Modèle prédictif">
            {report.model.status === "trained" || report.model.status === "not_reliable" ? (
              <Rows rows={[
                ["Algorithme", report.model.algorithm],
                ["Publications d'entraînement", num(report.model.n_samples)],
                ["Erreur moyenne", `± ${num(report.model.mae, 2)} ${unit}`],
                ["Erreur d'une estimation par la moyenne", `± ${num(report.model.baseline_mae, 2)} ${unit}`],
                ["Gain de précision", pct(report.model.improvement_vs_baseline_pct)],
                ["Utilisable pour prédire", report.model.status === "trained" ? "Oui" : "Non : pas assez précis par rapport à la moyenne"],
              ]} />
            ) : (
              <Notice>Aucun modèle entraîné (historique insuffisant).</Notice>
            )}
          </Section>

          <Section title="Dernières simulations">
            {report.recent_predictions.length ? (
              <Rows rows={report.recent_predictions.map((p) => [
                `${date(p.created_at, true)}${p.input.platform ? ` · ${p.input.platform}` : ""}`,
                `${p.level} · ${num(p.score, 1)}/10 · ${fmtTarget(p.predicted_value)}`,
              ])} />
            ) : (
              <Notice>Aucune simulation pour l'instant : testez une publication depuis « Prédiction et recommandations ».</Notice>
            )}
          </Section>
        </>
      )}
    </div>
  );
}
