import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/layout/Layout'
import MesAnalyses from './pages/MesAnalyses'
import Administration from './pages/Administration'
import Erreurs from './pages/Erreurs'
import Profil from './pages/Profil'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/mes-analyses" />} />
        <Route path="/mes-analyses" element={<MesAnalyses />} />
        <Route path="/administration" element={<Administration />} />
         <Route path="/erreurs" element={<Erreurs />} />
         <Route path="/profil" element={<Profil />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}