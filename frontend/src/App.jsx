import { Routes, Route, Navigate, useLocation } from "react-router";
import { lazy, Suspense, useEffect } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { checkAuth } from "./authSlice";
import { Spinner } from "@/components/ui/spinner";
import { Toaster } from "sonner";
import ErrorBoundary from "./components/ErrorBoundary";

// Eager-load auth pages (small, commonly hit)
import Login from "./Pages/Login";
import Signup from "./Pages/Signup";
import LandingPage from "./Pages/LandingPage";

// Lazy-load everything else — split into separate chunks
const Homepage = lazy(() => import("./Pages/Homepage"));
const Admin = lazy(() => import("./Pages/Admin"));
const ProblemPage = lazy(() => import("./Pages/ProblemPage"));
const AdminPanel = lazy(() => import("./components/AdminPanel"));
const AdminDelete = lazy(() => import("./components/AdminDelete"));
const AdminUpload = lazy(() => import("./components/AdminUpload"));
const AdminVideo = lazy(() => import("./components/AdminVideo"));
const AdminUpdate = lazy(() => import("./components/AdminUpdate"));
const AdminUpdateList = lazy(() => import("./components/AdminUploadList"));
const AdminContests = lazy(() => import("./Pages/AdminContests"));
const ForgotPassword = lazy(() => import("./Pages/ForgetPassword"));
const ResetPassword = lazy(() => import("./Pages/ResetPassword"));
const VerifyEmail = lazy(() => import("./Pages/VerifyEmail"));
const ProfilePage = lazy(() => import("./Pages/ProfilePage"));
const ContestPage = lazy(() => import("./Pages/ContestPage"));
const AIInterviewerPage = lazy(() => import("./Pages/AIInterviewerPage"));
const DSAVisualizerPage = lazy(() => import("./Pages/DSAVisualizerPage"));
const MultiplayerGamePage = lazy(() => import("./Pages/MultiplayerGamePage"));
const LeaderboardPage = lazy(() => import("./Pages/LeaderboardPage"));
const AdminDailyPage = lazy(() => import("./Pages/AdminDaily"));

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0a0f' }}>
    <Spinner size="lg" />
  </div>
);



function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    // Reset scroll immediately
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    // Also reset after a frame to catch late-rendering components
    const raf = requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    });
    return () => cancelAnimationFrame(raf);
  }, [pathname]);
  return null;
}

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, user, loading } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  return (
    <>
      {/* ✅ ALWAYS mounted */}
      <Toaster richColors position="top-right" />
      <ScrollToTop />

      {loading ? (
        <div className="min-h-screen flex items-center justify-center">
          <Spinner size="lg" />
        </div>
      ) : (

        <ErrorBoundary>
        <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route
            path="/"
            element={
              isAuthenticated ? <Homepage /> : <LandingPage />
            }
          />
          <Route
            path="/home"
            element={
              isAuthenticated ? <Homepage /> : <Navigate to="/signup" />
            }
          />
          <Route
            path="/login"
            element={
              isAuthenticated ? <Navigate to="/" /> : <Login />
            }
          />
          <Route
            path="/signup"
            element={
              isAuthenticated ? <Navigate to="/" /> : <Signup />
            }
          />
          <Route
            path="/admin"
            element={
              isAuthenticated && user?.role === "admin"
                ? <Admin />
                : <Navigate to="/" />
            }
          />
          <Route
            path="/admin/create"
            element={
              isAuthenticated && user?.role === "admin"
                ? <AdminPanel />
                : <Navigate to="/" />
            }
          />
          <Route
            path="/admin/update"
            element={
              isAuthenticated && user?.role === "admin"
                ? <AdminUpdateList />  // New component that lists problems
                : <Navigate to="/" />
            }
          />
          <Route
            path="/admin/update/:id"
            element={
              isAuthenticated && user?.role === "admin"
                ? <AdminUpdate />
                : <Navigate to="/" />
            }
          />
          <Route
            path="/admin/delete"
            element={
              isAuthenticated && user?.role === "admin"
                ? <AdminDelete />
                : <Navigate to="/" />
            }
          />
          <Route
            path="/admin/video"
            element={
              isAuthenticated && user?.role === "admin"
                ? <AdminVideo />
                : <Navigate to="/" />
            }
          />
          <Route
            path="/admin/upload/:problemId"
            element={
              isAuthenticated && user?.role === "admin"
                ? <AdminUpload />
                : <Navigate to="/" />
            }
          />
          <Route
            path="/admin/contests"
            element={
              isAuthenticated && user?.role === "admin"
                ? <AdminContests />
                : <Navigate to="/" />
            }
          />
          <Route path="/problem/:problemId" element={isAuthenticated ? <ProblemPage /> : <Navigate to="/login" />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/verify-email/:token" element={<VerifyEmail />} />
          <Route path="/profile/:userId" element={<ProfilePage />} />

          {/* New Features Routes */}

          <Route path="/contests" element={isAuthenticated ? <ContestPage /> : <Navigate to="/signup" />} />
          <Route path="/interview" element={isAuthenticated ? <AIInterviewerPage /> : <Navigate to="/signup" />} />
          <Route path="/visualizer" element={isAuthenticated ? <DSAVisualizerPage /> : <Navigate to="/signup" />} />
          <Route path="/multiplayer" element={isAuthenticated ? <MultiplayerGamePage /> : <Navigate to="/signup" />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route
            path="/admin/daily"
            element={
              isAuthenticated && user?.role === "admin"
                ? <AdminDailyPage />
                : <Navigate to="/" />
            }
          />
        </Routes>
        </Suspense>
        </ErrorBoundary>
      )}
    </>
  );
}
export default App;