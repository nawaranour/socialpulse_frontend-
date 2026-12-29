import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { GRADIENT } from "../constants";
import { useAuth } from "../auth/AuthContext";
import { errorMessage } from "../api/client";
import { PASSWORD_RULE, passwordIsStrong } from "../utils/format";

const inputClass =
  "w-full bg-surface-container-low focus:bg-surface-container-lowest text-on-surface font-body-md text-body-md rounded-full px-5 py-3 outline-none transition-all placeholder:text-on-surface-variant/40 focus-visible:ring-2 focus-visible:ring-primary/40";
const labelClass = "font-label-uppercase text-label-uppercase text-on-surface-variant";

// Champ de texte réutilisable (e-mail, nom...)
function Field({ id, label, icon, ...inputProps }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={`${labelClass} pl-space-xs`}>{label}</label>
      <div className="relative flex items-center">
        <input id={id} required className={inputClass} {...inputProps} />
        <span
          className="material-symbols-outlined text-[18px] text-on-surface-variant/50 absolute right-4 pointer-events-none"
          aria-hidden="true"
        >
          {icon}
        </span>
      </div>
    </div>
  );
}

// Champ mot de passe avec bouton "afficher / masquer"
function PasswordField({ id, label, extra, ...inputProps }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between pl-space-xs pr-1">
        <label htmlFor={id} className={labelClass}>{label}</label>
        {extra}
      </div>
      <div className="relative flex items-center">
        <input
          id={id}
          required
          type={visible ? "text" : "password"}
          className={inputClass}
          {...inputProps}
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          className="material-symbols-outlined text-[18px] text-on-surface-variant/60 hover:text-on-surface absolute right-4 transition-colors"
        >
          {visible ? "visibility_off" : "visibility"}
        </button>
      </div>
    </div>
  );
}

