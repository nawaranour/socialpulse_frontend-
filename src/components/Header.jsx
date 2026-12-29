import { useState } from "react";
import { Link } from "react-router-dom";
import { GRADIENT } from "../constants";
import { useAuth } from "../auth/AuthContext";

export default function Header() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-surface-container-lowest/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.03)]">
      <div className="h-20 w-full px-margin-mobile md:px-margin flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-space-sm">
          <div className={`w-8 h-8 rounded-full ${GRADIENT} flex items-center justify-center`}>
            <span className="material-symbols-outlined text-white text-[18px]">insights</span>
          </div>
          <span className="font-headline-md text-headline-md tracking-tight text-on-surface font-light">
            Social
            <span className={`font-medium ${GRADIENT} bg-clip-text text-transparent`}>Pulse</span>
          </span>
        </Link>

        {/* Navigation bureau (ancres dans la page d'accueil) */}
        <nav className="hidden md:flex items-center gap-space-lg">
          <a className="font-body-md text-body-md text-on-surface-variant hover:text-on-surface transition-colors" href="/#comment-ca-marche">
            Comment ça marche
          </a>
          <a className="font-body-md text-body-md text-on-surface-variant hover:text-on-surface transition-colors" href="/#fonctionnalites">
            Fonctionnalités
          </a>
        </nav>

        {/* Boutons bureau */}
        {user ? (
          <Link
            to="/mes-analyses"
            className={`hidden md:inline-flex font-body-md text-body-md px-6 py-2.5 rounded-full ${GRADIENT} text-white font-medium`}
          >
            Mon espace
          </Link>
        ) : (
        <div className="hidden md:flex items-center gap-space-md">
          <Link
            to="/connexion"
            className="font-body-md text-body-md px-5 py-2.5 rounded-full text-on-surface hover:text-primary transition-colors"
          >
            Se connecter
          </Link>
          <Link
            to="/inscription"
            className={`font-body-md text-body-md px-6 py-2.5 rounded-full ${GRADIENT} text-white font-medium shadow-[0_4px_12px_rgba(225,48,108,0.2)] hover:opacity-95 transition-opacity`}
          >
            Commencer
          </Link>
        </div>
        )}

        {/* Bouton burger (mobile) */}
        <button
          type="button"
          className="md:hidden p-2 rounded-full text-on-surface"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span className="material-symbols-outlined">{open ? "close" : "menu"}</span>
        </button>
      </div>

      {/* Menu mobile */}
      {open && (
        <div className="md:hidden bg-surface-container-lowest px-margin-mobile pb-space-lg flex flex-col gap-space-md">
          <a href="/#comment-ca-marche" onClick={() => setOpen(false)} className="font-body-lg text-body-lg py-2">
            Comment ça marche
          </a>
          <a href="/#fonctionnalites" onClick={() => setOpen(false)} className="font-body-lg text-body-lg py-2">
            Fonctionnalités
          </a>
          <Link to="/connexion" onClick={() => setOpen(false)} className="font-body-lg text-body-lg py-2">
            Se connecter
          </Link>
          <Link
            to="/inscription"
            onClick={() => setOpen(false)}
            className={`px-6 py-3 rounded-full ${GRADIENT} text-white text-center font-medium`}
          >
            Commencer
          </Link>
        </div>
      )}
    </header>
  );
}