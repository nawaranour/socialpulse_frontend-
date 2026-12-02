import { Routes, Route } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import AppLayout from "./layouts/AppLayout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import NewAnalysis from "./pages/NewAnalysis";
import Placeholder from "./pages/Placeholder";
import AnalysisProgress from "./pages/AnalysisProgress";
import CleaningReport from "./pages/CleaningReport";
import Dashboard from "./pages/Dashboard";
import TestPost from "./pages/TestPost";

export default function App() {
  return (
    <Routes>
      {/* Pages publiques avec header + footer du site */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
      </Route>

      <Route path="/connexion" element={<Login />} />
      <Route path="/inscription" element={<Login />} />

      {/* Espace connecté avec header + barre latérale */}
      <Route element={<AppLayout />}>
        <Route path="/nouvelle-analyse" element={<NewAnalysis />} />
        <Route path="/analyses" element={<Placeholder title="Mes analyses" />} />
        <Route path="/tableau-de-bord" element={<Dashboard />} />
        <Route path="/recommandations" element={<TestPost />} />
        <Route path="/rapport" element={<Placeholder title="Rapport" />} />
        <Route path="/administration" element={<Placeholder title="Administration" />} />
        <Route path="/profil" element={<Placeholder title="Gestion du profil" />} />
        <Route path="/analyses/suivi" element={<AnalysisProgress />} />
        <Route path="/analyses/nettoyage" element={<CleaningReport />} />
        
      </Route>
    </Routes>
  );
}