import { useState } from "react";
import { Link } from "react-router-dom";

// ====== RÈGLES PROVISOIRES ======
// Elles remplacent le modèle de prédiction (FastAPI + scikit-learn) en attendant le back-end.
const MAX_CAPTION = 150;
const TAG_RE = /#[\p{L}\p{N}_]+/gu;

// Créneaux proposés. "best" = créneau où l'audience est la plus active (exemple cohérent avec le tableau de bord)
const slots = [
  { id: "lun-09", label: "Lundi à 09h00", bonus: 0.4 },
  { id: "mer-1230", label: "Mercredi à 12h30", bonus: 0.4 },
  { id: "mer-1830", label: "Mercredi à 18h30", bonus: 1.2, best: true },
  { id: "ven-1230", label: "Vendredi à 12h30", bonus: 0.4 },
  { id: "dim-1900", label: "Dimanche à 19h00", bonus: 1.2, best: true },
];
const BEST_SLOT_ID = "mer-1830";

const countTags = (text) => (text.match(TAG_RE) ?? []).length;
const fmt = (n) => n.toFixed(1).replace(".", ",");

function computeScore({ caption, hashtags, slot }) {
  const len = caption.trim().length;
  const tags = countTags(hashtags);
  let s = 5;
  s += len <= MAX_CAPTION ? 1.8 : len <= 300 ? 0.9 : 0.2;
  s += tags >= 3 && tags <= 5 ? 1.4 : tags > 5 ? 0.6 : tags > 0 ? 0.7 : 0;
  s += slots.find((x) => x.id === slot)?.bonus ?? 0;
  return Math.min(9.9, Math.round(s * 10) / 10);
}

function levelOf(score) {
  if (score >= 7.5) return { label: "Fort", dot: "bg-emerald-500", text: "Cette publication suit les habitudes de vos meilleures publications." };
  if (score >= 5.5) return { label: "Moyen", dot: "bg-[#e8503a]", text: "Cette publication a du potentiel, quelques ajustements peuvent l'améliorer." };
  return { label: "Faible", dot: "bg-error", text: "Cette publication s'éloigne de ce qui fonctionne chez vous." };
}

// Construit la liste des conseils à partir de ce que l'utilisateur a réellement écrit
function buildTips(values, current) {
  const len = values.caption.trim().length;
  const tags = countTags(values.hashtags);
  const slot = slots.find((s) => s.id === values.slot);
  const gainOf = (patch) => Math.round((computeScore({ ...values, ...patch }) - current) * 10) / 10;
  const tips = [];

  if (len > MAX_CAPTION) {
    tips.push({
      id: "caption",
      icon: "short_text",
      color: "text-primary",
      title: "Raccourcir la description",
      text: `Votre texte fait ${len} caractères. Vos meilleures publications en ont moins de ${MAX_CAPTION}.`,
      gain: gainOf({ caption: "x".repeat(MAX_CAPTION) }),
    });
  }
  if (tags < 3) {
    tips.push({
      id: "tags-add",
      icon: "tag",
      color: "text-tertiary",
      title: tags === 0 ? "Ajouter des hashtags ciblés" : "Ajouter quelques hashtags ciblés",
      text: `Vous en avez ${tags}. Vos publications avec 3 à 5 hashtags obtiennent plus de réactions.`,
      gain: gainOf({ hashtags: "#a #b #c" }),
    });
  }
  if (tags > 5) {
    tips.push({
      id: "tags-trim",
      icon: "tag",
      color: "text-tertiary",
      title: "Réduire les hashtags à 5",
      text: `Vous en avez ${tags}. Au-delà de 5, vos publications obtiennent moins de réactions.`,
      gain: gainOf({ hashtags: "#a #b #c #d #e" }),
      action: "trimTags",
    });
  }
  if (!slot?.best) {
    tips.push({
      id: "slot",
      icon: "schedule",
      color: "text-secondary",
      title: "Publier plutôt mercredi à 18h30",
      text: "Vos pics d'audience se concentrent le mercredi et le dimanche, entre 18h et 20h.",
      gain: gainOf({ slot: BEST_SLOT_ID }),
      action: "bestSlot",
    });
  }
  return tips.filter((t) => t.gain > 0);
}

const field =
  "w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded p-3.5 focus:bg-surface-container-lowest focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 transition-all placeholder:text-on-surface-variant/50";

