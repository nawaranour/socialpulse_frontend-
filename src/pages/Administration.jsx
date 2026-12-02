import { useState, useMemo } from 'react'
import { utilisateursInitiaux } from '../data/utilisateurs'
import UserFilters from '../components/admin/UserFilters'
import UserRow from '../components/admin/UserRow'
import CreateUserModal from '../components/admin/CreateUserModal'
import Toast from '../components/admin/Toast'

export default function Administration() {
  const [utilisateurs, setUtilisateurs] = useState(utilisateursInitiaux)
  const [recherche, setRecherche] = useState('')
  const [filtre, setFiltre] = useState('tous')
  const [role, setRole] = useState('all')
  const [modalOuvert, setModalOuvert] = useState(false)
  const [toast, setToast] = useState(null)

  const afficherToast = (message, avertissement = false) => {
    setToast({ message, avertissement })
    setTimeout(() => setToast(null), 2600)
  }

  const compteurs = {
    tous: utilisateurs.length,
    actif: utilisateurs.filter((u) => u.statut === 'actif').length,
    inactif: utilisateurs.filter((u) => u.statut === 'inactif').length,
  }

  const visibles = useMemo(() => {
    const terme = recherche.toLowerCase().trim()
    return utilisateurs.filter((u) => {
      const okStatut = filtre === 'tous' || u.statut === filtre
      const okRole = role === 'all' || u.role === role
      const okRecherche =
        !terme || `${u.nom} ${u.email} ${u.role}`.toLowerCase().includes(terme)
      return okStatut && okRole && okRecherche
    })
  }, [utilisateurs, recherche, filtre, role])

  const toggleStatut = (id) => {
    const cible = utilisateurs.find((u) => u.id === id)
    const suspendre = cible.statut === 'actif'
    setUtilisateurs(
      utilisateurs.map((u) =>
        u.id === id
          ? {
              ...u,
              statut: suspendre ? 'inactif' : 'actif',
              connexion: suspendre ? 'Compte mis en pause' : 'Compte réactivé',
            }
          : u
      )
    )
    afficherToast(suspendre ? 'Utilisateur suspendu avec succès' : 'Compte réactivé', suspendre)
  }

  const supprimer = (id) => {
    const cible = utilisateurs.find((u) => u.id === id)
    setUtilisateurs(utilisateurs.filter((u) => u.id !== id))
    afficherToast(`${cible.nom} a été supprimé`, true)
  }

  const creer = ({ prenom, nom, email, role }) => {
    const nouveau = {
      id: Date.now(),
      nom: `${prenom} ${nom}`,
      email,
      role,
      statut: 'actif',
      connexion: 'Invitation en attente',
      avatar: 'initiales',
    }
    setUtilisateurs([nouveau, ...utilisateurs])
    setModalOuvert(false)
    afficherToast(`${prenom} ${nom} a été invité`)
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Barre du haut : recherche + création */}
      <div className="flex items-center justify-end gap-4 flex-wrap">
        <div className="relative flex items-center">
          <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[18px] pointer-events-none">
            search
          </span>
          <input
            type="text"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher un membre..."
            className="pl-10 pr-4 py-2 bg-white text-sm placeholder:text-on-surface-variant/50 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-secondary/30 w-56 md:w-64"
          />
        </div>
        <button
          type="button"
          onClick={() => setModalOuvert(true)}
          className="inline-flex items-center gap-2 bg-gradient-to-tr from-[#e1306c] via-[#f77737] to-[#fcaf45] text-white px-5 py-2.5 rounded-full text-xs font-medium shadow-lg hover:opacity-95 active:scale-[0.98] transition"
        >
          <span className="material-symbols-outlined text-[18px]">person_add</span>
          Créer un utilisateur
        </button>
      </div>

      {/* Carte principale */}
      <div className="w-full bg-white rounded-3xl shadow-sm overflow-hidden">
        <UserFilters filtre={filtre} onFiltre={setFiltre} role={role} onRole={setRole} compteurs={compteurs} />

        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low/50 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                <th className="py-4 pl-10 pr-4">Utilisateur</th>
                <th className="py-4 px-4">Adresse e-mail</th>
                <th className="py-4 px-4">Rôle</th>
                <th className="py-4 px-4">Statut</th>
                <th className="py-4 pl-4 pr-10 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((u) => (
                <UserRow key={u.id} user={u} onToggleStatut={toggleStatut} onSupprimer={supprimer} />
              ))}
              {visibles.length === 0 && (
                <tr>
                  <td colSpan="5" className="py-12 text-center text-sm text-on-surface-variant">
                    Aucun utilisateur ne correspond à votre recherche.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-10 py-4 flex items-center justify-between text-xs text-on-surface-variant/70">
          <span>
            Affichage de <span className="font-medium text-on-surface">{visibles.length}</span> utilisateurs sur{' '}
            {utilisateurs.length}
          </span>
          <div className="flex items-center gap-2">
            <button type="button" disabled className="p-1 rounded-full text-on-surface-variant/40 cursor-not-allowed">
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>
            <span className="text-on-surface font-medium px-2">Page 1</span>
            <button type="button" disabled className="p-1 rounded-full text-on-surface-variant/40 cursor-not-allowed">
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>
          </div>
        </div>
      </div>

      <CreateUserModal ouvert={modalOuvert} onFermer={() => setModalOuvert(false)} onCreer={creer} />
      <Toast toast={toast} />
    </div>
  )
}