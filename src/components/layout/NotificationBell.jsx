import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { errorMessage, notificationsApi } from "../../api/client";
import { relative } from "../../utils/format";

const POLL_MS = 10000;

// Cloche de l'en-tête : nombre de notifications non lues et liste des dernières
export default function NotificationBell() {
  const [data, setData] = useState({ items: [], unread: 0 });
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const ref = useRef(null);
  const latest = useRef(0); // une réponse demandée avant un changement plus récent est ignorée

  const load = useCallback(async () => {
    const request = ++latest.current;
    try {
      const res = await notificationsApi.list();
      if (request !== latest.current) return;
      setData(res);
      setLoaded(true);
      setError("");
    } catch (err) {
      if (request === latest.current) setError(errorMessage(err));
    }
  }, []);

  // Au changement de page, au retour sur l'onglet, puis régulièrement tant que l'onglet est visible
  useEffect(() => {
    load();
    const refresh = () => document.visibilityState === "visible" && load();
    const timer = setInterval(refresh, POLL_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [load, pathname]);

  // Ferme la liste au clic à l'extérieur ou avec la touche Échap
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function change(request) {
    latest.current++;
    await request.catch(() => {}); // en cas d'échec, la relecture ci-dessous montre l'état réel
    await load();
  }

  function openAnalysis(n) {
    setOpen(false);
    if (!n.read) change(notificationsApi.read(n.id));
    navigate(`${n.type === "success" ? "/tableau-de-bord" : "/analyses/suivi"}?analyse=${n.analysis_id}`);
  }

  const { items, unread } = data;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label={unread ? `Notifications, ${unread} non lue${unread > 1 ? "s" : ""}` : "Notifications"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="relative w-9 h-9 flex items-center justify-center rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
      >
        <span className="material-symbols-outlined text-[22px]">notifications</span>
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-on-primary text-[10px] font-semibold flex items-center justify-center">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          role="region"
          aria-label="Notifications"
          className="fixed left-4 right-4 top-16 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 bg-surface-container-lowest rounded shadow-[0_20px_30px_-10px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.04)] py-space-sm z-50"
        >
          <div className="px-4 py-2 flex items-center justify-between gap-space-sm">
            <span className="font-body-md text-body-md text-on-surface font-medium">Notifications</span>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => change(notificationsApi.readAll())}
                className="font-label-inline text-label-inline text-secondary hover:text-on-secondary-fixed-variant transition-colors"
              >
                Tout marquer comme lu
              </button>
            )}
          </div>
          <div className="my-1 h-[1px] bg-surface-container"></div>
          {items.length > 0 ? (
            <ul className="max-h-96 overflow-y-auto">
              {items.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => openAnalysis(n)}
                    className="w-full flex items-start gap-space-sm px-4 py-3 text-left hover:bg-surface-container-low transition-colors"
                  >
                    <span className={`material-symbols-outlined text-[20px] ${n.type === "success" ? "text-secondary" : "text-error"}`}>
                      {n.type === "success" ? "check_circle" : "error"}
                    </span>
                    <span className="flex-1 min-w-0 flex flex-col">
                      <span className={`font-body-sm text-body-sm break-words ${n.read ? "text-on-surface-variant" : "text-on-surface font-semibold"}`}>
                        {n.message}
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">{relative(n.created_at)}</span>
                    </span>
                    {!n.read && <span className="w-2 h-2 mt-1.5 rounded-full bg-primary shrink-0" role="img" aria-label="Non lue"></span>}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-3 font-body-sm text-body-sm text-on-surface-variant">
              {error || (loaded ? "Aucune notification pour le moment." : "Chargement…")}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
