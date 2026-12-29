import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { GRADIENT } from "../constants";
import useTheme from "../hooks/useTheme";
import ErrorBoundary from "../components/layout/ErrorBoundary";
import NotificationBell from "../components/layout/NotificationBell";
import { useAuth } from "../auth/AuthContext";
import { initials, ROLE_LABELS } from "../utils/format";

const mainLinks = [
  { to: "/nouvelle-analyse", icon: "add_circle", label: "Nouvelle analyse" },
  { to: "/mes-analyses", icon: "query_stats", label: "Mes analyses" },
  { to: "/tableau-de-bord", icon: "dashboard", label: "Tableau de bord" },
  { to: "/recommandations", icon: "auto_awesome", label: "Prédiction et recommandations" },
  { to: "/rapport", icon: "description", label: "Rapport" },
];

// Bouton de déconnexion : même apparence qu'un lien de la barre latérale
function LogoutButton({ onLogout }) {
  return (
    <button
      type="button"
      onClick={onLogout}
      className="relative flex items-center gap-space-sm px-3 py-2.5 rounded transition-all text-error hover:bg-error-container/20 w-full text-left"
    >
      <span className="material-symbols-outlined text-[20px]">logout</span>
      <span className="font-body-md text-body-md flex-1 truncate">Déconnexion</span>
    </button>
  );
}

