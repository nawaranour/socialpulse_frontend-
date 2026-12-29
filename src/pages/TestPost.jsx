import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import useCurrentAnalysis from "../hooks/useCurrentAnalysis";
import { analysesApi, errorCode, errorMessage } from "../api/client";
import AnalysisPicker from "../components/common/AnalysisPicker";
import { ErrorState, Loader, NoAnalysis, Notice } from "../components/common/States";
import { date, mediaLabel, num, pct, time, WEEKDAYS } from "../utils/format";

const TAG_RE = /#[\p{L}\p{N}_]+/gu;
// Même comptage que le serveur : hashtags uniques, ceux de la légende compris
const tagsOf = (...texts) => [...new Set(texts.flatMap((t) => t.match(TAG_RE) ?? []).map((t) => t.toLowerCase()))];
const textLength = (caption) => caption.replace(TAG_RE, "").trim().length;
const fmt = (n) => num(n, 1);

const LEVELS = {
  high: { dot: "bg-emerald-500", text: "Selon le modèle, ce post se placerait parmi vos meilleures publications passées." },
  medium: { dot: "bg-[#e8503a]", text: "Selon le modèle, ce post se placerait dans la moyenne haute de votre historique." },
  low: { dot: "bg-error", text: "Selon le modèle, ce post se placerait en dessous de la plupart de vos publications passées." },
};
const TIP_STYLE = {
  slot: ["schedule", "text-secondary"],
  format: ["view_carousel", "text-primary"],
  "tags-add": ["tag", "text-tertiary"],
  "tags-trim": ["tag", "text-tertiary"],
  "tags-weak": ["tag", "text-tertiary"],
  caption: ["short_text", "text-primary"],
  "caption-longer": ["short_text", "text-primary"],
};

const field =
  "w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded p-3.5 focus:bg-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 transition-all placeholder:text-on-surface-variant/50";
const selectCls = `${field} !py-2.5 !px-3.5 cursor-pointer`;

const only = (list) => (list?.length === 1 ? list[0] : ""); // une seule valeur possible : déjà choisie

// Contrôle avant envoi : un message par champ (le serveur refait les mêmes contrôles)
function validate(form, choices) {
  const errors = {};
  if (choices.platform && !form.platform) errors.platform = "Choisissez une plateforme.";
  if (choices.media_type && !form.media_type) errors.media_type = "Choisissez un format.";
  if (choices.topic && !form.topic) errors.topic = "Choisissez un thème.";
  if (form.weekday === "") errors.weekday = "Choisissez un jour.";
  if (form.hour === "") errors.hour = "Choisissez une heure.";
  if (form.hashtags.trim() && !tagsOf(form.hashtags).length) errors.hashtags = "Chaque hashtag doit commencer par #.";
  else if (!form.caption.trim() && !form.hashtags.trim()) errors.caption = "Écrivez une légende ou au moins un hashtag.";
  return errors;
}

const slotText = (weekday, hour) =>
  [weekday === "" ? null : WEEKDAYS[weekday], hour === "" ? null : `${String(hour).padStart(2, "0")}h`].filter(Boolean).join(" · ");

function FieldError({ id, children }) {
  return children ? <span id={id} className="font-body-sm text-body-sm font-normal text-error">{children}</span> : null;
}

