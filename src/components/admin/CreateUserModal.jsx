import { useState } from 'react'

const champ =
  'w-full px-3.5 py-2 rounded-xl bg-surface-container-low text-sm placeholder:text-on-surface-variant/40 focus:outline-none focus:bg-white shadow-sm'
const label = 'text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant'

export default function CreateUserModal({ ouvert, onFermer, onCreer }) {
  const [form, setForm] = useState({ prenom: '', nom: '', email: '', role: 'Membre' })

  if (!ouvert) return null

  const maj = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const soumettre = (e) => {
    e.preventDefault()
    onCreer(form)
    setForm({ prenom: '', nom: '', email: '', role: 'Membre' })
  }

  return (
    <div className="fixed inset-0 z-50 bg-on-surface/20 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-10 flex flex-col gap-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-display text-[22px] font-light">Inviter un utilisateur</h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Le membre recevra un lien sécurisé d'activation par e-mail.
            </p>
          </div>
          <button
            type="button"
            onClick={onFermer}
            className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <form onSubmit={soumettre} className="flex flex-col gap-4 mt-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className={label}>Prénom</label>
              <input name="prenom" value={form.prenom} onChange={maj} required placeholder="ex. Léa" className={champ} />
            </div>
            <div className="flex flex-col gap-1">
              <label className={label}>Nom</label>
              <input name="nom" value={form.nom} onChange={maj} required placeholder="ex. Bernard" className={champ} />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className={label}>Adresse e-mail professionnelle</label>
            <input name="email" type="email" value={form.email} onChange={maj} required placeholder="nom@entreprise.com" className={champ} />
          </div>

          <div className="flex flex-col gap-1">
            <label className={label}>Rôle attribué</label>
            <select name="role" value={form.role} onChange={maj} className={`${champ} cursor-pointer`}>
              <option value="Membre">Membre (Consultation standard)</option>
              <option value="Analyste">Analyste (Création d'analyses et rapports)</option>
              <option value="Administrateur">Administrateur (Gestion complète des comptes)</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onFermer}
              className="px-5 py-2 rounded-full text-xs font-medium text-on-surface-variant hover:bg-surface-container-low"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="bg-gradient-to-tr from-[#e1306c] via-[#f77737] to-[#fcaf45] text-white px-5 py-2 rounded-full text-xs font-medium shadow-lg hover:opacity-95"
            >
              Créer et inviter
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}