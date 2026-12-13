import { Routes, Route, Navigate } from "react-router-dom";
import { raiseEntryUrl } from "./utils/appMode";
import QotdPage from "./pages/QotdPage";
import SprintPage from "./pages/SprintPage";
import ConceptMapsPage from "./pages/ConceptMapsPage";
import ZoomMapPage from "./pages/ZoomMapPage";
import TeaserPage from "./pages/TeaserPage";
import AdminWeeklyPage from "./pages/admin/AdminWeeklyPage";
import AdminDoubtsPage from "./pages/admin/AdminDoubtsPage";
import AdminInstituteEmailsPage from "./pages/admin/AdminInstituteEmailsPage";
import AskPage from "./pages/AskPage";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/layout/Layout";
import HelpPage from "./pages/HelpPage"; 
import BridgePage           from "./pages/BridgePage";
import PricingPage          from "./pages/PricingPage";
import VerifyPage           from "./pages/VerifyPage";
import VerifyEmailPage      from "./pages/VerifyEmailPage";
import DashboardPage        from "./pages/DashboardPage";
import MockPage             from "./pages/MockPage";
import MockTestPage         from "./pages/MockTestPage";
import AnalysisPage         from "./pages/AnalysisPage";
import QuizPage             from "./pages/QuizPage";
import PracticePage         from "./pages/PracticePage";
import PYQPage               from "./pages/PYQPage";
import PYQTestPage           from "./pages/PYQTestPage";
import PlannerPage          from "./pages/PlannerPage";
import WeightagePage        from "./pages/WeightagePage";
import LeaderboardPage      from "./pages/LeaderboardPage";
import BiologyPage          from "./pages/BiologyPage";
import PhysicsPage          from "./pages/PhysicsPage";
import ChemistryPage        from "./pages/ChemistryPage";
import MistakesPage         from "./pages/MistakesPage";
import ProfilePage          from "./pages/ProfilePage";
import ReferralPage         from "./pages/ReferralPage";
import ShortsPage           from "./pages/ShortsPage";
import JuniorHomePage       from "./pages/JuniorHomePage";
import ShareShortPage       from "./pages/ShareShortPage";
import CreatorAuthPage      from "./pages/creator/CreatorAuthPage";
import CreatorForgotPage      from "./pages/creator/CreatorForgotPage";
import CreatorTermsPage       from "./pages/creator/CreatorTermsPage";
import CreatorDashboard     from "./pages/creator/CreatorDashboard";
import AdminCreatorsPage    from "./pages/admin/AdminCreatorsPage";
import { hasActivePlan, isJunior, isJuniorFree, isSeniorFree } from "./utils/plan";
import FreeHome from "./components/home/FreeHome";
import ChallengePage from "./pages/ChallengePage";
import ParentPayPage from "./pages/ParentPayPage";
import AddParentPage from "./pages/AddParentPage";
import AllIndiaPage from "./pages/AllIndiaPage";
import AdminLayout          from "./components/admin/AdminLayout";
import AdminSummaryPage     from "./pages/admin/AdminSummaryPage";
import AdminGrowthPage      from "./pages/admin/AdminGrowthPage";
import AdminUsersPage       from "./pages/admin/AdminUsersPage";
import AdminQuestionsPage   from "./pages/admin/AdminQuestionsPage";
import AdminMockTestsPage   from "./pages/admin/AdminMockTestsPage";
import AdminFlashcardsPage  from "./pages/admin/AdminFlashcardsPage";
import AdminFormulasPage    from "./pages/admin/AdminFormulasPage";
import AdminShortsPage      from "./pages/admin/AdminShortsPage";
import BulkGeneratorPage    from "./pages/admin/BulkGeneratorPage";
import MockTestBuilderPage  from "./pages/admin/MockTestBuilderPage";
import AccountFramePage, { ExploreOpenPage } from "./pages/AccountFramePage";
import ExplorePage from "./pages/ExplorePage";
import AdminPartnersPage from "./pages/admin/AdminPartnersPage";
import PortalApp from "./portal/PortalApp";
import ConsoleApp from "./console/ConsoleApp";
import { isPortal, isConsole, portalMissing } from "./utils/brand";

