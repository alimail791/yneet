import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { hasActivePlan } from "../utils/plan";
import { brand } from "../utils/brand";
import Layout from "../components/layout/Layout";
import PortalAuthPage from "./PortalAuthPage";
import PortalPricingPage from "./PortalPricingPage";
import PortalSupportPage from "./PortalSupportPage";
import LegalPage from "../legal/LegalPages";
import DashboardPage from "../pages/DashboardPage";
import MockPage from "../pages/MockPage";
import MockTestPage from "../pages/MockTestPage";
import AnalysisPage from "../pages/AnalysisPage";
import AllIndiaPage from "../pages/AllIndiaPage";
import QuizPage from "../pages/QuizPage";
import PracticePage from "../pages/PracticePage";
import PYQPage from "../pages/PYQPage";
import PYQTestPage from "../pages/PYQTestPage";
import PlannerPage from "../pages/PlannerPage";
import WeightagePage from "../pages/WeightagePage";
import LeaderboardPage from "../pages/LeaderboardPage";
import BiologyPage from "../pages/BiologyPage";
import PhysicsPage from "../pages/PhysicsPage";
import ChemistryPage from "../pages/ChemistryPage";
import MistakesPage from "../pages/MistakesPage";
import ProfilePage from "../pages/ProfilePage";

// A partner's white-label portal: the same tests and study pages as YNeet, but
// its own login, plans and support pages, and nothing that leads to YNeet.
function Guard({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner"></div><p style={{ color: "var(--text2)", fontSize: 14 }}>Loading {brand().name}...</p></div>;
  return user ? children : <Navigate to="/login" replace />;
}
function RequirePlan({ children }) {
  const { user } = useAuth();
  return hasActivePlan(user) ? children : <Navigate to="/pricing" replace />;
}

export default function PortalApp() {
  return (
    <Routes>
      <Route path="/login" element={<PortalAuthPage mode="login" />} />
      <Route path="/register" element={<PortalAuthPage mode="register" />} />
      <Route path="/support" element={<PortalSupportPage />} />
      <Route path="/terms" element={<LegalPage kind="terms" />} />
      <Route path="/privacy" element={<LegalPage kind="privacy" />} />
      <Route path="/refund-policy" element={<LegalPage kind="refund-policy" />} />
      <Route path="/shipping-policy" element={<LegalPage kind="shipping-policy" />} />
      <Route path="/contact" element={<LegalPage kind="contact" />} />
      <Route path="/pricing" element={<Guard><PortalPricingPage /></Guard>} />
      <Route path="/" element={<Guard><RequirePlan><Layout /></RequirePlan></Guard>}>
        <Route index element={<DashboardPage />} />
        <Route path="mock" element={<MockPage />} />
        <Route path="mock/:attemptId/start" element={<MockTestPage />} />
        <Route path="mock/:attemptId/analysis" element={<AnalysisPage />} />
        <Route path="all-india" element={<AllIndiaPage />} />
        <Route path="quiz" element={<QuizPage />} />
        <Route path="practice" element={<PracticePage />} />
        <Route path="pyq" element={<PYQPage />} />
        <Route path="pyq/:year" element={<PYQPage />} />
        <Route path="pyq/:year/test" element={<PYQTestPage />} />
        <Route path="planner" element={<PlannerPage />} />
        <Route path="weightage" element={<WeightagePage />} />
        <Route path="leaderboard" element={<LeaderboardPage />} />
        <Route path="biology" element={<BiologyPage />} />
        <Route path="physics" element={<PhysicsPage />} />
        <Route path="chemistry" element={<ChemistryPage />} />
        <Route path="mistakes" element={<MistakesPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
