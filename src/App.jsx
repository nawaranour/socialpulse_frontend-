import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import AppLayout from './layouts/AppLayout'
import Home from './pages/Home'
import Login from './pages/Login'
import NewAnalysis from './pages/NewAnalysis'
import Placeholder from './pages/Placeholder'
import AnalysisProgress from './pages/AnalysisProgress'
import CleaningReport from './pages/CleaningReport'
import Dashboard from './pages/Dashboard'
import TestPost from './pages/TestPost'
import MesAnalyses from './pages/MesAnalyses'
import Administration from './pages/Administration'
import Erreurs from './pages/Erreurs'
import Profil from './pages/Profil'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
      </Route>

      <Route path="/connexion" element={<Login />} />
      <Route path="/inscription" element={<Login />} />

      <Route element={<AppLayout />}>
        <Route path="/nouvelle-analyse" element={<NewAnalysis />} />
        <Route path="/mes-analyses" element={<MesAnalyses />} />
        <Route path="/analyses" element={<Navigate to="/mes-analyses" replace />} />
        <Route path="/tableau-de-bord" element={<Dashboard />} />
        <Route path="/recommandations" element={<TestPost />} />
        <Route path="/prediction" element={<Navigate to="/recommandations" replace />} />
        <Route path="/rapport" element={<Placeholder title="Rapport" />} />
        <Route path="/administration" element={<Administration />} />
        <Route path="/profil" element={<Profil />} />
        <Route path="/erreurs" element={<Erreurs />} />
        <Route path="/analyses/suivi" element={<AnalysisProgress />} />
        <Route path="/analyses/nettoyage" element={<CleaningReport />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