// There is no local login here anymore — a session only ever starts via
// /bridge?token=... coming from the Raise Academy "YNeet" button.
function Guard({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="loading-screen">
      <div className="spinner"></div>
      <p style={{ color: "var(--text2)", fontSize: 14 }}>Loading YNeet...</p>
    </div>
  );
  if (!user) {
    window.location.replace(raiseEntryUrl());
    return null;
  }
  return children;
}

// Paid content is further gated behind an active subscription (the backend
// also enforces this on every API call — this is just for a clean redirect).
// Admins skip this — they don't need a paid plan to manage content.
// Class 6–8 students without a plan get in too, but only to the free pages
// (see <Paid> below and utils/plan.js).
function RequireSubscription({ children }) {
  const { user } = useAuth();
  if (user?.role === "admin") return children;
  // Free trial paused after 3 days until WhatsApp/email is confirmed (see backend utils/verification.js).
  if (user?.verification?.blocked) return <Navigate to="/verify" replace />;
  // No plan (trial over) → still allowed in, on the free tier (see isSeniorFree).
  return hasActivePlan(user) || isJuniorFree(user) || isSeniorFree(user) ? children : <Navigate to="/pricing" replace />;
}

// Pages that are not part of the free Class 6–8 tier send those students home.
// Free Class 9+ students (trial over) are sent to Pricing from paid pages.
function Paid({ children }) {
  const { user } = useAuth();
  if (isJuniorFree(user)) return <Navigate to="/" replace />;
  if (isSeniorFree(user)) return <Navigate to="/pricing" replace />;
  return children;
}

// Class 9+ only, plan or not (Class 6–8 go home).
function NotJunior({ children }) {
  const { user } = useAuth();
  return isJunior(user) ? <Navigate to="/" replace /> : children;
}

// Pages that are free for Class 6–8 but need a plan for Class 9+.
function PlanOrJunior({ children }) {
  const { user } = useAuth();
  return isSeniorFree(user) ? <Navigate to="/pricing" replace /> : children;
}

function Home() {
  const { user } = useAuth();
  if (isJuniorFree(user)) return <JuniorHomePage />;
  if (isSeniorFree(user)) return <FreeHome />;
  return <DashboardPage />;
}

// The /admin panel (content management + enrolled users) — role is synced
// from Raise Academy on every login, so it's granted/revoked over there.
function RequireAdmin({ children }) {
  const { user } = useAuth();
  return user?.role === "admin" ? children : <Navigate to="/" replace />;
}

