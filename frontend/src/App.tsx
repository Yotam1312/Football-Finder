import { lazy, Suspense } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { BottomNav } from './components/BottomNav';
import { ErrorBoundary } from './components/ErrorBoundary';
// HomePage is the landing page, so it is loaded immediately with the main bundle.
import { HomePage } from './pages/HomePage';

// All other pages are loaded on demand (code splitting) — the browser only downloads
// a page's code the first time the user visits it. This keeps the first load small;
// e.g. the Leaflet map library is only downloaded when a stadium page is opened.
// lazy() needs a default export, so .then() maps each page's named export to `default`.
const ResultsPage = lazy(() => import('./pages/ResultsPage').then(m => ({ default: m.ResultsPage })));
const MatchDetailPage = lazy(() => import('./pages/MatchDetailPage').then(m => ({ default: m.MatchDetailPage })));
const FanBasePage = lazy(() => import('./pages/FanBasePage').then(m => ({ default: m.FanBasePage })));
const TeamFanBasePage = lazy(() => import('./pages/TeamFanBasePage').then(m => ({ default: m.TeamFanBasePage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then(m => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/RegisterPage').then(m => ({ default: m.RegisterPage })));
const WelcomePage = lazy(() => import('./pages/WelcomePage').then(m => ({ default: m.WelcomePage })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then(m => ({ default: m.ProfilePage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then(m => ({ default: m.ContactPage })));
const StadiumGuidePage = lazy(() => import('./pages/StadiumGuidePage').then(m => ({ default: m.StadiumGuidePage })));
const StadiumDetailPage = lazy(() => import('./pages/StadiumDetailPage').then(m => ({ default: m.StadiumDetailPage })));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage').then(m => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage').then(m => ({ default: m.ResetPasswordPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then(m => ({ default: m.AdminPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

// AnimatePresence enables smooth page transition animations.
// key={location.pathname} tells Framer Motion when a route change happens.
export default function App() {
  const location = useLocation();
  return (
    <>
      <Navbar />
      {/* ErrorBoundary shows a "Something went wrong" screen if a page crashes, instead of a
          blank white page. resetKey clears the error when the user navigates elsewhere. */}
      <ErrorBoundary resetKey={location.pathname}>
      {/* Suspense shows a blank page area while a lazy-loaded page's code downloads (usually a split second) */}
      <Suspense fallback={<div className="min-h-screen bg-gray-50" />}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/"          element={<HomePage />} />
            <Route path="/results"   element={<ResultsPage />} />
            <Route path="/match/:id" element={<MatchDetailPage />} />
            {/* FanBase hub — all 3 steps handled by one component via useParams */}
            <Route path="/fanbase"                    element={<FanBasePage />} />
            <Route path="/fanbase/:country"           element={<FanBasePage />} />
            <Route path="/fanbase/:country/:league"   element={<FanBasePage />} />
            {/* Team FanBase page — /fanbase/team/:teamId is a static prefix "team", beats dynamic :country */}
            <Route path="/fanbase/team/:teamId"       element={<TeamFanBasePage />} />
            {/* Auth pages — Phase 9 */}
            <Route path="/login"    element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/welcome"  element={<WelcomePage />} />
            <Route path="/profile"  element={<ProfilePage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password"  element={<ResetPasswordPage />} />
            {/* Moderation — only usable by admins (ADMIN_EMAILS in backend/.env) */}
            <Route path="/admin"    element={<AdminPage />} />
            {/* Stadium Guide hub — sidebar + grid layout */}
            <Route path="/stadiums" element={<StadiumGuidePage />} />
            {/* Stadium detail — full transport guide */}
            <Route path="/stadiums/:stadiumId" element={<StadiumDetailPage />} />
            {/* Redirect old Transport page URL to new Stadium Guide hub */}
            <Route path="/transport" element={<Navigate to="/stadiums" replace />} />
            {/* Static info pages — Phase 5 polish */}
            <Route path="/contact"   element={<ContactPage />} />
            {/* Catch-all — must be the last route; shows 404 page for unknown URLs */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AnimatePresence>
      </Suspense>
      </ErrorBoundary>
      {/* BottomNav is outside AnimatePresence so it does not animate on route changes */}
      <BottomNav />
    </>
  );
}
