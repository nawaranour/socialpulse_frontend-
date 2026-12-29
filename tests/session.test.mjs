// Tests dans un vrai navigateur (Chrome ou Edge installé), avec une fausse API en mémoire :
// aucune base de données n'est utilisée.   Lancement : npm test
import assert from "node:assert/strict";
import http from "node:http";
import { after, before, test } from "node:test";
import { chromium } from "playwright-core";
import { createServer } from "vite";

const account = (id, role, full_name) => ({
  id, role, full_name, email: `${id}@example.com`, status: "active", job_title: null,
  preferences: { language: "fr", theme: "light" }, last_login_at: null, created_at: "2026-01-01T00:00:00Z",
});
const ACCOUNTS = [account("admin", "admin", "Alice Admin"), account("user", "member", "Ulysse Utilisateur")];
const FILE = "donnees-privees.csv";
const ANALYSIS = { id: "a1", file_name: FILE, status: "completed", progress: 100, platforms: [], created_at: "2026-01-01T00:00:00Z" };

const none = { value: null, reason: "Pas assez de données" };
const REPORT = {
  file_name: FILE, metric: { target: "engagement_rate", formula: "test" }, overview: { period_start: "2025-01-01T00:02:00Z", period_end: "2025-12-31T23:02:00Z" }, cleaning: {},
  best_format: none, best_slots: [], hashtags_effect: { best: null, reason: none.reason }, frequency: none,
  platforms: [{ name: "YouTube", posts: 10, mean: 5, best_format: null, only_format: "video", best_format_reason: none.reason }],
  sentiment: { available: false }, model: { status: "insufficient_history" }, recent_predictions: [],
};

const cleaningOf = (rows_final, kept_percent) => ({
  file_name: FILE, rows_initial: 6000, rows_final, kept_percent, empty_rows_removed: 0, duplicates_removed: 0,
  duplicate_key: "post_id", invalid_dates_removed: 6000 - rows_final, dates_normalized: 0, missing_metrics_removed: 0,
  invalid_numbers: 0, optional_missing: {}, engagement_check: null,
  coverage_start: "2025-01-01T00:00:00Z", coverage_end: "2025-12-31T23:30:00Z",
});
let cleaning;
let reliable = true;
let latestModel = null;
const notice = (id, analysis_id, type, message) => ({ id, analysis_id, type, message, read: false, created_at: "2026-01-01T10:00:00Z" });
let notices = [];
const calls = [];
const SUPERVISED = [
  { id: "s1", file_name: "ok.csv", user: { full_name: "Ulysse Utilisateur", email: "user@example.com" }, created_at: "2026-01-01T10:00:00Z", status: "completed", progress: 100, error_message: null },
  { id: "s2", file_name: "ko.csv", user: { full_name: "Ulysse Utilisateur", email: "user@example.com" }, created_at: "2026-01-01T09:00:00Z", status: "failed", progress: 30, error_message: "Aucune publication exploitable." },
];
let exportFails = false;
const exports = [];
let predictions = [];
const MODEL = { version: 1, algorithm: "Ridge", target: "engagement_rate", mae: 2, improvement_vs_baseline_pct: 10, n_samples: 100 };
const OPTIONS = {
  choices: { media_type: ["image", "reel"] }, media_types_by_platform: {}, best_slots: [],
  features_used: ["media_type", "weekday"], model: MODEL,
};
let sessions = new Map();
let api, vite, browser, base;

