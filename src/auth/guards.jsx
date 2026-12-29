// Protection des routes : connexion obligatoire, ou rôle administrateur.
import { useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { Loader } from "../components/common/States";

export function RequireAuth() {
  const { user, loading, signedOut } = useAuth();
  const location = useLocation();
  if (loading) return <Loader full label="Chargement de votre session…" />;
  if (!user) {
    // Après une déconnexion volontaire, on ne mémorise pas la page : le compte suivant repart du début.
    const state = signedOut ? null : { from: location.pathname + location.search };
    return <Navigate to="/connexion" replace state={state} />;
  }
  return <Outlet />;
}

export function RequireAdmin() {
  const { isAdmin } = useAuth();
  return isAdmin ? <Outlet /> : <Navigate to="/mes-analyses" replace />;
}

// Pages publiques réservées aux visiteurs (connexion, inscription) : un utilisateur connecté est redirigé
export function GuestOnly() {
  const { user, loading } = useAuth();
  if (loading) return <Loader full label="Chargement…" />;
  return <GuestGate connected={Boolean(user)} />;
}

// On regarde la session à l'arrivée sur la page seulement : si l'utilisateur se connecte ici,
// c'est la page Login qui choisit la suite (page demandée, ou Nouvelle analyse au premier accès).
function GuestGate({ connected }) {
  const [alreadyConnected] = useState(connected);
  return alreadyConnected ? <Navigate to="/mes-analyses" replace /> : <Outlet />;
}
