import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "./layout/MainLayout";
import Dashboard from "./pages/Dashboard";
import Incidents from "./pages/Incidents";
import NewIncident from "./pages/NewIncident";
import AIAnalysis from "./pages/AIAnalysis";
import IncidentDetail from "./pages/IncidentDetail";
import UsersPage from "./pages/Users";
import SettingsPage from "./pages/Settings";

function IncidentsPlaceholder({ title }: { title: string }) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>Este módulo se implementará en la siguiente fase.</p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route
            path="/incidents"
            element={<Incidents />}
          />
          <Route
            path="/incidents/new"
            element={<NewIncident />}
          />
          <Route
            path="/incidents/:id"
            element={<IncidentDetail />}
          />
          <Route
            path="/ai-analysis"
            element={<AIAnalysis />}
          />
          <Route
            path="/users"
            element={<UsersPage />}
          />
          <Route
            path="/settings"
            element={<SettingsPage />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}