// Un lien de la barre latérale : NavLink sait tout seul s'il est la page active
function SideLink({ to, icon, label, onClick, danger = false, children }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        `relative flex items-center gap-space-sm px-3 py-2.5 rounded transition-all overflow-hidden ${
          danger
            ? "text-error hover:bg-error-container/20"
            : isActive
            ? "bg-surface-container-low font-semibold text-primary"
            : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low/60 font-medium"
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && !danger && <span className="absolute left-0 top-0 bottom-0 w-1 bg-primary"></span>}
          <span className="material-symbols-outlined text-[20px]">{icon}</span>
          <span className="font-body-md text-body-md flex-1 truncate">{label}</span>
          {children}
        </>
      )}
    </NavLink>
  );
}

export default function AppLayout() {
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false); // tiroir sur mobile
  const [menuOpen, setMenuOpen] = useState(false); // menu du profil
  const [theme, setTheme] = useTheme();
  const { user, isAdmin, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const menuRef = useRef(null);

  const closeSidebar = () => setSidebarOpen(false);

  async function handleLogout() {
    setMenuOpen(false);
    closeSidebar();
    await logout();
    navigate("/connexion", { replace: true });
  }

  // Le thème est appliqué tout de suite et enregistré dans le profil (retrouvé à la prochaine connexion)
  function changeTheme(value) {
    setTheme(value);
    updateProfile({ preferences: { ...user.preferences, theme: value } }).catch(() => {});
  }

  // Ferme le menu du profil au clic à l'extérieur ou avec la touche Échap
  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e) => {
      if (!menuRef.current?.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <>
      {/* ============ HEADER ============ */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-surface-container-lowest/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.03)]">
        <div className="h-16 w-full px-margin-mobile md:px-margin flex items-center justify-between">
          <div className="flex items-center gap-space-sm">
            <button
              type="button"
              className="lg:hidden p-2 rounded-full text-on-surface"
              aria-label={sidebarOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <span className="material-symbols-outlined">{sidebarOpen ? "close" : "menu"}</span>
            </button>
            <Link to="/" className="flex items-center gap-space-sm">
              <div className={`w-8 h-8 rounded-full ${GRADIENT} flex items-center justify-center`}>
                <span className="material-symbols-outlined text-white text-[18px]">insights</span>
              </div>
              <span className="font-headline-md text-headline-md tracking-tight text-on-surface font-light">
                Social
                <span className={`font-medium ${GRADIENT} bg-clip-text text-transparent`}>Pulse</span>
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-1 sm:gap-space-md">
            {/* Mode clair / sombre (icônes seulement) */}
<div className="flex items-center bg-surface-container-low rounded-full p-0.5" role="group" aria-label="Thème">
  {[
    { value: "light", icon: "light_mode", label: "Mode clair" },
    { value: "dark", icon: "dark_mode", label: "Mode sombre" },
  ].map((t) => (
    <button
      key={t.value}
      type="button"
      aria-label={t.label}
      title={t.label}
      aria-pressed={theme === t.value}
      onClick={() => changeTheme(t.value)}
      className={`w-8 h-7 flex items-center justify-center rounded-full transition-colors ${
        theme === t.value
          ? "bg-surface-container-lowest text-on-surface shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
          : "text-on-surface-variant hover:text-on-surface"
      }`}
    >
      <span className="material-symbols-outlined text-[18px]">{t.icon}</span>
    </button>
  ))}
</div>
            <NotificationBell />
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                aria-label="Menu du compte"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(!menuOpen)}
                className="rounded-full p-0.5"
              >
                <div className={`p-[2px] rounded-full ${GRADIENT}`}>
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center border-2 border-surface-container-lowest text-on-primary text-[12px] font-semibold">
                    {initials(user?.full_name) || <span className="material-symbols-outlined text-[18px]">person</span>}
                  </div>
                </div>
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full mt-2 w-60 bg-surface-container-lowest rounded shadow-[0_20px_30px_-10px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.04)] py-space-sm z-50">
                  <div className="px-4 py-2">
                    <div className="font-body-md text-body-md text-on-surface font-medium truncate">{user?.full_name}</div>
                    <div className="font-body-sm text-body-sm text-on-surface-variant truncate">{user?.email}</div>
                    <div className="font-label-uppercase text-label-uppercase text-primary mt-1">{ROLE_LABELS[user?.role]}</div>
                  </div>
                  <div className="my-1 h-[1px] bg-surface-container"></div>
                  <Link
                    to="/profil"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-space-sm px-4 py-2 font-body-md text-body-md text-on-surface hover:bg-surface-container-low transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px] text-on-surface-variant">person</span>
                    Profil
                  </Link>
                  <div className="my-1 h-[1px] bg-surface-container"></div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-space-sm px-4 py-2 font-body-md text-body-md text-error hover:bg-error-container/20 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">logout</span>
                    Déconnexion
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Fond sombre derrière le tiroir sur mobile */}
      {sidebarOpen && <div className="fixed inset-0 top-16 bg-black/30 z-20 lg:hidden" onClick={closeSidebar}></div>}

      {/* ============ BARRE LATÉRALE ============ */}
      <aside
        className={`fixed left-0 top-16 bottom-0 w-64 bg-surface-container-lowest shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-30 flex flex-col justify-between py-space-lg transition-transform motion-reduce:transition-none lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <nav className="px-4 space-y-1" aria-label="Navigation principale">
          {mainLinks.map((l) => (
            <SideLink key={l.to} {...l} onClick={closeSidebar} />
          ))}
        </nav>

        <div className="px-4 flex flex-col gap-1">
          <div className="h-[1px] bg-surface-container my-1"></div>
          {isAdmin && (
            <SideLink to="/administration" icon="shield" label="Administration" onClick={closeSidebar}>
              <span className="font-label-uppercase text-label-uppercase bg-surface-container px-2 py-0.5 rounded-full text-on-surface-variant">
                Admin
              </span>
            </SideLink>
          )}
          <SideLink to="/profil" icon="settings" label="Gestion du profil" onClick={closeSidebar} />
          <LogoutButton onLogout={handleLogout} />
        </div>
      </aside>

      {/* ============ CONTENU ============ */}
      <div className="lg:pl-64">
        <main className="w-full pt-16 px-margin-mobile md:px-margin pb-margin min-h-screen bg-surface-bright">
          <ErrorBoundary key={pathname}>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </>
  );
}