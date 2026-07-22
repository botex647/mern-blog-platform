import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";

import Navbar       from "./components/layout/Navbar";
import HomePage     from "./pages/HomePage";
import LoginPage    from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import PostPage     from "./pages/PostPage";
import CreatePostPage from "./pages/CreatePostPage";
import EditPostPage   from "./pages/EditPostPage";
import ProfilePage  from "./pages/ProfilePage";
import TodoPage     from "./pages/TodoPage";
import AiPage       from "./pages/AiPage";

import "./index.css";

// ─── Private Route Guard ──────────────────────────────────────
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner" />;
  return user ? children : <Navigate to="/login" replace />;
};

// ─── Redirect if already logged in ───────────────────────────
const PublicOnlyRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner" />;
  return !user ? children : <Navigate to="/" replace />;
};

function AppRoutes() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/"           element={<HomePage />} />
        <Route path="/posts/:id"  element={<PostPage />} />
        <Route path="/profile/:userId" element={<ProfilePage />} />

        <Route path="/login"    element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
        <Route path="/register" element={<PublicOnlyRoute><RegisterPage /></PublicOnlyRoute>} />

        <Route path="/create"   element={<PrivateRoute><CreatePostPage /></PrivateRoute>} />
        <Route path="/edit/:id" element={<PrivateRoute><EditPostPage /></PrivateRoute>} />
        <Route path="/todos"    element={<PrivateRoute><TodoPage /></PrivateRoute>} />
        <Route path="/ai"       element={<PrivateRoute><AiPage /></PrivateRoute>} />

        {/* 404 fallback */}
        <Route path="*" element={
          <div className="container page text-center">
            <h2>404 — Page Not Found</h2>
            <p className="text-muted mt-2">The page you're looking for doesn't exist.</p>
          </div>
        } />
      </Routes>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
