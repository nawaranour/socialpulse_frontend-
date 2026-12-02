import { Link } from "react-router-dom";

// ====== DONNÉES D'EXEMPLE ======
// Elles seront remplacées par la réponse de l'API FastAPI.
const summary = {
  updated: "il y a 12 minutes",
  period: "Mars – Juin 2024",
};

const metrics = [
  {
    label: "Vues moyennes",
    icon: "visibility",
    color: "text-primary",
    glow: "bg-primary/5",
    value: "24 500",
    note: "+14,2 % vs trimestre passé",
    noteIcon: "trending_up",
  },
  {
    label: "Taux d'engagement moyen",
    icon: "favorite",
    color: "text-tertiary",
    glow: "bg-tertiary-container/5",
    value: "4,8 %",
    note: "Sur l'ensemble de vos publications",
    noteIcon: "star",
  },
  {
    label: "Meilleur format",
    icon: "view_carousel",
    color: "text-secondary",
    glow: "bg-secondary/5",
    value: "Carrousel",
    small: true,
    note: "Le plus d'engagement par publication",
  },
  {
    label: "Fréquence idéale",
    icon: "calendar_today",
    color: "text-primary-container",
    glow: "bg-primary/5",
    value: "3x / semaine",
    small: true,
    note: "Rythme de publication optimal",
  },
];

// Points mis en évidence sur la courbe (coordonnées dans un repère 700 x 220)
const chartDots = [
  { x: 220, y: 100, border: "border-primary" },
  { x: 440, y: 60, border: "border-primary-container" },
  { x: 700, y: 30, border: "border-tertiary-container", big: true },
];
const chartLabels = ["01 Mars", "25 Mars", "15 Avril", "05 Mai", "28 Mai", "20 Juin"];

const featured = {
  type: "Carrousel 5 slides",
  title: "Collection Éco-Printemps",
  stats: "61 200 lectures · 8,4 % d'engagement",
  comments: 842,
  saves: 1910,
};

const sentiment = {
  mentions: 18450,
  parts: [
    { label: "Positif", percent: 72, bar: "bg-primary-container", text: "Commentaires favorables" },
    { label: "Neutre", percent: 22, bar: "bg-surface-container-highest", text: "Questions et remarques factuelles" },
    { label: "Négatif", percent: 6, bar: "bg-tertiary", text: "Critiques et mécontentements" },
  ],
};

const tips = [
  {
    icon: "schedule",
    color: "text-primary",
    label: "Meilleur moment pour publier",
    title: "Mercredi et dimanche",
    text: "Vos pics d'audience se concentrent entre 18h et 20h.",
    foot: "Calculé sur 450 publications",
    footIcon: "check_circle",
  },
  {
    icon: "tag",
    color: "text-tertiary",
    label: "Effet des hashtags",
    title: "+38 % de réactions",
    text: "Vos carrousels avec 3 à 5 hashtags ciblés obtiennent plus de réactions que ceux qui en ont davantage.",
    foot: "Écart mesuré sur vos publications",
    footIcon: "bolt",
  },
  {
    icon: "short_text",
    color: "text-secondary",
    label: "Longueur du texte",
    title: "Moins de 150 caractères",
    text: "Vos descriptions courtes obtiennent plus d'engagement que les longues.",
    foot: "Calculé sur vos meilleures publications",
    footIcon: "speed",
  },
];

const fmt = (n) => n.toLocaleString("fr-FR");