function answer(req, body) {
  const url = new URL(req.url, "http://x");
  const path = url.pathname.replace("/api/v1", "");
  if (path === "/auth/login") {
    const user = ACCOUNTS.find((u) => u.email === body.email);
    const token = `jeton-${Math.random()}`;
    sessions.set(token, user);
    return [200, { access_token: token, is_first_access: false, user }];
  }
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  const user = sessions.get(token);
  if (!user) return [401, { code: "UNAUTHORIZED", message: "Session invalide." }];
  if (path === "/auth/logout") return sessions.delete(token), [200, { message: "Déconnecté." }];
  if (path === "/users/me") return [200, user];
  if (path === "/analyses") return [200, { items: [ANALYSIS], stats: { latest_model: latestModel } }];
  if (path === "/analyses/a1/report/export") {
    exports.push(url.searchParams);
    return exportFails ? [409, { code: "ANALYSIS_NOT_READY", message: "Le rapport sera disponible à la fin de l'analyse." }]
      : [200, {}, { "Content-Disposition": "attachment; filename=\"rapport.pdf\"; filename*=UTF-8''rapport-%C3%A9t%C3%A9.pdf" }];
  }
  if (path === "/analyses/a1/report") return [200, REPORT];
  if (path === "/analyses/a1/prediction-options")
    return reliable ? [200, OPTIONS] : [409, { code: "MODEL_NOT_RELIABLE", message: "Une prédiction ne serait pas fiable." }];
  if (path === "/analyses/a1/predictions" && req.method === "GET") return [200, predictions];
  if (path === "/analyses/a1/predictions") {
    const saved = { id: `p${predictions.length}`, input: body, predicted_value: 5, score: 6, level: { key: "medium", label: "Moyen" }, created_at: "2026-01-01T10:00:00Z" };
    predictions = [saved, ...predictions];
    return [201, { ...saved, target: MODEL.target, account_average: 4.5, average_scope: "toutes plateformes", previous_score: null, tips: [], model: MODEL }];
  }
  if (path === "/analyses/a1/cleaning-report") return [200, cleaning];
  if (path === "/notifications") return [200, { items: notices, unread: notices.filter((n) => !n.read).length }];
  if (path.startsWith("/notifications/")) {
    calls.push(`${req.method} ${path}`);
    const id = path.split("/")[2];
    notices = notices.map((n) => (id === "read-all" || n.id === id ? { ...n, read: true } : n));
    return [200, {}];
  }
  if (path.startsWith("/admin/") && user.role !== "admin") return [403, { code: "FORBIDDEN", message: "Réservé aux administrateurs." }];
  if (path === "/admin/stats") return [200, { users: 7, analyses: 42, completed: 30, running: 0, failed: 12 }];
  if (path === "/admin/analyses") {
    const status = url.searchParams.get("status");
    const page = Number(url.searchParams.get("page"));
    const items = SUPERVISED.filter((a) => !status || a.status === status);
    return [200, { items, total: status ? items.length : 42, page, page_size: 20 }];
  }
  if (path === "/analyses/a2/status")
    return [200, { id: "a2", status: "failed", progress: 30, stages: [], file_name: "ko.csv", error: { message: "Dates illisibles." } }];
  if (path === "/admin/users")
    return [200, { items: ACCOUNTS, total: 2, page: 1, page_size: 20, counters: { all: 2, active: 2, inactive: 0, invited: 0 } }];
  return [404, { code: "NOT_FOUND", message: "Introuvable." }];
}

before(async () => {
  api = http.createServer(async (req, res) => {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const [status, data, headers] = answer(req, raw ? JSON.parse(raw) : {});
    res.writeHead(status, { "Content-Type": "application/json", ...headers }).end(JSON.stringify(data));
  });
  await new Promise((ok) => api.listen(0, "127.0.0.1", ok));
  const proxy = { "/api": { target: `http://127.0.0.1:${api.address().port}` } };
  // hmr désactivé : sa connexion WebSocket peut empêcher la mise en cache de la page (bfcache)
  vite = await createServer({ logLevel: "error", server: { port: 5199, proxy, ws: false, hmr: false } });
  await vite.listen();
  base = vite.resolvedUrls.local[0].replace(/\/$/, "");
  // Playwright désactive le bfcache par défaut : on le réactive, c'est lui qu'on teste
  const options = { headless: true, ignoreDefaultArgs: ["--disable-back-forward-cache"] };
  browser = await chromium.launch({ channel: "chrome", ...options })
    .catch(() => chromium.launch({ channel: "msedge", ...options }));
});

after(async () => {
  await browser?.close();
  await vite?.close();
  api?.close();
});

async function connect(id) {
  const context = await browser.newContext({ timezoneId: "Africa/Tunis" });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  await page.addInitScript(() => addEventListener("pageshow", (e) => { window.restored = e.persisted; }));
  await page.goto(`${base}/connexion`);
  await page.fill("#email", `${id}@example.com`);
  await page.fill("#password", "Test-1234!");
  await page.click("form button[type=submit]");
  await page.waitForURL("**/mes-analyses");
  return { context, page };
}

// Ouvre une page par son URL, puis une autre : la première est gardée par le cache du navigateur
async function openTwoPages(page) {
  await page.goto(`${base}/rapport`);
  await page.getByRole("heading", { name: FILE }).waitFor();
  await page.waitForLoadState("networkidle"); // une requête en cours empêche la mise en cache
  await page.goto(`${base}/mes-analyses`);
  await page.getByText(FILE).first().waitFor();
}