export default function App() {
  // White-label hosts: a partner's student portal, or the partner console.
  if (isPortal()) return <PortalApp />;
  if (isConsole()) return <ConsoleApp />;
  if (portalMissing()) return <div className="loading-screen"><p style={{ color: "var(--text2)" }}>Portal not found. Check the link and try again.</p></div>;
  return (
    <Routes>
      <Route path="help" element={<HelpPage />} />
      <Route path="/bridge" element={<BridgePage />} />
      <Route path="/account" element={<AccountFramePage />} />
      <Route path="/explore" element={<ExplorePage />} />
      <Route path="/explore/open" element={<ExploreOpenPage />} />
      {/* Public share page for featured Shorts, and the creator area (own login). */}
      <Route path="/s/:id" element={<ShareShortPage />} />
      {/* Challenge a friend: public link shared on WhatsApp (no login needed to view). */}
      <Route path="/c/:attemptId" element={<ChallengePage />} />
      <Route path="/pay/:token" element={<ParentPayPage />} />
      <Route path="/add-parent/:token" element={<AddParentPage />} />
      <Route path="/creator/apply" element={<CreatorAuthPage mode="apply" />} />
      <Route path="/creator/login" element={<CreatorAuthPage mode="login" />} />
      <Route path="/creator/forgot" element={<CreatorForgotPage />} />
      <Route path="/creator/terms" element={<CreatorTermsPage />} />
      <Route path="/creator" element={<CreatorDashboard />} />
      <Route path="/pricing" element={<Guard><PricingPage /></Guard>} />
      <Route path="/qotd" element={<Guard><QotdPage /></Guard>} />
      <Route path="/sprint" element={<Guard><SprintPage /></Guard>} />
      <Route path="/maps" element={<Guard><ConceptMapsPage /></Guard>} />
      <Route path="/maps/:id" element={<Guard><ConceptMapsPage /></Guard>} />
      <Route path="/teaser" element={<Guard><TeaserPage /></Guard>} />
      <Route path="/ask" element={<Guard><AskPage /></Guard>} />
      <Route path="/verify" element={<Guard><VerifyPage /></Guard>} />
      {/* Refer & Earn outside the app shell, for students on Pricing / Verify. */}
      <Route path="/invite" element={<Guard><div className="container" style={{ maxWidth: 760, margin: "0 auto", padding: 16 }}><a href="/" style={{ fontSize: 13 }}>← Back to YNeet</a><ReferralPage /></div></Guard>} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />

      <Route path="/admin" element={<Guard><RequireAdmin><AdminLayout /></RequireAdmin></Guard>}>
        <Route index                element={<AdminSummaryPage />} />
        <Route path="growth"        element={<AdminGrowthPage />} />
        <Route path="users"         element={<AdminUsersPage />} />
        <Route path="questions"     element={<AdminQuestionsPage />} />
        <Route path="mocktests"     element={<AdminMockTestsPage />} />
        <Route path="flashcards"    element={<AdminFlashcardsPage />} />
        <Route path="formulas"      element={<AdminFormulasPage />} />
        <Route path="shorts"        element={<AdminShortsPage />} />
        <Route path="creators"      element={<AdminCreatorsPage />} />
        <Route path="partners"      element={<AdminPartnersPage />} />
        <Route path="weekly"        element={<AdminWeeklyPage />} />
        <Route path="doubts"        element={<AdminDoubtsPage />} />
        <Route path="institute-emails" element={<AdminInstituteEmailsPage />} />
        <Route path="bulk-generator" element={<BulkGeneratorPage />} />
        <Route path="mock-builder"  element={<MockTestBuilderPage />} />
      </Route>

      <Route path="/" element={<Guard><RequireSubscription><Layout /></RequireSubscription></Guard>}>
        <Route index                 element={<Home />} />
        <Route path="mock"           element={<MockPage />} />
        {/* Biology Zoom Map — free to browse; its 5-MCQ practice needs a plan (backend 402). */}
        <Route path="zoom"           element={<ZoomMapPage />} />
        {/* Free weekly All-India mock — open to every Class 9+ student, plan or not. */}
        <Route path="all-india"      element={<NotJunior><AllIndiaPage /></NotJunior>} />
        <Route path="mock/:attemptId/start"    element={<MockTestPage />} />
        <Route path="mock/:attemptId/analysis" element={<AnalysisPage />} />
        <Route path="shorts"         element={<PlanOrJunior><ShortsPage /></PlanOrJunior>} />
        <Route path="quiz"           element={<PlanOrJunior><QuizPage /></PlanOrJunior>} />
        <Route path="practice"       element={<Paid><PracticePage /></Paid>} />
        <Route path="pyq"            element={<Paid><PYQPage /></Paid>} />
        <Route path="pyq/:year"      element={<Paid><PYQPage /></Paid>} />
        <Route path="pyq/:year/test" element={<Paid><PYQTestPage /></Paid>} />
        <Route path="planner"        element={<Paid><PlannerPage /></Paid>} />
        <Route path="weightage"      element={<Paid><WeightagePage /></Paid>} />
        <Route path="leaderboard"    element={<Paid><LeaderboardPage /></Paid>} />
        <Route path="biology"        element={<Paid><BiologyPage /></Paid>} />
        <Route path="physics"        element={<Paid><PhysicsPage /></Paid>} />
        <Route path="chemistry"      element={<Paid><ChemistryPage /></Paid>} />
        <Route path="mistakes"       element={<Paid><MistakesPage /></Paid>} />
        <Route path="profile"        element={<ProfilePage />} />
        {/* Open to every student — free days matter most once the trial is over. */}
        <Route path="referral"       element={<ReferralPage />} />
      </Route>
    </Routes>
  );
}