export default function Dashboard() {
  return (
    <div className="w-full flex flex-col py-space-lg">
      {/* ============ ONGLETS ============ */}
      <div className="flex flex-wrap items-center gap-space-md mb-space-xl">
        <nav className="flex items-center gap-space-xs bg-surface-container-low p-1 rounded-full" aria-label="Sections de l'analyse">
          <span
            aria-current="page"
            className="flex items-center gap-space-xs px-5 py-2.5 rounded-full bg-surface-container-lowest text-on-surface font-label-inline text-label-inline shadow-sm"
          >
            <span className="w-2 h-2 rounded-full bg-primary"></span>
            Résumé
          </span>
          <Link
            to="/recommandations"
            className="flex items-center gap-space-xs px-5 py-2.5 rounded-full text-on-surface-variant font-label-inline text-label-inline hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">science</span>
            Tester une publication
          </Link>
        </nav>
        <p className="hidden md:flex items-center gap-space-sm text-on-surface-variant font-body-sm text-body-sm">
          <span className="material-symbols-outlined text-[16px] text-primary">auto_awesome</span>
          Dernière mise à jour : {summary.updated}
        </p>
      </div>

      {/* ============ 4 CHIFFRES CLÉS ============ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter mb-space-xl">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="relative bg-surface-container-lowest p-space-lg rounded shadow-sm flex flex-col justify-between overflow-hidden"
          >
            <div className="flex items-start justify-between gap-space-sm mb-space-md">
              <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">{m.label}</span>
              <div className={`w-8 h-8 shrink-0 rounded-full bg-surface-container-low flex items-center justify-center ${m.color}`}>
                <span className="material-symbols-outlined text-[18px]">{m.icon}</span>
              </div>
            </div>
            <div>
              <div
                className={`${
                  m.small ? "font-headline-metric-md text-headline-metric-md" : "font-headline-metric-lg text-headline-metric-lg"
                } text-on-surface font-light tracking-tight`}
              >
                {m.value}
              </div>
              <div className={`flex items-center gap-space-xs mt-space-xs ${m.noteIcon ? m.color : "text-on-surface-variant"} font-label-inline text-label-inline`}>
                {m.noteIcon && <span className="material-symbols-outlined text-[16px]">{m.noteIcon}</span>}
                <span>{m.note}</span>
              </div>
            </div>
            <div className={`absolute -right-4 -bottom-4 w-20 h-20 ${m.glow} rounded-full blur-xl pointer-events-none`}></div>
          </div>
        ))}
      </div>

      {/* ============ COURBE + PUBLICATION VEDETTE ============ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter mb-space-xl items-stretch">
        {/* Courbe d'évolution */}
        <div className="lg:col-span-8 bg-surface-container-lowest p-space-lg rounded shadow-sm flex flex-col">
          <div className="flex flex-wrap items-start justify-between gap-space-sm mb-space-md">
            <div>
              <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">Évolution dans le temps</span>
              <h2 className="font-headline-md text-headline-md text-on-surface font-light mt-0.5">Évolution du taux d'engagement</h2>
            </div>
            <div className="flex items-center gap-space-xs bg-surface-container-low px-3 py-1 rounded-full text-on-surface-variant font-label-inline text-label-inline">
              <span className="w-2 h-2 rounded-full bg-primary"></span>
              {summary.period}
            </div>
          </div>

          <div className="relative w-full h-64 my-space-sm">
            <svg
              role="img"
              aria-label="Courbe d'évolution du taux d'engagement, en hausse sur la période"
              className="w-full h-full overflow-visible"
              preserveAspectRatio="none"
              viewBox="0 0 700 220"
            >
              <defs>
                <linearGradient id="curveGradient" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0%" stopColor="#b7004f" />
                  <stop offset="50%" stopColor="#da2a67" />
                  <stop offset="100%" stopColor="#c35110" />
                </linearGradient>
                <linearGradient id="areaGradient" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#da2a67" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#da2a67" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Lignes de repère */}
              {[40, 110, 180].map((y) => (
                <line
                  key={y}
                  x1="0"
                  x2="700"
                  y1={y}
                  y2={y}
                  strokeWidth="1"
                  strokeDasharray="4,4"
                  vectorEffect="non-scaling-stroke"
                  className="stroke-surface-container-high"
                />
              ))}

              {/* Zone sous la courbe */}
              <path
                d="M 0 160 C 90 155, 140 130, 220 100 C 300 70, 360 85, 440 60 C 520 35, 600 50, 700 30 L 700 220 L 0 220 Z"
                fill="url(#areaGradient)"
              />
              {/* Courbe */}
              <path
                d="M 0 160 C 90 155, 140 130, 220 100 C 300 70, 360 85, 440 60 C 520 35, 600 50, 700 30"
                fill="none"
                stroke="url(#curveGradient)"
                strokeLinecap="round"
                strokeWidth="3"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {/* Points : en HTML pour rester bien ronds quand le graphique s'étire */}
            {chartDots.map((d) => (
              <span
                key={d.x}
                aria-hidden="true"
                style={{ left: `${(d.x / 700) * 100}%`, top: `${(d.y / 220) * 100}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-surface-container-lowest border-2 ${d.border} ${
                  d.big ? "w-3.5 h-3.5" : "w-3 h-3"
                }`}
              ></span>
            ))}
          </div>

          <div className="flex items-center justify-between pt-space-xs text-on-surface-variant font-label-uppercase text-label-uppercase">
            {chartLabels.map((l, i) => (
              <span key={l} className={i === chartLabels.length - 1 ? "text-primary font-bold" : ""}>
                {l}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-space-sm bg-surface-bright p-space-sm rounded mt-space-md">
            <span className="material-symbols-outlined text-[18px] text-tertiary">flare</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              Pic d'engagement observé lors des séries thématiques de mai.
            </span>
          </div>
        </div>

        {/* Publication vedette */}
        <div className="lg:col-span-4 bg-surface-container-lowest p-space-lg rounded shadow-sm flex flex-col justify-between">
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">Meilleure publication</span>
            <h3 className="font-headline-md text-headline-md text-on-surface font-light">Publication vedette</h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-xs">
              La publication qui a généré le plus de partages.
            </p>
          </div>

          <div className="my-space-md bg-surface-container-low p-space-md rounded flex items-center gap-space-md">
            <div className="p-[2px] rounded-full bg-gradient-to-tr from-[#c9145a] via-[#e1306c] to-[#e8503a] shrink-0">
              <div className="w-14 h-14 rounded-full bg-surface-container-lowest flex items-center justify-center">
                <span className="material-symbols-outlined text-primary text-[26px]">view_carousel</span>
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <span className="font-label-uppercase text-label-uppercase text-primary">{featured.type}</span>
              <div className="font-body-md text-body-md text-on-surface font-medium truncate">{featured.title}</div>
              <div className="font-body-sm text-body-sm text-on-surface-variant">{featured.stats}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-space-sm text-on-surface-variant font-body-sm text-body-sm">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">forum</span>
              {fmt(featured.comments)} commentaires
            </span>
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">bookmark</span>
              {fmt(featured.saves)} enregistrements
            </span>
          </div>
        </div>
      </div>

      {/* ============ SENTIMENT ============ */}
      <div className="bg-surface-container-lowest p-space-lg rounded shadow-sm mb-space-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm mb-space-md">
          <div>
            <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">Analyse de sentiment</span>
            <h2 className="font-headline-md text-headline-md text-on-surface font-light mt-0.5">Répartition du sentiment global</h2>
          </div>
          <span className="self-start font-label-inline text-label-inline text-on-surface-variant bg-surface-container px-3 py-1 rounded-full">
            {fmt(sentiment.mentions)} commentaires analysés
          </span>
        </div>

        <div
          role="img"
          aria-label={sentiment.parts.map((p) => `${p.percent} % ${p.label}`).join(", ")}
          className="w-full h-4 rounded-full overflow-hidden flex bg-surface-container-high my-space-md"
        >
          {sentiment.parts.map((p) => (
            <div key={p.label} className={`h-full ${p.bar}`} style={{ width: `${p.percent}%` }} title={`${p.percent} % ${p.label}`}></div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md pt-space-xs">
          {sentiment.parts.map((p) => (
            <div key={p.label} className="flex items-center gap-space-sm">
              <span className={`w-3 h-3 rounded-full shrink-0 ${p.bar}`}></span>
              <div className="flex flex-col">
                <span className="font-label-inline text-label-inline text-on-surface font-semibold">
                  {p.percent} % {p.label}
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">{p.text}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ============ CE QUI MARCHE CHEZ VOUS ============ */}
      <div className="mb-space-lg">
        <div className="flex items-center gap-space-sm mb-space-md">
          <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-[18px]">lightbulb</span>
          </div>
          <h2 className="font-headline-lg text-headline-lg text-on-surface font-light">Ce qui marche chez vous</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
          {tips.map((t) => (
            <div key={t.label} className="bg-surface-container-lowest p-space-lg rounded shadow-sm flex flex-col justify-between">
              <div>
                <div className={`w-10 h-10 rounded-full bg-surface-container-low flex items-center justify-center ${t.color} mb-space-md`}>
                  <span className="material-symbols-outlined text-[20px]">{t.icon}</span>
                </div>
                <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">{t.label}</span>
                <h3 className="font-headline-md text-headline-md text-on-surface font-light mt-space-xs mb-space-sm">{t.title}</h3>
                <p className="font-body-md text-body-md text-on-surface-variant">{t.text}</p>
              </div>
              <div className={`mt-space-lg pt-space-sm flex items-center gap-space-xs ${t.color} font-label-inline text-label-inline`}>
                <span className="material-symbols-outlined text-[16px]">{t.footIcon}</span>
                <span>{t.foot}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="font-body-sm text-body-sm text-on-surface-variant">Exemple illustratif : chiffres fictifs.</p>
    </div>
  );
}