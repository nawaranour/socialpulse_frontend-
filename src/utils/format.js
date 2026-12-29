// Mise en forme des valeurs renvoyées par l'API (format français).
// Une valeur absente (null / undefined) s'affiche "—" : on n'invente jamais de chiffre.

export const DASH = "—";

export function num(value, digits = 0) {
  if (value === null || value === undefined || Number.isNaN(value)) return DASH;
  return (Number(value) + 0).toLocaleString("fr-FR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function pct(value, digits = 1) {
  if (value === null || value === undefined) return DASH;
  return `${num(value, digits)} %`;
}

export function signedPct(value, digits = 1) {
  if (value === null || value === undefined) return DASH;
  return `${value > 0 ? "+" : ""}${num(value, digits)} %`;
}

export function fileSize(bytes) {
  if (!bytes && bytes !== 0) return DASH;
  if (bytes < 1024 * 1024) return `${num(bytes / 1024, 1)} Ko`;
  return `${num(bytes / (1024 * 1024), 1)} Mo`;
}

export function date(value, withTime = false) {
  if (!value) return DASH;
  const d = new Date(value);
  return d.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

// Dates lues dans le fichier importé : affichées telles quelles, sans décalage de fuseau horaire
// (sinon une publication du 31 à 23 h 30 s'afficherait au 1er).
export function fileDate(value) {
  if (!value) return DASH;
  return new Date(value).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

export function shortDate(value) {
  if (!value) return DASH;
  return new Date(value).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", timeZone: "UTC" });
}

export function time(value) {
  if (!value) return DASH;
  return new Date(value).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

export function relative(value) {
  if (!value) return null;
  const seconds = Math.round((Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return "à l'instant";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  const days = Math.round(hours / 24);
  if (days < 30) return `il y a ${days} jour${days > 1 ? "s" : ""}`;
  return `le ${date(value)}`;
}

export function duration(seconds) {
  if (seconds === null || seconds === undefined) return null;
  if (seconds >= 60) return `${Math.floor(seconds / 60)} min ${seconds % 60} s`;
  return `${seconds} s`;
}

export function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export const WEEKDAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

export const ROLE_LABELS = { admin: "Administrateur", member: "Utilisateur" };
export const STATUS_LABELS = { active: "Actif", inactive: "Inactif", invited: "Invitation envoyée" };

const MEDIA_LABELS = {
  image: "Image", video: "Vidéo", reel: "Reel", carousel: "Carrousel", story: "Story",
  article: "Article", poll: "Sondage", feed: "Publication (feed)", inconnu: "Non précisé",
};
export const mediaLabel = (m) => MEDIA_LABELS[m] || (m ? m.charAt(0).toUpperCase() + m.slice(1) : DASH);

// Mot de passe : même règle que le backend
export const passwordIsStrong = (p) =>
  p.length >= 8 && /[A-Z]/.test(p) && /\d/.test(p) && /[^A-Za-z0-9]/.test(p);
export const PASSWORD_RULE = "8 caractères minimum, dont une majuscule, un chiffre et un symbole.";
