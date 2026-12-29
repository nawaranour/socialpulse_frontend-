import { useState } from 'react'
import { errorMessage } from '../../api/client'

const champ =
  'w-full px-3.5 py-2 rounded-xl bg-surface-container-low text-on-surface text-sm placeholder:text-on-surface-variant/40 focus:outline-none focus:bg-surface-container-lowest shadow-sm'
const label = 'text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant'
const VIDE = { first_name: '', last_name: '', email: '', role: 'member' }

export default function CreateUserModal({ ouvert, onFermer, onCreer }) {
  const [form, setForm] = useState(VIDE)
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState('')

  if (!ouvert) return null

  const maj = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const fermer = () => { setErreur(''); onFermer() }

  const soumettre = async (e) => {
    e.preventDefault()
    setEnvoi(true)
    setErreur('')
    try {
      await onCreer({ ...form, email: form.email.trim() })
      setForm(VIDE)
    } catch (err) {
      setErreur(errorMessage(err))
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-on-surface/20 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="invite-title">
      <div className="bg-surface-container-lowest w-full max-w-lg rounded-2xl shadow-xl p-10 flex flex-col gap-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 id="invite-title" className="font-display text-[22px] font-light text-on-surface">Inviter un utilisateur</h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              L'utilisateur recevra par e-mail un lien sécurisé pour choisir son mot de passe.
            </p>
          </div>
          <button type="button" onClick={fermer} aria-label="Fermer"
            className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={soumettre} className="flex flex-col gap-4 mt-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="inv-first" className={label}>Prénom</label>
              <input id="inv-first" name="first_name" value={form.first_name} onChange={maj} required maxLength={50} placeholder="ex. Léa" className={champ} />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="inv-last" className={label}>Nom</label>
              <input id="inv-last" name="last_name" value={form.last_name} onChange={maj} required maxLength={50} placeholder="ex. Bernard" className={champ} />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="inv-email" className={label}>Adresse e-mail professionnelle</label>
            <input id="inv-email" name="email" type="email" value={form.email} onChange={maj} required placeholder="nom@entreprise.com" className={champ} />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="inv-role" className={label}>Rôle attribué</label>
            <select id="inv-role" name="role" value={form.role} onChange={maj} className={`${champ} cursor-pointer`}>
              <option value="member">Utilisateur (accès à ses propres analyses)</option>
              <option value="admin">Administrateur (gestion des comptes en plus)</option>
            </select>
          </div>

          {erreur && <p role="alert" className="text-xs text-error">{erreur}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={fermer}
              className="px-5 py-2 rounded-full text-xs font-medium text-on-surface-variant hover:bg-surface-container-low">
              Annuler
            </button>
            <button type="submit" disabled={envoi}
              className="bg-gradient-to-tr from-[#e1306c] via-[#f77737] to-[#fcaf45] text-white px-5 py-2 rounded-full text-xs font-medium shadow-lg hover:opacity-95 disabled:opacity-60">
              {envoi ? 'Envoi de l\'invitation…' : 'Créer et inviter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