export default function TestPost() {
  const [form, setForm] = useState({ caption: "", hashtags: "", media: "image", slot: "mer-1230" });
  const [result, setResult] = useState(null); // { score, previous, tips, values }
  const [status, setStatus] = useState("idle"); // idle | loading

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  function runEvaluation(values) {
    setStatus("loading");
    // Simulation d'un appel à l'API : sera remplacée par un fetch vers FastAPI
    setTimeout(() => {
      const score = computeScore(values);
      setResult((prev) => ({ score, previous: prev ? prev.score : null, tips: buildTips(values, score), values }));
      setStatus("idle");
    }, 500);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (form.caption.trim()) runEvaluation(form);
  }

  function applyTip(action) {
    const next = { ...form };
    if (action === "trimTags") next.hashtags = (form.hashtags.match(TAG_RE) ?? []).slice(0, 5).join(" ");
    if (action === "bestSlot") next.slot = BEST_SLOT_ID;
    setForm(next);
    runEvaluation(next);
  }

  // Le verdict affiché correspond-il encore à ce qui est dans le formulaire ?
  const stale =
    result &&
    (result.values.caption !== form.caption || result.values.hashtags !== form.hashtags || result.values.slot !== form.slot);

  const level = result ? levelOf(result.score) : null;
  const delta = result && result.previous !== null ? Math.round((result.score - result.previous) * 10) / 10 : null;
  const isVideo = form.media === "video";

  return (
    <div className="w-full flex flex-col py-space-lg">
      {/* ============ ONGLETS ============ */}
      <nav className="flex items-center gap-space-xs mb-space-xl p-1 bg-surface-container-low rounded-full w-fit" aria-label="Sections de l'analyse">
        <Link
          to="/tableau-de-bord"
          className="px-5 py-2.5 rounded-full font-label-inline text-label-inline text-on-surface-variant hover:text-on-surface transition-colors flex items-center gap-space-xs"
        >
          <span className="material-symbols-outlined text-[18px]">analytics</span>
          Résumé
        </Link>
        <span
          aria-current="page"
          className="px-5 py-2.5 rounded-full font-label-inline text-label-inline bg-surface-container-lowest text-on-surface shadow-sm flex items-center gap-space-xs"
        >
          <span className="material-symbols-outlined text-[18px] text-primary">science</span>
          Tester une publication
        </span>
      </nav>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-space-xl items-start">
        {/* ============ COLONNE GAUCHE ============ */}
        <div className="xl:col-span-6 flex flex-col gap-space-xl">
          {/* Formulaire */}
          <form
            onSubmit={handleSubmit}
            className="bg-surface-container-lowest rounded-lg p-6 sm:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col gap-space-md"
          >
            <span className="font-label-uppercase text-label-uppercase text-on-surface-variant">Votre publication</span>

            <div className="flex flex-col gap-space-xs">
              <label htmlFor="caption" className="font-body-sm text-body-sm font-medium text-on-surface flex justify-between">
                <span>Description / légende</span>
                <span className={`font-normal ${form.caption.trim().length > MAX_CAPTION ? "text-error" : "text-on-surface-variant"}`}>
                  {form.caption.trim().length} / {MAX_CAPTION} car.
                </span>
              </label>
              <textarea
                id="caption"
                rows={4}
                value={form.caption}
                onChange={update("caption")}
                placeholder="Écrivez le texte de votre publication…"
                className={`${field} resize-none`}
              />
            </div>

            <div className="flex flex-col gap-space-xs">
              <label htmlFor="hashtags" className="font-body-sm text-body-sm font-medium text-on-surface flex justify-between">
                <span>Hashtags</span>
                <span className="text-on-surface-variant font-normal">{countTags(form.hashtags)} détecté(s)</span>
              </label>
              <input
                id="hashtags"
                type="text"
                value={form.hashtags}
                onChange={update("hashtags")}
                placeholder="#design #tendance #atelier"
                className={field}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md pt-space-xs">
              <div className="flex flex-col gap-space-xs">
                <span className="font-body-sm text-body-sm font-medium text-on-surface">Format</span>
                <div className="flex p-1 bg-surface-container-low rounded-full" role="group" aria-label="Format">
                  {[
                    { value: "image", icon: "photo_camera", label: "Image" },
                    { value: "video", icon: "videocam", label: "Vidéo" },
                  ].map((m) => (
                    <button
                      key={m.value}
                      type="button"
                      aria-pressed={form.media === m.value}
                      onClick={() => setForm({ ...form, media: m.value })}
                      className={`flex-1 py-1.5 rounded-full font-label-inline text-label-inline flex items-center justify-center gap-1.5 transition-all ${
                        form.media === m.value
                          ? "bg-surface-container-lowest text-on-surface shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
                          : "text-on-surface-variant hover:text-on-surface"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[16px]">{m.icon}</span>
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-space-xs">
                <label htmlFor="slot" className="font-body-sm text-body-sm font-medium text-on-surface">
                  Jour et heure prévus
                </label>
                <div className="relative">
                  <select
                    id="slot"
                    value={form.slot}
                    onChange={update("slot")}
                    className={`${field} !py-2.5 !px-3.5 pr-9 appearance-none cursor-pointer`}
                  >
                    {slots.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                        {s.best ? " (recommandé)" : ""}
                      </option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">
                    expand_more
                  </span>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={!form.caption.trim() || status === "loading"}
              className="mt-space-xs w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#e1306c] via-[#e8503a] to-[#ee6a22] text-white font-body-md text-body-md tracking-wide font-medium shadow-[0_10px_25px_-5px_rgba(225,48,108,0.35)] hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-space-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
            >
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
                <span className="font-body-sm text-body-sm font-semibold text-on-surface">@votre_compte</span>
              </div>

              <div className="relative w-full aspect-square bg-surface-container-low flex flex-col items-center justify-center gap-1 text-on-surface-variant">
                <span className="material-symbols-outlined text-[40px]">{isVideo ? "videocam" : "image"}</span>
                <span className="font-body-sm text-body-sm">{isVideo ? "Votre vidéo" : "Votre image"}</span>
              </div>

              <div className="p-3.5 flex flex-col gap-2">
                <div className="flex items-center gap-3 text-on-surface" aria-hidden="true">
                  <span className="material-symbols-outlined text-[24px]">favorite</span>
                  <span className="material-symbols-outlined text-[24px]">mode_comment</span>
                  <span className="material-symbols-outlined text-[24px]">send</span>
                </div>
                <div className="font-body-sm text-body-sm text-on-surface leading-snug break-words">
                  <span className="font-semibold mr-1.5">@votre_compte</span>
                  {form.caption.trim() ? (
                    <span className="text-on-surface-variant">{form.caption}</span>
                  ) : (
                    <span className="text-on-surface-variant/60">Votre texte apparaîtra ici…</span>
                  )}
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
                Écrivez le texte de votre publication, puis cliquez sur « Évaluer le potentiel » pour obtenir un verdict et des conseils.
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
                    <span className="font-headline-md text-[16px] leading-tight font-medium text-on-surface">
                      Potentiel : {level.label}
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant pt-1 max-w-xs">{level.text}</p>
                </div>
                <div className="flex items-baseline gap-1.5 self-start sm:self-auto">
                  <span className="font-headline-metric-lg text-headline-metric-lg text-on-surface font-light tracking-tighter">
                    {fmt(result.score)}
                  </span>
                  <span className="font-headline-md text-headline-md text-on-surface-variant font-light">/ 10</span>
                </div>
              </div>

              {delta !== null && delta !== 0 && (
                <div className="flex flex-wrap items-center gap-2 p-space-md rounded bg-surface-container-low font-body-sm text-body-sm">
                  <span className="material-symbols-outlined text-primary text-[20px]">insights</span>
                  <span className="text-on-surface-variant">
                    Score précédent : <strong className="text-on-surface">{fmt(result.previous)} / 10</strong>
                  </span>
                  <span className="text-on-surface-variant">→</span>
                  <span className="font-semibold text-primary">Nouveau score : {fmt(result.score)} / 10</span>
                  <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-label-inline text-[11px] font-bold">
                    {delta > 0 ? "+" : ""}
                    {fmt(delta)} pt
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
                    Rien à améliorer : votre publication suit les habitudes de vos meilleures publications.
                  </div>
                ) : (
                  <ul className="flex flex-col gap-space-sm">
                    {result.tips.map((t) => (
                      <li key={t.id} className="p-4 rounded-xl bg-surface-container-low flex items-start justify-between gap-space-md">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className={`w-8 h-8 shrink-0 rounded-full bg-surface-container-lowest flex items-center justify-center ${t.color} mt-0.5 shadow-sm`}>
                            <span className="material-symbols-outlined text-[18px]">{t.icon}</span>
                          </div>
                          <div className="flex flex-col gap-1">
                            <span className="font-body-md text-body-md font-semibold text-on-surface">{t.title}</span>
                            <span className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{t.text}</span>
                            {t.action && (
                              <button
                                type="button"
                                onClick={() => applyTip(t.action)}
                                disabled={status === "loading"}
                                className="self-start mt-1 font-label-inline text-label-inline text-secondary hover:text-on-secondary-fixed-variant transition-colors disabled:opacity-50"
                              >
                                Appliquer ce conseil
                              </button>
                            )}
                          </div>
                        </div>
                        <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-label-inline text-[12px] whitespace-nowrap self-start">
                          <span className="material-symbols-outlined text-[14px]">trending_up</span>+{fmt(t.gain)} pt
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex items-center gap-space-md">
            <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center shrink-0 text-on-surface-variant">
              <span className="material-symbols-outlined text-[20px]">info</span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-snug">
              Estimation provisoire : le score est calculé avec des règles simples (longueur du texte, hashtags, horaire). Il sera remplacé par le modèle de prédiction entraîné sur votre historique.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}