export default function TestPost() {
  const { user } = useAuth();
  const { loading, error, analyses, analysis, select } = useCurrentAnalysis();
  const id = analysis?.id;
  const [options, setOptions] = useState(null);
  const [optionsError, setOptionsError] = useState(null);
  const [form, setForm] = useState(null);
  const [result, setResult] = useState(null); // réponse de l'API + valeurs évaluées
  const [status, setStatus] = useState("idle"); // idle | loading
  const [submitError, setSubmitError] = useState("");
  const [errors, setErrors] = useState({});
  const [history, setHistory] = useState(null); // prédictions enregistrées par le serveur
  const [historyError, setHistoryError] = useState("");
  const currentId = useRef(id); // une réponse d'une autre analyse, arrivée en retard, est ignorée

  function loadHistory(analysisId) {
    return analysesApi.predictions(analysisId)
      .then((items) => { if (currentId.current === analysisId) { setHistory(items); setHistoryError(""); } })
      .catch((err) => { if (currentId.current === analysisId) setHistoryError(errorMessage(err)); });
  }

  // Options du formulaire : ce que le modèle connaît réellement (plateformes, formats, thèmes)
  useEffect(() => {
    currentId.current = id;
    if (!id) return;
    let left = false;
    setOptions(null);
    setForm(null);
    setOptionsError(null);
    setResult(null);
    setSubmitError("");
    setErrors({});
    setHistory(null);
    setStatus("idle");
    loadHistory(id);
    analysesApi
      .predictionOptions(id)
      .then((opt) => {
        if (left) return;
        setOptions(opt);
        const platform = only(opt.choices.platform);
        const media = only(platform ? opt.media_types_by_platform[platform] : opt.choices.media_type);
        setForm({ caption: "", hashtags: "", platform, media_type: media, topic: only(opt.choices.topic), weekday: "", hour: "" });
      })
      .catch((err) => !left && setOptionsError({ code: errorCode(err), message: errorMessage(err) }));
    return () => { left = true; };
  }, [id]);

  if (loading) return <Loader label="Chargement de vos analyses…" />;
  if (error) return <div className="py-space-lg"><ErrorState message={error} /></div>;
  if (!analysis) return <div className="py-space-lg"><NoAnalysis /></div>;

  const change = (changes) => {
    const next = { ...form, ...changes };
    setForm(next);
    if (Object.keys(errors).length) setErrors(validate(next, options.choices)); // l'erreur disparaît dès la correction
  };
  const update = (key) => (e) => change({ [key]: e.target.value });
  const invalid = (key) => ({ "aria-invalid": Boolean(errors[key]), "aria-describedby": errors[key] ? `erreur-${key}` : undefined });
  const mediaChoices = form?.platform && options?.media_types_by_platform[form.platform]?.length
    ? options.media_types_by_platform[form.platform]
    : options?.choices.media_type ?? [];

  async function evaluate(values) {
    const found = validate(values, options.choices);
    setErrors(found);
    setSubmitError("");
    if (Object.keys(found).length) return;
    setStatus("loading");
    try {
      const body = {
        caption: values.caption,
        hashtags: values.hashtags,
        weekday: Number(values.weekday),
        hour: Number(values.hour),
        ...(options.choices.platform ? { platform: values.platform } : {}),
        ...(options.choices.media_type ? { media_type: values.media_type } : {}),
        ...(options.choices.topic ? { topic: values.topic } : {}),
      };
      const res = await analysesApi.predict(id, body);
      if (currentId.current !== id) return;
      setResult({ ...res, values });
      loadHistory(id);
    } catch (err) {
      if (currentId.current === id) setSubmitError(errorMessage(err));
    } finally {
      if (currentId.current === id) setStatus("idle");
    }
  }

  function applyTip(tip) {
    const next = { ...form };
    if (tip.action === "bestSlot") Object.assign(next, { weekday: tip.action_value.weekday, hour: tip.action_value.hour });
    if (tip.action === "changeFormat") next.media_type = tip.action_value;
    if (tip.action === "trimTags") {
      const inCaption = tagsOf(form.caption);
      const others = tagsOf(form.hashtags).filter((t) => !inCaption.includes(t));
      next.hashtags = others.slice(0, Math.max(0, tip.action_value - inCaption.length)).join(" ");
    }
    setForm(next);
    evaluate(next);
  }

  const stale = result && form && JSON.stringify(result.values) !== JSON.stringify(form);
  const level = result ? LEVELS[result.level.key] : null;
  const delta = result && result.previous_score != null ? Math.round((result.score - result.previous_score) * 10) / 10 : null;
  const isRate = result?.target === "engagement_rate" || options?.model?.target === "engagement_rate";
  const fmtValue = (v) => (isRate ? pct(v, 2) : num(v));
  const errorUnit = isRate ? "point(s)" : "interactions";
  const withinError = result && Math.abs(result.predicted_value - result.account_average) < result.model.mae;
  const textIgnored = options && !options.features_used.includes("caption_length");
  const tagsIgnored = options && !options.features_used.includes("hashtag_count");
  const isVideo = ["video", "reel"].includes(form?.media_type);

  return (
    <div className="w-full flex flex-col py-space-lg">
      {/* ============ ONGLETS ============ */}
      <div className="flex flex-wrap items-center gap-space-md mb-space-xl">
        <nav className="flex items-center gap-space-xs p-1 bg-surface-container-low rounded-full w-fit" aria-label="Sections de l'analyse">
          <Link to={`/tableau-de-bord?analyse=${id}`} className="px-5 py-2.5 rounded-full font-label-inline text-label-inline text-on-surface-variant hover:text-on-surface transition-colors flex items-center gap-space-xs">
            <span className="material-symbols-outlined text-[18px]">analytics</span>
            Résumé
          </Link>
          <span aria-current="page" className="px-5 py-2.5 rounded-full font-label-inline text-label-inline bg-surface-container-lowest text-on-surface shadow-sm flex items-center gap-space-xs">
            <span className="material-symbols-outlined text-[18px] text-primary">science</span>
            Tester une publication
          </span>
        </nav>
        <AnalysisPicker analyses={analyses} value={id} onChange={select} />
      </div>

      {optionsError && (
        <div className="max-w-2xl flex flex-col gap-space-md">
          {optionsError.code === "MODEL_NOT_RELIABLE" && (
            <h1 className="font-headline-md text-headline-md text-on-surface font-light">Prédiction désactivée pour cette analyse</h1>
          )}
          <ErrorState message={optionsError.message} />
          {(optionsError.code === "MODEL_NOT_RELIABLE" || optionsError.code === "INSUFFICIENT_HISTORY") && (
            <Notice icon="lightbulb">
              Les statistiques de votre historique restent disponibles dans le{" "}
              <Link to={`/tableau-de-bord?analyse=${id}`} className="text-secondary font-medium">tableau de bord</Link>.
              Importez un historique plus long ou plus varié pour activer la prédiction.
            </Notice>
          )}
        </div>
      )}
      {!optionsError && !form && <Loader label="Chargement du modèle…" />}

      {form && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-space-xl items-start">
          {/* ============ COLONNE GAUCHE ============ */}
          <div className="xl:col-span-6 flex flex-col gap-space-xl">
            <form
              noValidate
              onSubmit={(e) => { e.preventDefault(); evaluate(form); }}
              className="bg-surface-container-lowest rounded-lg p-6 sm:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col gap-space-md"
            >
              <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">Votre publication</span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md">
                {options.choices.platform && (
                  <label className="flex flex-col gap-space-xs font-body-sm text-body-sm font-medium text-on-surface">
                    Plateforme
                    <select value={form.platform} className={selectCls} {...invalid("platform")}
                      onChange={(e) => {
                        const platform = e.target.value;
                        const medias = options.media_types_by_platform[platform] ?? options.choices.media_type ?? [];
                        change({ platform, media_type: medias.includes(form.media_type) ? form.media_type : only(medias) });
                      }}>
                      <option value="" disabled>Choisir…</option>
                      {options.choices.platform.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                    <FieldError id="erreur-platform">{errors.platform}</FieldError>
                  </label>
                )}
                {options.choices.media_type && (
                  <label className="flex flex-col gap-space-xs font-body-sm text-body-sm font-medium text-on-surface">
                    Format
                    <select value={form.media_type} onChange={update("media_type")} className={selectCls} {...invalid("media_type")}>
                      <option value="" disabled>Choisir…</option>
                      {mediaChoices.map((m) => <option key={m} value={m}>{mediaLabel(m)}</option>)}
                    </select>
                    <FieldError id="erreur-media_type">{errors.media_type}</FieldError>
                  </label>
                )}
                {options.choices.topic && (
                  <label className="flex flex-col gap-space-xs font-body-sm text-body-sm font-medium text-on-surface sm:col-span-2">
                    Thème
                    <select value={form.topic} onChange={update("topic")} className={selectCls} {...invalid("topic")}>
                      <option value="" disabled>Choisir…</option>
                      {options.choices.topic.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <FieldError id="erreur-topic">{errors.topic}</FieldError>
                  </label>
                )}
              </div>

              <div className="flex flex-col gap-space-xs">
                <label htmlFor="caption" className="font-body-sm text-body-sm font-medium text-on-surface flex justify-between">
                  <span>Description / légende</span>
                  <span className="font-normal text-on-surface-variant">{textLength(form.caption)} car.</span>
                </label>
                <textarea id="caption" rows={4} maxLength={2200} value={form.caption} onChange={update("caption")} {...invalid("caption")}
                  placeholder="Écrivez le texte de votre publication…" className={`${field} resize-none`} />
                <FieldError id="erreur-caption">{errors.caption}</FieldError>
                {textIgnored && (
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Votre fichier ne contient pas les légendes : la longueur du texte n'influence pas cette prédiction.
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-space-xs">
                <label htmlFor="hashtags" className="font-body-sm text-body-sm font-medium text-on-surface flex justify-between">
                  <span>Hashtags</span>
                  <span className="text-on-surface-variant font-normal">{tagsOf(form.caption, form.hashtags).length} détecté(s)</span>
                </label>
                <input id="hashtags" type="text" maxLength={1000} value={form.hashtags} onChange={update("hashtags")} {...invalid("hashtags")}
                  placeholder="#design #tendance #atelier" className={field} />
                <FieldError id="erreur-hashtags">{errors.hashtags}</FieldError>
                {tagsIgnored && (
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Vos publications ne permettent pas de comparer les hashtags : ils n'influencent pas cette prédiction.
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-space-md">
                <label className="flex flex-col gap-space-xs font-body-sm text-body-sm font-medium text-on-surface">
                  Jour prévu
                  <select value={form.weekday} onChange={update("weekday")} className={selectCls} {...invalid("weekday")}>
                    <option value="" disabled>Choisir…</option>
                    {WEEKDAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
                  </select>
                  <FieldError id="erreur-weekday">{errors.weekday}</FieldError>
                </label>
                <label className="flex flex-col gap-space-xs font-body-sm text-body-sm font-medium text-on-surface">
                  Heure prévue
                  <select value={form.hour} onChange={update("hour")} className={selectCls} {...invalid("hour")}>
                    <option value="" disabled>Choisir…</option>
                    {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{String(h).padStart(2, "0")}h</option>)}
                  </select>
                  <FieldError id="erreur-hour">{errors.hour}</FieldError>
                </label>
              </div>
              {options.best_slots.length > 0 && (
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Meilleurs créneaux de votre historique : {options.best_slots.slice(0, 3).map((s) => s.label).join(", ")}.
                </p>
              )}

              {submitError && <ErrorState message={submitError} />}

              <button type="submit" disabled={status === "loading"}
                className="mt-space-xs w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#e1306c] via-[#e8503a] to-[#ee6a22] text-white font-body-md text-body-md tracking-wide font-medium shadow-[0_10px_25px_-5px_rgba(225,48,108,0.35)] hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-space-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none">
                {status === "loading" ? (
                  <>
                    <span className="material-symbols-outlined text-[20px] animate-spin motion-reduce:animate-none">progress_activity</span>
                    <span>Évaluation en cours…</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[20px]">bolt</span>
                    <span>{result ? "Réévaluer le potentiel" : "Évaluer le potentiel"}</span>
                  </>
                )}
              </button>
            </form>

            {/* Aperçu en direct */}
            <div className="bg-surface-container-lowest rounded-lg p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col gap-space-md">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary text-[18px]">visibility</span>
                <span className="font-label-uppercase text-label-uppercase text-on-surface">Aperçu</span>
              </div>
              <div className="max-w-[420px] mx-auto w-full bg-surface-container-lowest border border-outline-variant/40 rounded-2xl overflow-hidden">
                <div className="p-3.5 flex items-center gap-space-sm">
                  <div className="p-[2px] rounded-full bg-gradient-to-tr from-[#c9145a] via-[#e1306c] to-[#e8503a]">
                    <div className="w-8 h-8 rounded-full bg-surface-container-lowest flex items-center justify-center">
                      <span className="material-symbols-outlined text-[18px] text-primary">person</span>
                    </div>
                  </div>
                  <span className="font-body-sm text-body-sm font-semibold text-on-surface">{user?.full_name}</span>
                  <span className="ml-auto font-body-sm text-body-sm text-on-surface-variant">
                    {[form.platform, slotText(form.weekday, form.hour)].filter(Boolean).join(" · ")}
                  </span>
                </div>
                <div className="relative w-full aspect-square bg-surface-container-low flex flex-col items-center justify-center gap-1 text-on-surface-variant">
                  <span className="material-symbols-outlined text-[40px]">{isVideo ? "videocam" : "image"}</span>
                  <span className="font-body-sm text-body-sm">{form.media_type ? mediaLabel(form.media_type) : ""}</span>
                </div>
                <div className="p-3.5 flex flex-col gap-2">
                  <div className="font-body-sm text-body-sm text-on-surface leading-snug break-words">
                    <span className="font-semibold mr-1.5">{user?.full_name}</span>
                    {form.caption.trim() ? <span className="text-on-surface-variant">{form.caption}</span>
                      : <span className="text-on-surface-variant/60">Votre texte apparaîtra ici…</span>}
                    {form.hashtags.trim() && <div className="text-secondary font-medium pt-1">{form.hashtags}</div>}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ============ COLONNE DROITE ============ */}
          <div className="xl:col-span-6 flex flex-col gap-space-lg" aria-live="polite">
            {!result ? (
              <div className="bg-surface-container-lowest rounded-lg p-7 sm:p-9 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col items-center text-center gap-space-md">
                <div className="w-16 h-16 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant">
                  <span className="material-symbols-outlined text-[32px]">science</span>
                </div>
                <h2 className="font-headline-md text-headline-md text-on-surface font-light">Testez avant de publier</h2>
                <p className="font-body-md text-body-md text-on-surface-variant max-w-sm">
                  Décrivez votre publication, puis cliquez sur « Évaluer le potentiel » pour obtenir une prédiction et des conseils.
                </p>
              </div>
            ) : (
              <div className="bg-surface-container-lowest rounded-lg p-7 sm:p-9 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col gap-space-lg">
                <div className="flex items-center gap-space-sm">
                  <span className={`w-2.5 h-2.5 rounded-full ${level.dot}`}></span>
                  <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">Verdict</span>
                </div>

                {stale && (
                  <div role="status" className="flex items-start gap-space-sm p-space-sm rounded bg-surface-container text-on-surface-variant font-body-sm text-body-sm">
                    <span className="material-symbols-outlined text-[18px]">info</span>
                    Vous avez modifié la publication. Cliquez sur « Réévaluer le potentiel » pour mettre à jour le verdict.
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-lg bg-surface-container-low rounded-2xl p-6 sm:p-7">
                  <div className="flex flex-col gap-1.5">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-lowest shadow-[0_1px_3px_rgba(0,0,0,0.04)] w-fit">
                      <span className={`w-2.5 h-2.5 rounded-full ${level.dot}`}></span>
                      <span className="font-headline-md text-[16px] leading-tight font-medium text-on-surface">Potentiel estimé : {result.level.label}</span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant pt-1 max-w-xs">{level.text}</p>
                    <p className="font-body-sm text-body-sm text-on-surface">
                      {isRate ? "Taux estimé" : "Interactions estimées"} : <strong>{fmtValue(result.predicted_value)}</strong>{" "}
                      <span className="text-on-surface-variant">vs moyenne {result.average_scope} {fmtValue(result.account_average)}</span>
                    </p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant max-w-xs">
                      Erreur moyenne du modèle : ± {num(result.model.mae, 2)} {errorUnit}.
                      {withinError && " L'écart avec votre moyenne est plus petit que cette erreur : c'est une tendance, pas un résultat sûr."}
                    </p>
                  </div>
                  <div className="flex items-baseline gap-1.5 self-start sm:self-auto shrink-0 whitespace-nowrap">
                    <span className="font-headline-metric-lg text-headline-metric-lg text-on-surface font-light tracking-tighter">{fmt(result.score)}</span>
                    <span className="font-headline-md text-headline-md text-on-surface-variant font-light">/ 10</span>
                  </div>
                </div>

                {delta !== null && delta !== 0 && (
                  <div className="flex flex-wrap items-center gap-2 p-space-md rounded bg-surface-container-low font-body-sm text-body-sm">
                    <span className="material-symbols-outlined text-primary text-[20px]">insights</span>
                    <span className="text-on-surface-variant">Score précédent : <strong className="text-on-surface">{fmt(result.previous_score)} / 10</strong></span>
                    <span className="text-on-surface-variant">→</span>
                    <span className="font-semibold text-primary">Nouveau score : {fmt(result.score)} / 10</span>
                    <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-label-inline text-[11px] font-bold">
                      {delta > 0 ? "+" : ""}{fmt(delta)} pt
                    </span>
                  </div>
                )}

                {/* Conseils */}
                <div className="flex flex-col gap-space-md">
                  <div className="flex items-center justify-between">
                    <h2 className="font-headline-md text-[18px] text-on-surface font-medium">Conseils pour améliorer</h2>
                    <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">
                      {result.tips.length} conseil{result.tips.length > 1 ? "s" : ""}
                    </span>
                  </div>
                  {result.tips.length === 0 ? (
                    <div className="flex items-center gap-space-sm p-space-md rounded bg-surface-container-low text-on-surface-variant font-body-md text-body-md">
                      <span className="material-symbols-outlined text-[20px] text-emerald-600">check_circle</span>
                      Aucune modification testée n'améliore nettement la note de cette publication.
                    </div>
                  ) : (
                    <ul className="flex flex-col gap-space-sm">
                      {result.tips.map((t) => {
                        const [icon, color] = TIP_STYLE[t.id] || ["lightbulb", "text-primary"];
                        const canApply = t.action && !(t.action === "changeFormat" && !mediaChoices.includes(t.action_value));
                        return (
                          <li key={t.id} className="p-4 rounded-xl bg-surface-container-low flex items-start justify-between gap-space-md">
                            <div className="flex items-start gap-3.5 min-w-0">
                              <div className={`w-8 h-8 shrink-0 rounded-full bg-surface-container-lowest flex items-center justify-center ${color} mt-0.5 shadow-sm`}>
                                <span className="material-symbols-outlined text-[18px]">{icon}</span>
                              </div>
                              <div className="flex flex-col gap-1">
                                <span className="font-body-md text-body-md font-semibold text-on-surface">
                                  {t.id === "format" ? `Essayer le format « ${mediaLabel(t.action_value)} »` : t.title}
                                </span>
                                <span className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{t.text}</span>
                                {canApply && (
                                  <button type="button" onClick={() => applyTip(t)} disabled={status === "loading"}
                                    className="self-start mt-1 font-label-inline text-label-inline text-secondary hover:text-on-secondary-fixed-variant transition-colors disabled:opacity-50">
                                    Appliquer ce conseil
                                  </button>
                                )}
                              </div>
                            </div>
                            {t.gain != null && (
                              <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-label-inline text-[12px] whitespace-nowrap self-start">
                                <span className="material-symbols-outlined text-[14px]">trending_up</span>+{fmt(t.gain)} pt
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  {result.tips.length > 0 && (
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Conseils calculés à partir de votre historique. Les gains sont des estimations du modèle, pas des garanties.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Historique enregistré par le serveur */}
            <div className="bg-surface-container-lowest rounded-lg p-6 sm:p-7 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col gap-space-md">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary text-[18px]">history</span>
                <h2 className="font-label-uppercase text-label-uppercase text-on-surface">Dernières prédictions</h2>
              </div>
              {historyError ? <ErrorState message={historyError} onRetry={() => loadHistory(id)} />
                : !history ? <Loader label="Chargement de l'historique…" />
                : history.length === 0 ? (
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Aucune prédiction enregistrée pour cette analyse.</p>
                ) : (
                  <ul aria-label="Dernières prédictions" className="flex flex-col gap-space-sm max-h-80 overflow-y-auto">
                    {history.map((p) => (
                      <li key={p.id} className="p-3.5 rounded-xl bg-surface-container-low flex items-start justify-between gap-space-md">
                        <div className="flex flex-col min-w-0">
                          <span className="font-body-sm text-body-sm font-medium text-on-surface truncate">
                            {p.input.caption || p.input.hashtags || "Sans texte"}
                          </span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">
                            {[p.input.platform, p.input.media_type && mediaLabel(p.input.media_type), p.input.topic, slotText(p.input.weekday, p.input.hour)].filter(Boolean).join(" · ")}
                          </span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">Testée le {date(p.created_at)} à {time(p.created_at)}</span>
                        </div>
                        <div className="flex flex-col items-end shrink-0">
                          <span className="font-body-md text-body-md font-medium text-on-surface">{fmt(p.score)} / 10</span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">{fmtValue(p.predicted_value)} estimé</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
            </div>

            <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex items-center gap-space-md">
              <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center shrink-0 text-on-surface-variant">
                <span className="material-symbols-outlined text-[20px]">info</span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-snug">
                Prédiction du modèle {options.model.algorithm} entraîné sur {num(options.model.n_samples)} publications de votre historique.
                Erreur moyenne : {num(options.model.mae, 2)} {errorUnit}, soit {num(options.model.improvement_vs_baseline_pct, 1)} % plus précis
                qu'une estimation par la moyenne. Le score /10 situe la prédiction parmi vos publications passées.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
