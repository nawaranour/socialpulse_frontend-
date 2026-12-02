import { useState } from 'react'
import PasswordField from './PasswordField'

function motDePasseValide(mdp) {
  return mdp.length >= 8 && /[A-Z]/.test(mdp) && /\d/.test(mdp) && /[^A-Za-z0-9]/.test(mdp)
}

export default function SecuriteCard() {
  const [actuel, setActuel] = useState('')
  const [nouveau, setNouveau] = useState('')
  const [retour, setRetour] = useState(null)

  const mettreAJour = () => {
    if (!actuel) {
      setRetour({ ok: false, texte: 'Saisissez votre mot de passe actuel.' })
    } else if (!motDePasseValide(nouveau)) {
      setRetour({ ok: false, texte: 'Le nouveau mot de passe doit contenir 8 caractères, une majuscule, un chiffre et un symbole.' })
    } else {
      setRetour({ ok: true, texte: 'Mot de passe mis à jour avec succès.' })
      setActuel('')
      setNouveau('')
    }
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="mb-4">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8e6f74] block">Sécurité du compte</span>
        <h2 className="text-base font-semibold mt-0.5">Mot de passe</h2>
        <p className="text-sm text-[#404040] mt-1">
          Modification sécurisée du mot de passe pour protéger votre accès à la plateforme.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <PasswordField label="Mot de passe actuel" value={actuel} onChange={setActuel} placeholder="••••••••••••" />
        <PasswordField label="Nouveau mot de passe" value={nouveau} onChange={setNouveau} placeholder="Au moins 8 caractères" />
      </div>

      {retour && (
        <p className={`mt-3 text-xs font-medium ${retour.ok ? 'text-[#00875a]' : 'text-error'}`}>{retour.texte}</p>
      )}

      <div className="flex items-center justify-between pt-4 mt-2 border-t border-[#EFEFEF] flex-wrap gap-3">
        <span className="text-xs font-medium text-[#8e6f74] flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[16px]">lock</span>
          Doit contenir majuscule, chiffre et symbole
        </span>
        <button
          type="button"
          onClick={mettreAJour}
          className="px-4 py-2 rounded-full bg-surface-container-low text-sm font-semibold hover:bg-surface-container-high transition-colors"
        >
          Mettre à jour le mot de passe
        </button>
      </div>
    </div>
  )
}