test("Retour après déconnexion : la page du cache ne réapparaît pas", async () => {
  const { context, page } = await connect("user");
  await openTwoPages(page);
  await page.locator("aside button", { hasText: "Déconnexion" }).click();
  await page.waitForURL("**/connexion");
  await page.goBack({ waitUntil: "commit" });
  await page.waitForTimeout(1500);
  assert.equal(await page.evaluate(() => window.restored), true, "la page doit venir du bfcache, sinon le test ne prouve rien");
  assert.equal(new URL(page.url()).pathname, "/connexion");
  assert.equal(await page.getByText(FILE).count(), 0);
  await context.close();
});

test("Retour en restant connecté : la page reste accessible", async () => {
  const { context, page } = await connect("user");
  await openTwoPages(page);
  await page.goBack({ waitUntil: "commit" });
  await page.waitForTimeout(1500);
  assert.equal(await page.evaluate(() => window.restored), true);
  assert.equal(new URL(page.url()).pathname, "/rapport");
  await context.close();
});

test("Retour avec un jeton révoqué par le serveur : renvoi vers la connexion", async () => {
  const { context, page } = await connect("user");
  await openTwoPages(page);
  sessions = new Map();
  await page.goBack({ waitUntil: "commit" });
  await page.waitForURL("**/connexion", { waitUntil: "commit" });
  await context.close();
});

test("Deux rôles seulement : Administrateur et Utilisateur", async () => {
  const { context, page } = await connect("admin");
  await page.goto(`${base}/administration`);
  const row = page.locator("tr", { hasText: "user@example.com" });
  await row.waitFor();
  assert.deepEqual(await row.locator("select option").allInnerTexts(), ["Administrateur", "Utilisateur"]);
  assert.equal(await row.locator("select").inputValue(), "member");
  await page.getByText("Inviter un utilisateur").click();
  assert.deepEqual(
    await page.locator("#inv-role option").evaluateAll((o) => o.map((x) => x.value).sort()), ["admin", "member"]);
  assert.doesNotMatch(await page.locator("body").innerText(), /analyste|membre/i);
  await context.close();
});

test("Rapport de nettoyage : 100 % seulement si aucune ligne n'est écartée", async () => {
  const { context, page } = await connect("user");
  cleaning = cleaningOf(5985, 99.7);
  await page.goto(`${base}/analyses/nettoyage?analyse=a1`);
  await page.getByText("99,7 %", { exact: true }).waitFor();
  assert.doesNotMatch(await page.locator("main").innerText(), /100\s*%/);
  await page.getByText("31 décembre 2025").waitFor(); // date du fichier, sans décalage de fuseau
  cleaning = cleaningOf(6000, 100);
  await page.reload();
  await page.getByText("100 %", { exact: true }).waitFor();
  await context.close();
});

test("Rapport : période du fichier sans décalage, format unique nommé", async () => {
  const { context, page } = await connect("user");
  await page.goto(`${base}/rapport`);
  await page.getByText("1 janvier 2025 – 31 décembre 2025").waitFor();
  await page.getByText("un seul format utilisé : Vidéo").waitFor();
  await context.close();
});

test("Rapport : nom accentué du fichier exporté, message du serveur si l'export échoue", async () => {
  const { context, page } = await connect("user");
  await page.goto(`${base}/rapport`);
  const button = page.getByRole("button", { name: "Exporter en PDF" });
  const [file] = await Promise.all([page.waitForEvent("download"), button.click()]);
  assert.equal(file.suggestedFilename(), "rapport-été.pdf");
  assert.equal(exports[0].get("tz"), "Africa/Tunis");
  exportFails = true;
  await button.click();
  await page.getByText("Le rapport sera disponible à la fin de l'analyse.").waitFor();
  await page.getByRole("heading", { name: FILE }).waitFor(); // le rapport reste affiché
  await context.close();
});

test("Profil : plus de choix de langue, le thème reste", async () => {
  const { context, page } = await connect("user");
  await page.goto(`${base}/profil`);
  await page.getByText("Thème sombre").waitFor();
  assert.doesNotMatch(await page.locator("body").innerText(), /langue|English|Français/i);
  await context.close();
});

test("Analyse introuvable : message clair, jamais une autre analyse à la place", async () => {
  const { context, page } = await connect("user");
  await page.goto(`${base}/tableau-de-bord?analyse=inconnue`);
  await page.getByText("Cette analyse est introuvable").waitFor();
  await context.close();
});

