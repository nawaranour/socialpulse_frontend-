import { useLocation } from 'react-router-dom'
import ErreurFichier from '../components/erreurs/ErreurFichier'

export default function Erreurs() {
  // Détails d'un import refusé, transmis par la page Nouvelle analyse
  const { state } = useLocation()
  const erreur = state?.missing_columns ? state : null

  return (
    <div className="w-full max-w-6xl mx-auto py-space-lg">
      <ErreurFichier erreur={erreur} />
    </div>
  )
}
