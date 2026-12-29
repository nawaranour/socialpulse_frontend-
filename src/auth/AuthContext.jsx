// Session de l'utilisateur : jeton, profil, connexion, déconnexion.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi, tokenStore, usersApi } from "../api/client";
import useTheme from "../hooks/useTheme";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(tokenStore.get())); // vérification du jeton au démarrage
  const [signedOut, setSignedOut] = useState(false); // déconnexion volontaire
  const [, setTheme] = useTheme();

  const applyUser = useCallback(
    (u) => {
      setUser(u);
      if (u?.preferences?.theme) setTheme(u.preferences.theme);
    },
    [setTheme]
  );

  // Relit le profil auprès du serveur (le jeton peut avoir expiré)
  const checkSession = useCallback(
    () =>
      usersApi
        .me()
        .then(applyUser)
        .catch((err) => {
          // Jeton refusé ou compte suspendu : on l'efface. Simple panne du serveur : on le garde.
          if ([401, 403].includes(err.response?.status)) tokenStore.clear();
          setUser(null);
        })
        .finally(() => setLoading(false)),
    [applyUser]
  );

  // Au chargement : on vérifie le jeton s'il existe
  useEffect(() => {
    if (tokenStore.get()) checkSession();
  }, [checkSession]);

  // Boutons Retour / Suivant : le navigateur peut restaurer une ancienne page telle quelle (bfcache),
  // avec ses données, même après une déconnexion. On masque alors la page et on revérifie la session.
  useEffect(() => {
    const onPageShow = (event) => {
      if (!event.persisted) return;
      if (tokenStore.get()) {
        setLoading(true); // les pages protégées affichent le chargement pendant la vérification
        checkSession();
      } else {
        setSignedOut(true);
        setUser(null);
      }
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [checkSession]);

  // Déconnexion forcée (401 reçu par le client HTTP)
  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener("socialpulse:logout", onLogout);
    return () => window.removeEventListener("socialpulse:logout", onLogout);
  }, []);

  const startSession = useCallback(
    (data) => {
      tokenStore.set(data.access_token);
      setSignedOut(false);
      applyUser(data.user);
      return data;
    },
    [applyUser]
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      signedOut,
      isAdmin: user?.role === "admin",
      login: async (email, password) => startSession(await authApi.login(email, password)),
      register: async (name, email, password) => startSession(await authApi.register(name, email, password)),
      acceptInvitation: async (token, password) => startSession(await authApi.acceptInvitation(token, password)),
      logout: async () => {
        try {
          await authApi.logout(); // révoque le jeton côté serveur
        } catch {
          // serveur injoignable : on ferme quand même la session locale
        }
        tokenStore.clear();
        setSignedOut(true);
        setUser(null);
        localStorage.removeItem("socialpulse.analysis");
      },
      updateProfile: async (changes) => {
        const updated = await usersApi.update(changes);
        applyUser(updated);
        return updated;
      },
    }),
    [user, loading, signedOut, startSession, applyUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé dans <AuthProvider>.");
  return ctx;
}
