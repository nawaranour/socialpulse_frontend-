import { useState } from 'react'
import PasswordField from './PasswordField'
import { errorMessage, usersApi } from '../../api/client'
import { PASSWORD_RULE, passwordIsStrong } from '../../utils/format'

export default function SecuriteCard() {
  const [actuel, setActuel] = useState('')
  const [nouveau, setNouveau] = useState('')
  const [retour, setRetour] = useState(null)
  const [envoi, setEnvoi] = useState(false)

  const mettreAJour = async () => {
    if (!actuel) return setRetour({ ok: false, texte: 'Saisissez votre mot de passe actuel.' })
    if (!passwordIsStrong(nouveau)) return setRetour({ ok: false, texte: `Nouveau mot de passe trop faible : ${PASSWORD_RULE}` })
    setEnvoi(true)
    try {
      const res = await usersApi.changePassword(actuel, nouveau)
      setRetour({ ok: true, texte: res.message })
      setActuel('')
      setNouveau('')
    } catch (err) {
      setRetour({ ok: false, texte: errorMessage(err) })
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="mb-4">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant block">Sécurité du compte</span>
        <h2 className="text-base font-semibold mt-0.5 text-on-surface">Mot de passe</h2>
        <p className="text-sm text-on-surface-variant mt-1">
          Modification sécurisée du mot de passe pour protéger votre accès à la plateforme.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <PasswordField label="Mot de passe actuel" value={actuel} onChange={setActuel} placeholder="••••••••••••" autoComplete="current-password" />
        <PasswordField label="Nouveau mot de passe" value={nouveau} onChange={setNouveau} placeholder="Au moins 8 caractères" autoComplete="new-password" />
      </div>

      {retour && (
        <p role="status" className={`mt-3 text-xs font-medium ${retour.ok ? 'text-[#00875a]' : 'text-error'}`}>{retour.texte}</p>
      )}

      <div className="flex items-center justify-between pt-4 mt-2 border-t border-surface-container flex-wrap gap-3">
        <span className="text-xs font-medium text-on-surface-variant flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[16px]">lock</span>
          {PASSWORD_RULE}
        </span>
        <button type="button" onClick={mettreAJour} disabled={envoi}
          className="px-4 py-2 rounded-full bg-surface-container-low text-on-surface text-sm font-semibold hover:bg-surface-container-high transition-colors disabled:opacity-60">
          {envoi ? 'Mise à jour…' : 'Mettre à jour le mot de passe'}
        </button>
      </div>
    </div>
  )
}
