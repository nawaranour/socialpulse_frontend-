import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import useCurrentAnalysis from "../hooks/useCurrentAnalysis";
import { analysesApi, errorMessage } from "../api/client";
import AnalysisPicker from "../components/common/AnalysisPicker";
import { ErrorState, Loader, NoAnalysis, Notice } from "../components/common/States";
import { fileDate, mediaLabel, num, pct, relative, shortDate, signedPct } from "../utils/format";

const SENTIMENT = {
  positive: { label: "Positif", bar: "bg-primary-container", text: "Score de sentiment ≥ 0,05" },
  neutral: { label: "Neutre", bar: "bg-surface-container-highest", text: "Score entre -0,05 et 0,05" },
  negative: { label: "Négatif", bar: "bg-tertiary", text: "Score ≤ -0,05" },
};

function Card({ className = "", children }) {
  return <div className={`bg-surface-container-lowest p-space-lg rounded shadow-sm ${className}`}>{children}</div>;
}

function MetricTile({ label, icon, color, value, note, small }) {
  return (
    <Card className="relative flex flex-col justify-between overflow-hidden">
      <div className="flex items-start justify-between gap-space-sm mb-space-md">
        <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">{label}</span>
        <div className={`w-8 h-8 shrink-0 rounded-full bg-surface-container-low flex items-center justify-center ${color}`}>
          <span className="material-symbols-outlined text-[18px]">{icon}</span>
        </div>
      </div>
      <div>
        <div className={`${small ? "font-headline-metric-md text-headline-metric-md" : "font-headline-metric-lg text-headline-metric-lg"} text-on-surface font-light tracking-tight`}>
          {value}
        </div>
        <div className="mt-space-xs text-on-surface-variant font-label-inline text-label-inline">{note}</div>
      </div>
    </Card>
  );
}

function TipCard({ icon, color, label, title, text, foot }) {
  return (
    <Card className="flex flex-col justify-between">
      <div>
        <div className={`w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center ${color} mb-space-md`}>
          <span className="material-symbols-outlined text-[20px]">{icon}</span>
        </div>
        <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">{label}</span>
        <h3 className="font-headline-md text-headline-md text-on-surface font-light mt-space-xs mb-space-sm">{title}</h3>
        <p className="font-body-md text-body-md text-on-surface-variant">{text}</p>
      </div>
      {foot && <div className={`mt-space-lg pt-space-sm ${color} font-label-inline text-label-inline`}>{foot}</div>}
    </Card>
  );
}

