import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import UserFilters from '../components/admin/UserFilters'
import UserRow from '../components/admin/UserRow'
import CreateUserModal from '../components/admin/CreateUserModal'
import Pagination from '../components/admin/Pagination'
import Supervision from '../components/admin/Supervision'
import Toast from '../components/admin/Toast'
import { adminApi, errorMessage } from '../api/client'
import { ErrorState, Loader } from '../components/common/States'
import { useAuth } from '../auth/AuthContext'
import { DASH } from '../utils/format'

const PAGE_SIZE = 20

function Utilisateurs() {
  const { user: moi } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [recherche, setRecherche] = useState('')
  const [terme, setTerme] = useState('') // recherche appliquée (après une courte pause de frappe)
  const [filtre, setFiltre] = useState('tous')
  const [role, setRole] = useState('all')
  const [page, setPage] = useState(1)
  const [modalOuvert, setModalOuvert] = useState(false)
  const [toast, setToast] = useState(null)
  const [busy, setBusy] = useState(false)

  const afficherToast = (message, avertissement = false) => {
    setToast({ message, avertissement })
    setTimeout(() => setToast(null), 2600)
  }

  // Recherche : on attend 300 ms après la dernière frappe avant d'interroger le serveur
  useEffect(() => {
    const t = setTimeout(() => { setTerme(recherche.trim()); setPage(1) }, 300)
    return () => clearTimeout(t)
  }, [recherche])

  const load = useCallback(async () => {
    setError('')
    try {
      setData(await adminApi.list({
        page, page_size: PAGE_SIZE,
        ...(terme ? { search: terme } : {}),
        ...(filtre !== 'tous' ? { status: filtre } : {}),
        ...(role !== 'all' ? { role } : {}),
      }))
    } catch (err) {
      setError(errorMessage(err))
    }
  }, [page, terme, filtre, role])

  useEffect(() => { load() }, [load])

  async function action(fn, succes, avertissement = false) {
    setBusy(true)
    try {
      await fn()
      afficherToast(succes, avertissement)
      await load()
    } catch (err) {
      afficherToast(errorMessage(err), true)
    } finally {
      setBusy(false)
    }
  }

  const toggleStatut = (u) => {
    const suspendre = u.status === 'active'
    action(() => adminApi.setStatus(u.id, suspendre ? 'inactive' : 'active'),
      suspendre ? `${u.full_name} est suspendu(e)` : `${u.full_name} est réactivé(e)`, suspendre)
  }

  const changerRole = (u, nouveauRole) => action(() => adminApi.setRole(u.id, nouveauRole), `Rôle de ${u.full_name} modifié`)

  const supprimer = (u) => {
    if (!window.confirm(`Supprimer définitivement ${u.full_name} et toutes ses analyses ?`)) return
    action(() => adminApi.remove(u.id), `${u.full_name} a été supprimé(e)`, true)
  }

  async function creer(form) {
    await adminApi.invite(form) // l'erreur éventuelle est affichée dans la fenêtre
    setModalOuvert(false)
    afficherToast(`${form.first_name} ${form.last_name} a été invité(e)`)
    load()
  }

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1
  const compteurs = data
    ? { tous: data.counters.all, active: data.counters.active, inactive: data.counters.inactive, invited: data.counters.invited }
    : { tous: DASH, active: DASH, inactive: DASH, invited: DASH }

  return (
    <>
      <div className="flex items-center justify-end gap-4 flex-wrap">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[18px] pointer-events-none">search</span>
            <input
              type="search"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher un utilisateur..."
              aria-label="Rechercher un utilisateur"
              className="pl-10 pr-4 py-2 bg-surface-container-lowest text-on-surface text-sm placeholder:text-on-surface-variant/50 rounded-full shadow-sm focus:outline-none focus:ring-2 focus:ring-secondary/30 w-56 md:w-64"
            />
          </div>
          <button
            type="button"
            onClick={() => setModalOuvert(true)}
            className="inline-flex items-center gap-2 bg-gradient-to-tr from-[#e1306c] via-[#f77737] to-[#fcaf45] text-white px-5 py-2.5 rounded-full text-xs font-medium shadow-lg hover:opacity-95 active:scale-[0.98] transition"
          >
            <span className="material-symbols-outlined text-[18px]">person_add</span>
            Inviter un utilisateur
          </button>
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={load} />}

      <div className="w-full bg-surface-container-lowest rounded-3xl shadow-sm overflow-hidden">
        <UserFilters
          filtre={filtre}
          onFiltre={(f) => { setFiltre(f); setPage(1) }}
          role={role}
          onRole={(r) => { setRole(r); setPage(1) }}
          compteurs={compteurs}
        />

        {!data ? (
          <Loader label="Chargement des utilisateurs…" />
        ) : (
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
                {data.items.map((u) => (
                  <UserRow
                    key={u.id}
                    user={u}
                    estMoi={u.id === moi.id}
                    busy={busy}
                    onToggleStatut={toggleStatut}
                    onRole={changerRole}
                    onSupprimer={supprimer}
                  />
                ))}
                {data.items.length === 0 && (
                  <tr>
                    <td colSpan="5" className="py-12 text-center text-sm text-on-surface-variant">
                      Aucun utilisateur ne correspond à votre recherche.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {data && (
          <Pagination page={page} totalPages={totalPages} onPage={setPage}>
            Affichage de <span className="font-medium text-on-surface">{data.items.length}</span> utilisateur(s) sur {data.total}
          </Pagination>
        )}
      </div>

      <CreateUserModal ouvert={modalOuvert} onFermer={() => setModalOuvert(false)} onCreer={creer} />
      <Toast toast={toast} />
    </>
  )
}

const ONGLETS = [
  { cle: 'utilisateurs', label: 'Utilisateurs', icone: 'group' },
  { cle: 'supervision', label: 'Supervision', icone: 'monitoring' },
]

export default function Administration() {
  const [params, setParams] = useSearchParams() // l'onglet est dans l'adresse : il reste ouvert après F5
  const onglet = params.get('onglet') === 'supervision' ? 'supervision' : 'utilisateurs'

  return (
    <div className="flex flex-col gap-4 py-space-lg">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="font-headline-lg text-headline-lg text-on-surface font-light">Administration</h1>
        <nav className="flex items-center gap-space-xs p-1 bg-surface-container-low rounded-full w-fit" aria-label="Sections de l'administration">
          {ONGLETS.map((o) => (
            <button
              key={o.cle}
              type="button"
              aria-current={onglet === o.cle ? 'page' : undefined}
              onClick={() => setParams(o.cle === 'supervision' ? { onglet: o.cle } : {})}
              className={`px-5 py-2.5 rounded-full font-label-inline text-label-inline flex items-center gap-space-xs transition-colors ${
                onglet === o.cle
                  ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className={`material-symbols-outlined text-[18px] ${onglet === o.cle ? 'text-primary' : ''}`}>{o.icone}</span>
              {o.label}
            </button>
          ))}
        </nav>
      </div>
      {onglet === 'supervision' ? <Supervision /> : <Utilisateurs />}
    </div>
  )
}
