import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import { GRADIENT } from "../constants";

export default function MainLayout() {
  return (
    <>
      <Header />

      <main className="w-full pt-20 bg-surface-bright min-h-screen">
        <Outlet />
      </main>

      {/* ============ FOOTER ============ */}
      <footer className="w-full bg-surface-container-lowest py-space-xl shadow-[0_-1px_8px_rgba(0,0,0,0.02)]">
        <div className="w-full px-margin-mobile md:px-margin flex flex-col md:flex-row items-center justify-between gap-space-md">
          <div className="flex items-center gap-space-sm">
            <div className={`w-6 h-6 rounded-full ${GRADIENT} flex items-center justify-center`}>
              <span className="material-symbols-outlined text-white text-[14px]">insights</span>
            </div>
            <span className="font-headline-md text-headline-md text-on-surface font-light">SocialPulse</span>
          </div>

          <div className="flex flex-wrap justify-center items-center gap-space-lg font-body-sm text-body-sm text-on-surface-variant">
            <a className="hover:text-on-surface transition-colors" href="#">Mentions légales</a>
            <a className="hover:text-on-surface transition-colors" href="#">Politique de confidentialité</a>
            <a className="hover:text-on-surface transition-colors" href="#">Conditions d'utilisation</a>
          </div>

          <p className="font-body-sm text-body-sm text-on-surface-variant">© 2026 SocialPulse. Tous droits réservés.</p>
        </div>
      </footer>
    </>
  );
}