export default function Dashboard() {
  const { loading, error, analyses, analysis, select } = useCurrentAnalysis();
  const [platform, setPlatform] = useState("");
  const [granularity, setGranularity] = useState("week");
  const [dash, setDash] = useState(null);
  const [series, setSeries] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [seriesError, setSeriesError] = useState("");

  const id = analysis?.id;

  useEffect(() => {
    if (!id) return;
    let stale = false; // réponse arrivée après un changement d'analyse ou de plateforme : ignorée
    setDash(null);
    setLoadError("");
    analysesApi.dashboard(id, platform)
      .then((d) => !stale && setDash(d))
      .catch((err) => !stale && setLoadError(errorMessage(err)));
    return () => { stale = true; };
  }, [id, platform]);

  useEffect(() => {
    if (!id) return;
    let stale = false;
    setSeries(null);
    setSeriesError("");
    analysesApi.timeseries(id, granularity, platform)
      .then((s) => !stale && setSeries(s))
      .catch((err) => !stale && setSeriesError(errorMessage(err)));
    return () => { stale = true; };
  }, [id, granularity, platform]);

  if (loading) return <Loader label="Chargement de vos analyses…" />;
  if (error) return <div className="py-space-lg"><ErrorState message={error} /></div>;
  if (!analysis) return <div className="py-space-lg"><NoAnalysis /></div>;

  const isRate = dash?.metric?.target === "engagement_rate";
  const metricName = isRate ? "taux d'engagement" : "interactions";
  const fmtTarget = (v) => (isRate ? pct(v, 2) : num(v));

  return (
    <div className="w-full flex flex-col py-space-lg">
      {/* ============ ONGLETS + SÉLECTEURS ============ */}
      <div className="flex flex-wrap items-center gap-space-md mb-space-xl">
        <nav className="flex items-center gap-space-xs bg-surface-container-low p-1 rounded-full" aria-label="Sections de l'analyse">
          <span aria-current="page" className="flex items-center gap-space-xs px-5 py-2.5 rounded-full bg-surface-container-lowest text-on-surface font-label-inline text-label-inline shadow-sm">
            <span className="w-2 h-2 rounded-full bg-primary"></span>
            Résumé
          </span>
          <Link to={`/recommandations?analyse=${id}`} className="flex items-center gap-space-xs px-5 py-2.5 rounded-full text-on-surface-variant font-label-inline text-label-inline hover:text-on-surface transition-colors">
            <span className="material-symbols-outlined text-[18px]">science</span>
            Tester une publication
          </Link>
        </nav>
        <AnalysisPicker analyses={analyses} value={id} onChange={(v) => { setPlatform(""); select(v); }} />
        {dash?.platforms?.length > 1 && (
          <label className="flex items-center gap-space-xs font-label-inline text-label-inline text-on-surface-variant">
            <span className="material-symbols-outlined text-[18px]">hub</span>
            <span className="sr-only">Plateforme</span>
            <select value={platform} onChange={(e) => setPlatform(e.target.value)} className="bg-surface-container-low text-on-surface px-3 py-1.5 rounded-full focus:outline-none cursor-pointer">
              <option value="">Toutes les plateformes</option>
              {dash.platforms.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </label>
        )}
        <Link to={`/analyses/nettoyage?analyse=${id}`} className="flex items-center gap-space-xs font-label-inline text-label-inline text-on-surface-variant hover:text-on-surface transition-colors">
          <span className="material-symbols-outlined text-[18px]">cleaning_services</span>
          Voir le rapport de nettoyage
        </Link>
        {dash && (
          <p className="hidden md:flex items-center gap-space-sm text-on-surface-variant font-body-sm text-body-sm">
            <span className="material-symbols-outlined text-[16px] text-primary">auto_awesome</span>
            Analyse calculée {relative(dash.updated_at)}
          </p>
        )}
      </div>

      {loadError && <ErrorState message={loadError} />}
      {!dash && !loadError && <Loader label="Calcul du tableau de bord…" />}

      {dash && (
        <>
          {/* ============ 4 CHIFFRES CLÉS ============ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter mb-space-xl">
            <MetricTile
              label="Vues moyennes"
              icon="visibility"
              color="text-primary"
              value={num(dash.overview.avg_views)}
              note={dash.comparison.available && dash.comparison.views_change_pct != null
                ? `${signedPct(dash.comparison.views_change_pct)} vs les 90 jours précédents`
                : dash.overview.avg_views == null ? "Pas de colonne Vues dans le fichier" : dash.comparison.reason}
            />
            <MetricTile
              label={isRate ? "Taux d'engagement moyen" : "Interactions moyennes"}
              icon="favorite"
              color="text-tertiary"
              value={isRate ? pct(dash.overview.avg_engagement_rate, 2) : num(dash.overview.avg_interactions)}
              note={`Sur ${num(dash.overview.posts)} publications`}
            />
            <MetricTile
              label="Meilleur format"
              icon="view_carousel"
              color="text-secondary"
              small
              value={dash.best_format.value ? mediaLabel(dash.best_format.value) : "—"}
              note={dash.best_format.value
                ? `${fmtTarget(dash.best_format.mean)} en moyenne (${num(dash.best_format.posts)} posts)`
                : dash.best_format.reason}
            />
            <MetricTile
              label="Fréquence idéale"
              icon="calendar_today"
              color="text-primary-container"
              small
              value={dash.frequency.posts_per_week ? dash.frequency.label : "—"}
              note={dash.frequency.posts_per_week
                ? `Meilleur ${metricName} moyen (${num(dash.frequency.weeks)} semaines)`
                : `${dash.frequency.reason}${dash.frequency.observed_posts_per_week ? ` Rythme actuel : ${num(dash.frequency.observed_posts_per_week)} / semaine.` : ""}`}
            />
          </div>

          {/* ============ COURBE + PUBLICATION VEDETTE ============ */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter mb-space-xl items-stretch">
            <Card className="lg:col-span-8 flex flex-col">
              <div className="flex flex-wrap items-start justify-between gap-space-sm mb-space-md">
                <div>
                  <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">Évolution dans le temps</span>
                  <h2 className="font-headline-md text-headline-md text-on-surface font-light mt-0.5">
                    Évolution {isRate ? "du taux d'engagement" : "des interactions"}
                  </h2>
                </div>
                <div className="flex items-center gap-space-sm">
                  <span className="bg-surface-container-low px-3 py-1 rounded-full text-on-surface-variant font-label-inline text-label-inline">
                    {fileDate(dash.overview.period_start)} – {fileDate(dash.overview.period_end)}
                  </span>
                  <div className="flex bg-surface-container-low rounded-full p-0.5" role="group" aria-label="Granularité">
                    {[["week", "Semaine"], ["month", "Mois"]].map(([v, l]) => (
                      <button key={v} type="button" aria-pressed={granularity === v} onClick={() => setGranularity(v)}
                        className={`px-3 py-1 rounded-full font-label-inline text-label-inline ${granularity === v ? "bg-surface-container-lowest text-on-surface shadow-sm" : "text-on-surface-variant"}`}>
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="w-full h-64" role="img" aria-label={`Évolution ${isRate ? "du taux d'engagement" : "des interactions"}`}>
                {series?.points?.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={series.points.map((p) => ({ ...p, value: isRate ? p.engagement_rate : p.interactions }))}>
                      <defs>
                        <linearGradient id="areaGradient" x1="0" x2="0" y1="0" y2="1">
                          <stop offset="0%" stopColor="#da2a67" stopOpacity={0.25} />
                          <stop offset="100%" stopColor="#da2a67" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="rgb(var(--surface-container-high))" />
                      <XAxis dataKey="period_start" tickFormatter={shortDate} tick={{ fontSize: 11 }} stroke="rgb(var(--on-surface-variant))" minTickGap={24} />
                      <YAxis tickFormatter={(v) => (isRate ? `${num(v, 0)} %` : num(v))} tick={{ fontSize: 11 }} stroke="rgb(var(--on-surface-variant))" width={60} />
                      <Tooltip
                        formatter={(v) => [fmtTarget(v), isRate ? "Taux moyen" : "Interactions"]}
                        labelFormatter={(l) => `${granularity === "week" ? "Semaine" : "Mois"} du ${fileDate(l)}`}
                        contentStyle={{ borderRadius: 12, border: "none", fontSize: 12 }}
                      />
                      <Area type="monotone" dataKey="value" stroke="#da2a67" strokeWidth={2.5} fill="url(#areaGradient)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : seriesError ? (
                  <ErrorState message={seriesError} />
                ) : (
                  <Loader label="Chargement de la courbe…" />
                )}
              </div>
            </Card>

            <Card className="lg:col-span-4 flex flex-col justify-between">
              <div className="flex flex-col gap-space-xs">
                <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">Meilleure publication</span>
                <h3 className="font-headline-md text-headline-md text-on-surface font-light">Publication vedette</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">Celle qui a obtenu le meilleur {metricName}.</p>
              </div>
              {dash.featured_post ? (
                <>
                  <div className="my-space-md bg-surface-container-low p-space-md rounded flex items-center gap-space-md">
                    <div className="p-[2px] rounded-full bg-gradient-to-tr from-[#c9145a] via-[#e1306c] to-[#e8503a] shrink-0">
                      <div className="w-14 h-14 rounded-full bg-surface-container-lowest flex items-center justify-center">
                        <span className="material-symbols-outlined text-primary text-[26px]">star</span>
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="font-label-uppercase text-label-uppercase text-primary">
                        {[dash.featured_post.platform, mediaLabel(dash.featured_post.media_type)].filter(Boolean).join(" · ")}
                      </span>
                      <div className="font-body-md text-body-md text-on-surface font-medium truncate">
                        {dash.featured_post.caption || dash.featured_post.topic || `Publication du ${fileDate(dash.featured_post.published_at)}`}
                      </div>
                      <div className="font-body-sm text-body-sm text-on-surface-variant">
                        {fileDate(dash.featured_post.published_at)} · {isRate ? pct(dash.featured_post.engagement_rate, 2) : num(dash.featured_post.interactions)}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-space-sm text-on-surface-variant font-body-sm text-body-sm">
                    {[["visibility", dash.featured_post.views, "vues"], ["favorite", dash.featured_post.likes, "j'aime"],
                      ["forum", dash.featured_post.comments, "commentaires"], ["share", dash.featured_post.shares, "partages"]]
                      .filter(([, v]) => v != null)
                      .map(([icon, v, l]) => (
                        <span key={l} className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px]">{icon}</span>
                          {num(v)} {l}
                        </span>
                      ))}
                  </div>
                  {dash.featured_post.permalink && (
                    <a href={dash.featured_post.permalink} target="_blank" rel="noreferrer" className="mt-space-sm font-label-inline text-label-inline text-secondary">
                      Voir la publication
                    </a>
                  )}
                </>
              ) : (
                <Notice>Aucune publication exploitable.</Notice>
              )}
            </Card>
          </div>

          {/* ============ PLATEFORMES (vue globale uniquement) ============ */}
          {!platform && dash.platform_stats?.length > 1 && (
            <Card className="mb-space-xl">
              <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">Comparaison</span>
              <h2 className="font-headline-md text-headline-md text-on-surface font-light mt-0.5 mb-space-md">Par plateforme</h2>
              <div className="flex flex-col gap-space-sm">
                {dash.platform_stats.map((p) => {
                  const max = dash.platform_stats[0].mean || 1;
                  return (
                    <button key={p.value} type="button" onClick={() => setPlatform(p.value)} className="grid grid-cols-12 items-center gap-space-sm text-left group">
                      <span className="col-span-3 font-body-md text-body-md text-on-surface group-hover:text-primary">{p.value}</span>
                      <div className="col-span-6 h-2.5 rounded-full bg-surface-container-high overflow-hidden">
                        <div className="h-full bg-primary-container" style={{ width: `${(100 * p.mean) / max}%` }} />
                      </div>
                      <span className="col-span-3 text-right font-label-inline text-label-inline text-on-surface-variant">
                        {fmtTarget(p.mean)} · {num(p.posts)} posts
                      </span>
                    </button>
                  );
                })}
              </div>
            </Card>
          )}

          {/* ============ SENTIMENT ============ */}
          <Card className="mb-space-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm mb-space-md">
              <div>
                <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">Analyse de sentiment</span>
                <h2 className="font-headline-md text-headline-md text-on-surface font-light mt-0.5">Répartition du sentiment</h2>
              </div>
              {dash.sentiment.available && (
                <span className="self-start font-label-inline text-label-inline text-on-surface-variant bg-surface-container px-3 py-1 rounded-full">
                  {num(dash.sentiment.posts)} publications · score moyen {num(dash.sentiment.mean_score, 2)}
                </span>
              )}
            </div>
            {dash.sentiment.available ? (
              <>
                <div role="img" aria-label={dash.sentiment.parts.map((p) => `${p.percent} % ${SENTIMENT[p.label].label}`).join(", ")}
                     className="w-full h-4 rounded-full overflow-hidden flex bg-surface-container-high my-space-md">
                  {dash.sentiment.parts.map((p) => (
                    <div key={p.label} className={`h-full ${SENTIMENT[p.label].bar}`} style={{ width: `${p.percent}%` }} />
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md pt-space-xs">
                  {dash.sentiment.parts.map((p) => (
                    <div key={p.label} className="flex items-center gap-space-sm">
                      <span className={`w-3 h-3 rounded-full shrink-0 ${SENTIMENT[p.label].bar}`}></span>
                      <div className="flex flex-col">
                        <span className="font-label-inline text-label-inline text-on-surface font-semibold">
                          {num(p.percent, 1)} % {SENTIMENT[p.label].label} ({num(p.posts)})
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">{SENTIMENT[p.label].text}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-space-md font-body-sm text-body-sm text-on-surface-variant">Source : {dash.sentiment.source}.</p>
              </>
            ) : (
              <Notice>{dash.sentiment.reason}</Notice>
            )}
          </Card>

          {/* ============ CE QUI MARCHE CHEZ VOUS ============ */}
          <div className="mb-space-lg">
            <div className="flex items-center gap-space-sm mb-space-md">
              <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[18px]">lightbulb</span>
              </div>
              <h2 className="font-headline-lg text-headline-lg text-on-surface font-light">Ce qui marche chez vous</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
              {dash.best_slots.length ? (
                <TipCard icon="schedule" color="text-primary" label="Meilleur moment pour publier"
                  title={dash.best_slots[0].label}
                  text={`${fmtTarget(dash.best_slots[0].mean)} en moyenne sur ce créneau. Suivants : ${dash.best_slots.slice(1, 3).map((s) => s.label).join(", ") || "—"}.`}
                  foot={`Calculé sur ${num(dash.best_slots[0].posts)} publications`} />
              ) : (
                <TipCard icon="schedule" color="text-primary" label="Meilleur moment pour publier" title="—"
                  text="Pas assez de publications par créneau (10 minimum) pour conclure." />
              )}
              <TipCard icon="tag" color="text-tertiary" label="Effet des hashtags"
                title={dash.hashtags_effect.best ? `${dash.hashtags_effect.best.bucket} hashtags` : "—"}
                text={dash.hashtags_effect.best
                  ? `${fmtTarget(dash.hashtags_effect.best.mean)} en moyenne, soit ${signedPct(dash.hashtags_effect.uplift_pct)} par rapport aux autres publications.`
                  : dash.hashtags_effect.reason}
                foot={dash.hashtags_effect.best ? `Calculé sur ${num(dash.hashtags_effect.best.posts)} publications` : null} />
              {dash.caption_length_effect.best ? (
                <TipCard icon="short_text" color="text-secondary" label="Longueur du texte"
                  title={`${dash.caption_length_effect.best.bucket} caractères`}
                  text={`${fmtTarget(dash.caption_length_effect.best.mean)} en moyenne, soit ${signedPct(dash.caption_length_effect.uplift_pct)} par rapport aux autres.`}
                  foot={`Calculé sur ${num(dash.caption_length_effect.best.posts)} publications`} />
              ) : dash.weekdays.length ? (
                <TipCard icon="event" color="text-secondary" label="Meilleur jour"
                  title={dash.weekdays[0].label}
                  text={`${fmtTarget(dash.weekdays[0].mean)} en moyenne. Le texte des publications n'étant pas dans le fichier, la longueur idéale ne peut pas être calculée.`}
                  foot={`Calculé sur ${num(dash.weekdays[0].posts)} publications`} />
              ) : (
                <TipCard icon="short_text" color="text-secondary" label="Longueur du texte" title="—" text={dash.caption_length_effect.reason} />
              )}
            </div>
          </div>

          {/* ============ MODÈLE ============ */}
          <Notice icon="model_training">
            {dash.model.status === "trained" && `Modèle prédictif entraîné sur ${num(dash.model.n_samples)} publications (${dash.model.algorithm}) : erreur moyenne de ${num(dash.model.mae, 2)} ${isRate ? "point(s)" : "interactions"}, ${num(dash.model.improvement_vs_baseline_pct, 1)} % plus précis qu'une estimation par la moyenne.`}
            {dash.model.status === "not_reliable" && `Le modèle prédictif ne fait pas mieux qu'une estimation par la moyenne sur ces données : la prédiction est désactivée pour cette analyse.`}
            {dash.model.status === "insufficient_history" && "Historique trop court pour entraîner un modèle prédictif."}
            {!dash.model.status && "Aucun modèle prédictif pour cette analyse."}
          </Notice>
        </>
      )}
    </div>
  );
}
