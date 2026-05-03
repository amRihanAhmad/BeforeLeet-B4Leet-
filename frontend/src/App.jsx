import { Routes, Route, Navigate } from "react-router";
import { useDispatch, useSelector } from 'react-redux';
import { checkAuth } from "./authSlice";
import { useEffect } from "react";

// Pages
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Landing from "./pages/Landing";
import Problems from "./pages/Problems";
import Profile from "./pages/Profile";
import ProblemPage from "./pages/ProblemPage";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";
import ForgotPassword from "./pages/ForgotPassword";

// Admin Components
import AdminPanel from "./components/AdminPanel";
import AdminVideo from "./components/AdminVideo";
import AdminDelete from "./components/AdminDelete";
import AdminUpload from "./components/AdminUpload";

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, user, loading } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-base-200">
        <div className="text-center">
          <span className="loading loading-spinner loading-lg text-primary"></span>
          <p className="mt-4 text-base-content/60">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={isAuthenticated ? <Navigate to="/problems" /> : <Login />} />
      <Route path="/signup" element={isAuthenticated ? <Navigate to="/problems" /> : <Signup />} />
      <Route path="/forgot-password" element={isAuthenticated ? <Navigate to="/problems" /> : <ForgotPassword />} />

      {/* Problems - accessible to all but shows different content */}
      <Route path="/problems" element={<Problems />} />

      {/* Protected Routes */}
      <Route
        path="/profile"
        element={isAuthenticated ? <Profile /> : <Navigate to="/login" />}
      />
      <Route
        path="/problem/:problemId"
        element={isAuthenticated ? <ProblemPage /> : <Navigate to="/login" />}
      />

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={isAuthenticated && user?.role === 'admin' ? <Admin /> : <Navigate to="/" />}
      />
      <Route
        path="/admin/create"
        element={isAuthenticated && user?.role === 'admin' ? <AdminPanel /> : <Navigate to="/" />}
      />
      <Route
        path="/admin/delete"
        element={isAuthenticated && user?.role === 'admin' ? <AdminDelete /> : <Navigate to="/" />}
      />
      <Route
        path="/admin/video"
        element={isAuthenticated && user?.role === 'admin' ? <AdminVideo /> : <Navigate to="/" />}
      />
      <Route
        path="/admin/upload/:problemId"
        element={isAuthenticated && user?.role === 'admin' ? <AdminUpload /> : <Navigate to="/" />}
      />

      {/* Catch all - 404 page */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