test("Prédiction : champs vides refusés, erreur du modèle affichée, historique gardé après F5", async () => {
  const { context, page } = await connect("user");
  await page.goto(`${base}/recommandations?analyse=a1`);
  await page.locator("form button[type=submit]").click();
  for (const message of ["Choisissez un format.", "Choisissez un jour.", "Choisissez une heure.", "au moins un hashtag"])
    await page.getByText(message).waitFor();
  assert.equal(predictions.length, 0, "rien ne doit être envoyé");
  const form = page.locator("form");
  await form.getByLabel("Format").selectOption("reel");
  await form.getByLabel("Jour prévu").selectOption("0");
  await form.getByLabel("Heure prévue").selectOption("9");
  await page.fill("#caption", "Ma publication");
  await form.locator("button[type=submit]").click();
  await page.getByText("c'est une tendance, pas un résultat sûr").waitFor();
  await page.reload();
  const saved = page.getByRole("list", { name: "Dernières prédictions" }).locator("li");
  await saved.first().waitFor();
  assert.match(await saved.first().innerText(), /Ma publication/);
  await context.close();
});

test("Modèle non fiable : message clair, aucun formulaire ni score", async () => {
  const { context, page } = await connect("user");
  reliable = false;
  await page.goto(`${base}/recommandations?analyse=a1`);
  await page.getByText("Prédiction désactivée pour cette analyse").waitFor();
  assert.equal(await page.locator("#caption").count(), 0);
  assert.doesNotMatch(await page.locator("main").innerText(), /\/ 10/);
  await context.close();
});

test("Fiabilité prédictive : l'analyse concernée est nommée", async () => {
  const { context, page } = await connect("user");
  latestModel = { ...MODEL, reliable: true, file_name: FILE, is_latest: true };
  await page.goto(`${base}/mes-analyses`);
  await page.getByText(`dernière analyse : ${FILE}`).waitFor();
  await context.close();
});

test("Supervision : chiffres du serveur, filtre, erreur affichée, lecture seule, onglet gardé après F5", async () => {
  const { context, page } = await connect("admin");
  await page.goto(`${base}/administration`);
  await page.getByRole("button", { name: "Supervision" }).click();
  await page.getByText("Aucune publication exploitable.").waitFor();
  const cards = await page.locator("[data-stat]").evaluateAll((l) => l.map((e) => [e.dataset.stat, e.textContent]));
  assert.deepEqual(cards, [["users", "7"], ["analyses", "42"], ["completed", "30"], ["running", "0"], ["failed", "12"]]);
  await page.getByText("Page 1 / 3").waitFor();
  await page.getByRole("button", { name: "Page suivante" }).click();
  await page.getByText("Page 2 / 3").waitFor();
  await page.getByRole("button", { name: /^Échecs/ }).click();
  await page.getByText("Page 1 / 1").waitFor();
  assert.equal(await page.locator("tbody tr").count(), 1);
  assert.equal(await page.locator("table a, table button").count(), 0, "aucune action possible dans la liste");
  await page.reload();
  await page.getByText("ko.csv").waitFor();
  await context.close();
});

test("Supervision : inaccessible à un utilisateur", async () => {
  const { context, page } = await connect("user");
  await page.goto(`${base}/administration?onglet=supervision`);
  await page.waitForTimeout(800);
  assert.equal(await page.locator("[data-stat]").count(), 0);
  await context.close();
});

test("Notifications : nombre de non lues, un clic marque comme lue et ouvre l'analyse", async () => {
  notices = [notice("n1", "a2", "failure", "L'analyse de « ko.csv » a échoué."), notice("n2", "a1", "success", "L'analyse est terminée."), notice("n3", "a1", "success", "Autre")];
  const { context, page } = await connect("user");
  await page.getByRole("button", { name: "Notifications, 3 non lues" }).click();
  await page.getByRole("button", { name: /ko\.csv/ }).click();
  await page.waitForURL("**/analyses/suivi?analyse=a2");
  await page.getByText("Dates illisibles.").waitFor();
  await page.getByRole("button", { name: "Notifications, 2 non lues" }).click();
  await page.getByRole("button", { name: /est terminée/ }).click();
  await page.waitForURL("**/tableau-de-bord?analyse=a1");
  await page.getByRole("button", { name: "Notifications, 1 non lue" }).click();
  await page.getByRole("button", { name: "Tout marquer comme lu" }).click();
  await page.getByRole("button", { name: "Notifications", exact: true }).waitFor();
  assert.deepEqual(calls, ["PATCH /notifications/n1/read", "PATCH /notifications/n2/read", "PATCH /notifications/read-all"]);
  await page.keyboard.press("Escape");
  assert.equal(await page.getByRole("region", { name: "Notifications" }).count(), 0);
  await context.close();
});
