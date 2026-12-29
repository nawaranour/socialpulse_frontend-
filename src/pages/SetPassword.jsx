// Choix d'un mot de passe à partir d'un lien reçu par e-mail :
// - mode "reset"      : réinitialisation (mot de passe oublié)
// - mode "invitation" : activation d'un compte créé par un administrateur
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthCard, { authButton, authInput, authLabel } from "../components/common/AuthCard";
import { authApi, errorMessage } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { ErrorState, Notice } from "../components/common/States";
import { PASSWORD_RULE, passwordIsStrong } from "../utils/format";

export default function SetPassword({ mode }) {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const navigate = useNavigate();
  const { acceptInvitation } = useAuth();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | done
  const [error, setError] = useState("");
  const invitation = mode === "invitation";

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!passwordIsStrong(password)) return setError(`Mot de passe trop faible : ${PASSWORD_RULE}`);
    if (password !== confirm) return setError("Les deux mots de passe ne correspondent pas.");
    setStatus("loading");
    try {
      if (invitation) {
        await acceptInvitation(token, password);
        navigate("/nouvelle-analyse", { replace: true });
      } else {
        await authApi.resetPassword(token, password);
        setStatus("done");
      }
    } catch (err) {
      setError(errorMessage(err));
      setStatus("idle");
    }
  }

  return (
    <AuthCard
      title={invitation ? "Activer votre compte" : "Nouveau mot de passe"}
      subtitle={invitation ? "Choisissez le mot de passe de votre compte SocialPulse." : undefined}
    >
      {!token ? (
        <ErrorState message="Lien incomplet : ouvrez le lien reçu par e-mail." />
      ) : status === "done" ? (
        <>
          <Notice icon="check_circle">Mot de passe modifié. Vous pouvez vous connecter.</Notice>
          <Link to="/connexion" className={authButton}>Se connecter</Link>
        </>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-space-md">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className={authLabel}>Mot de passe</label>
            <input id="password" type="password" required autoComplete="new-password" maxLength={128}
                   value={password} onChange={(e) => setPassword(e.target.value)} className={authInput} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="confirm" className={authLabel}>Confirmation</label>
            <input id="confirm" type="password" required autoComplete="new-password" maxLength={128}
                   value={confirm} onChange={(e) => setConfirm(e.target.value)} className={authInput} />
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant pl-space-xs">{PASSWORD_RULE}</p>
          {error && <ErrorState message={error} />}
          <button type="submit" disabled={status === "loading"} className={authButton}>
            {status === "loading" ? "Enregistrement…" : invitation ? "Activer mon compte" : "Enregistrer"}
          </button>
        </form>
      )}
    </AuthCard>
  );
}