export default function Login() {
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  const { login, register } = useAuth();

  // Le mode vient de l'adresse : /inscription = inscription, sinon connexion
  const isLogin = pathname !== "/inscription";

  // "idle" = repos, "loading" = envoi en cours, "done" = terminé
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email")).trim();
    const password = String(data.get("password"));
    setError("");
    if (!isLogin && !passwordIsStrong(password)) {
      setError(`Mot de passe trop faible : ${PASSWORD_RULE}`);
      return;
    }
    setStatus("loading");
    try {
      const session = isLogin
        ? await login(email, password)
        : await register(String(data.get("name")).trim(), email, password);
      setStatus("done");
      // Premier accès (aucune analyse) : on commence par importer un fichier.
      // Navigation immédiate : sinon la page publique redirigerait d'abord vers Mes analyses.
      const target = state?.from || (session.is_first_access ? "/nouvelle-analyse" : "/mes-analyses");
      navigate(target, { replace: true });
    } catch (err) {
      setStatus("idle");
      setError(errorMessage(err));
    }
  }

  const tabBase = "flex-1 py-space-xs text-center font-label-inline text-label-inline rounded-full transition-all duration-300";
  const tabActive = "bg-surface-container-lowest text-on-surface shadow-sm";
  const tabIdle = "text-on-surface-variant hover:text-on-surface";

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center p-gutter bg-surface-bright">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex justify-center mb-space-lg">
          <Link to="/" className="flex items-center gap-space-sm">
            <div className={`w-9 h-9 rounded-full ${GRADIENT} flex items-center justify-center`}>
              <span className="material-symbols-outlined text-white text-[20px]">insights</span>
            </div>
            <span className="font-headline-md text-headline-md tracking-tight text-on-surface font-light">
              Social
              <span className={`font-medium ${GRADIENT} bg-clip-text text-transparent`}>Pulse</span>
            </span>
          </Link>
        </div>

        {/* Carte */}
        <div className="bg-surface-container-lowest rounded-lg p-space-lg sm:p-margin shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <div className="relative w-full overflow-hidden">
            <div className="absolute -top-32 -left-20 w-80 h-80 rounded-full bg-primary-fixed/25 blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-32 -right-20 w-80 h-80 rounded-full bg-tertiary-fixed/30 blur-3xl pointer-events-none"></div>

            <div className="relative z-10 flex flex-col items-center">
              {/* Onglets */}
              <div className="inline-flex p-1 bg-surface-container rounded-full mb-space-lg w-full max-w-xs">
                <Link
                  to="/connexion"
                  aria-current={isLogin ? "page" : undefined}
                  className={`${tabBase} ${isLogin ? tabActive : tabIdle}`}
                >
                  Connexion
                </Link>
                <Link
                  to="/inscription"
                  aria-current={!isLogin ? "page" : undefined}
                  className={`${tabBase} ${!isLogin ? tabActive : tabIdle}`}
                >
                  Inscription
                </Link>
              </div>

              <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight text-center mb-space-lg">
                {isLogin ? "Ravi de vous revoir" : "Rejoindre SocialPulse"}
              </h1>

              {/* Formulaire : key force React à le réinitialiser quand on change d'onglet */}
              <form
                key={isLogin ? "login" : "register"}
                onSubmit={handleSubmit}
                className="flex flex-col gap-space-md w-full"
              >
                {!isLogin && (
                  <Field
                    id="register-name"
                    name="name"
                    label="Nom complet"
                    icon="person"
                    type="text"
                    placeholder="Sarah Delorme"
                    autoComplete="name"
                    minLength={2}
                    maxLength={100}
                  />
                )}

                <Field
                  id="email"
                  name="email"
                  label="Adresse e-mail"
                  icon="alternate_email"
                  type="email"
                  placeholder="nom@exemple.com"
                  autoComplete="email"
                />

                <PasswordField
                  id="password"
                  name="password"
                  label={isLogin ? "Mot de passe" : "Créer un mot de passe"}
                  placeholder={isLogin ? "••••••••••••" : "Au moins 8 caractères"}
                  minLength={isLogin ? undefined : 8}
                  maxLength={128}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  extra={
                    isLogin && (
                      <Link
                        to="/mot-de-passe-oublie"
                        className="font-label-inline text-label-inline text-secondary hover:text-on-secondary-fixed-variant transition-colors"
                      >
                        Mot de passe oublié ?
                      </Link>
                    )
                  }
                />
                {!isLogin && (
                  <p className="font-body-sm text-body-sm text-on-surface-variant pl-space-xs -mt-space-sm">{PASSWORD_RULE}</p>
                )}

                {error && (
                  <div role="alert" className="flex items-start gap-space-sm p-space-sm rounded bg-error-container/40 text-on-error-container font-body-sm text-body-sm">
                    <span className="material-symbols-outlined text-[18px] text-error">error</span>
                    <span>{error}</span>
                  </div>
                )}

                <div className="pt-space-xs">
                  <button
                    type="submit"
                    disabled={status !== "idle"}
                    className="w-full py-3 px-6 rounded-full font-label-inline text-label-inline tracking-wide font-medium text-white bg-gradient-to-r from-[#c9145a] via-[#e1306c] to-[#e8503a] shadow-md hover:shadow-lg transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-90 disabled:hover:scale-100 flex items-center justify-center gap-2"
                  >
                    {status === "idle" && (
                      <>
                        <span>{isLogin ? "Se connecter" : "Créer mon compte"}</span>
                        <span className="material-symbols-outlined text-[18px]">
                          {isLogin ? "arrow_forward" : "verified"}
                        </span>
                      </>
                    )}
                    {status === "loading" && (
                      <>
                        <span className="material-symbols-outlined text-[18px] animate-spin motion-reduce:animate-none">
                          progress_activity
                        </span>
                        <span>Un instant…</span>
                      </>
                    )}
                    {status === "done" && (
                      <>
                        <span className="material-symbols-outlined text-[18px]">check_circle</span>
                        <span>{isLogin ? "Connexion réussie" : "Compte créé"}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Pied de carte */}
              <div className="w-full mt-space-lg pt-space-md border-t border-surface-container flex items-center justify-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary-container"></span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  Vos données restent privées
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}