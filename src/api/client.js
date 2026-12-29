// Client HTTP unique vers l'API FastAPI.
// - En développement, Vite redirige /api vers http://localhost:8000 (voir vite.config.js).
// - En production, Nginx fait la même redirection (voir deploy/nginx.conf).
// VITE_API_URL permet de pointer vers une autre adresse si besoin.
import axios from "axios";

const TOKEN_KEY = "socialpulse.token";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api/v1",
  timeout: 120000,
});

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Session expirée ou révoquée : on prévient l'application (AuthContext se déconnecte)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && tokenStore.get()) {
      tokenStore.clear();
      window.dispatchEvent(new Event("socialpulse:logout"));
    }
    return Promise.reject(error);
  }
);

// Message lisible à partir d'une erreur axios (format backend : {code, message, details})
export function errorMessage(error, fallback = "Une erreur est survenue. Réessayez.") {
  if (!error?.response) return "Impossible de joindre le serveur. Vérifiez votre connexion.";
  return error.response.data?.message || fallback;
}

export const errorCode = (error) => error?.response?.data?.code;
export const errorDetails = (error) => error?.response?.data?.details;

// Téléchargement d'un fichier protégé par le jeton (PDF, Excel)
export async function downloadFile(url, params, fallbackName) {
  let res;
  try {
    res = await api.get(url, { params, responseType: "blob" });
  } catch (err) {
    // Avec responseType "blob", le message d'erreur du serveur arrive sous forme de fichier : on le relit
    if (err.response?.data instanceof Blob)
      err.response.data = await err.response.data.text().then(JSON.parse).catch(() => null);
    throw err;
  }
  const disposition = res.headers["content-disposition"] || "";
  const encoded = disposition.match(/filename\*=UTF-8''([^;]+)/i); // nom avec accents
  const plain = disposition.match(/filename="?([^";]+)"?/);
  const href = URL.createObjectURL(res.data);
  const a = document.createElement("a");
  a.href = href;
  a.download = encoded ? decodeURIComponent(encoded[1]) : plain ? plain[1] : fallbackName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(href);
}

// ---- Routes de l'API, regroupées par domaine ----
export const authApi = {
  login: (email, password) => api.post("/auth/login", { email, password }).then((r) => r.data),
  register: (full_name, email, password) =>
    api.post("/auth/register", { full_name, email, password }).then((r) => r.data),
  logout: () => api.post("/auth/logout"),
  forgotPassword: (email) => api.post("/auth/forgot-password", { email }).then((r) => r.data),
  resetPassword: (token, password) => api.post("/auth/reset-password", { token, password }).then((r) => r.data),
  acceptInvitation: (token, password) =>
    api.post("/auth/accept-invitation", { token, password }).then((r) => r.data),
};

export const usersApi = {
  me: () => api.get("/users/me").then((r) => r.data),
  update: (changes) => api.patch("/users/me", changes).then((r) => r.data),
  changePassword: (current_password, new_password) =>
    api.put("/users/me/password", { current_password, new_password }).then((r) => r.data),
};

export const adminApi = {
  list: (params) => api.get("/admin/users", { params }).then((r) => r.data),
  stats: () => api.get("/admin/stats").then((r) => r.data),
  analyses: (params) => api.get("/admin/analyses", { params }).then((r) => r.data),
  invite: (body) => api.post("/admin/users", body).then((r) => r.data),
  setStatus: (id, status) => api.patch(`/admin/users/${id}/status`, { status }).then((r) => r.data),
  setRole: (id, role) => api.patch(`/admin/users/${id}/role`, { role }).then((r) => r.data),
  remove: (id) => api.delete(`/admin/users/${id}`),
};

export const analysesApi = {
  upload: (file, onProgress) => {
    const form = new FormData();
    form.append("file", file);
    return api
      .post("/analyses", form, {
        onUploadProgress: (e) => e.total && onProgress?.(Math.round((e.loaded / e.total) * 100)),
      })
      .then((r) => r.data);
  },
  list: (status) => api.get("/analyses", { params: status ? { status } : {} }).then((r) => r.data),
  get: (id) => api.get(`/analyses/${id}`).then((r) => r.data),
  status: (id) => api.get(`/analyses/${id}/status`).then((r) => r.data),
  cleaningReport: (id) => api.get(`/analyses/${id}/cleaning-report`).then((r) => r.data),
  remove: (id) => api.delete(`/analyses/${id}`),
  dashboard: (id, platform) =>
    api.get(`/analyses/${id}/dashboard`, { params: platform ? { platform } : {} }).then((r) => r.data),
  timeseries: (id, granularity, platform) =>
    api
      .get(`/analyses/${id}/dashboard/timeseries`, { params: { granularity, ...(platform ? { platform } : {}) } })
      .then((r) => r.data),
  predictionOptions: (id) => api.get(`/analyses/${id}/prediction-options`).then((r) => r.data),
  predict: (id, body) => api.post(`/analyses/${id}/predictions`, body).then((r) => r.data),
  predictions: (id) => api.get(`/analyses/${id}/predictions`).then((r) => r.data),
  report: (id) => api.get(`/analyses/${id}/report`).then((r) => r.data),
  exportReport: (id, format) => 
    downloadFile(`/analyses/${id}/report/export`,
      { format, tz: Intl.DateTimeFormat().resolvedOptions().timeZone }, `rapport.${format}`),
};

export const notificationsApi = {
  list: () => api.get("/notifications").then((r) => r.data),
  read: (id) => api.patch(`/notifications/${id}/read`).then((r) => r.data),
  readAll: () => api.patch("/notifications/read-all").then((r) => r.data),
};

export const templatesApi = {
  requiredColumns: () => api.get("/templates/required-columns").then((r) => r.data),
  downloadSample: () => downloadFile("/templates/sample.csv", {}, "modele-socialpulse.csv"),
};
