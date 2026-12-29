import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard, { authButton, authInput, authLabel } from "../components/common/AuthCard";
import { authApi, errorMessage } from "../api/client";
import { ErrorState, Notice } from "../components/common/States";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | sent
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function submit(e) {
    e.preventDefault();
    setStatus("loading");
    setError("");
    try {
      const res = await authApi.forgotPassword(email.trim());
      setMessage(res.message);
      setStatus("sent");
    } catch (err) {
      setError(errorMessage(err));
      setStatus("idle");
    }
  }

  return (
    <AuthCard title="Mot de passe oublié" subtitle="Recevez un lien pour choisir un nouveau mot de passe.">
      {status === "sent" ? (
        <Notice icon="mark_email_read">{message}</Notice>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-space-md">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className={authLabel}>Adresse e-mail</label>
            <input id="email" type="email" required autoComplete="email" value={email}
                   onChange={(e) => setEmail(e.target.value)} className={authInput} placeholder="nom@exemple.com" />
          </div>
          {error && <ErrorState message={error} />}
          <button type="submit" disabled={status === "loading"} className={authButton}>
            {status === "loading" ? "Envoi…" : "Envoyer le lien"}
          </button>
        </form>
      )}
      <Link to="/connexion" className="text-center font-label-inline text-label-inline text-secondary">
        Retour à la connexion
      </Link>
    </AuthCard>
  );
}
