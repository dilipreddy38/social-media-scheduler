import React, { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { onAuthStateChanged, type User } from "firebase/auth";

// 🔹 Firebase
import { auth } from "./services/firebaseClient";

// 🔹 Pages
import HomePage from "./pages/HomePage";
import CreateCampaignPage from "./pages/CreateCampaignPage";
import AddPostingPage from "./pages/AddPosting";
import CreateCampaignPostPage from "./pages/CreateCampaignPostPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";

/**
 * App Component , Root of the React Application
 */
const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  //  Firebase Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  //  Loading State UI
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="text-xl font-semibold text-indigo-600 animate-pulse">
          Checking authentication...
        </div>
      </div>
    );
  }

  /**
   * 🔒 Protected Route Wrapper
   * Redirects to /login if user is not authenticated
   */
  const ProtectedRoute: React.FC<{ children: React.ReactElement }> = ({
    children,
  }) => {
    if (!user) {
      return <Navigate to="/login" replace />;
    }
    return children;
  };

  return (
    <Router>
      <Routes>
        {/* 🌐 Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route
          path="/login"
          element={user ? <Navigate to="/campaign" replace /> : <LoginPage />}
        />
        <Route
          path="/signup"
          element={user ? <Navigate to="/campaign" replace /> : <SignupPage />}
        />

        {/* 🧭 Protected Routes */}
        <Route
          path="/campaign"
          element={
            <ProtectedRoute>
              <CreateCampaignPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/addposting/:campaignId"
          element={
            <ProtectedRoute>
              <AddPostingPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/addposting/:campaignId/create-post"
          element={
            <ProtectedRoute>
              <CreateCampaignPostPage />
            </ProtectedRoute>
          }
        />

        {/* 🧩 Catch-All Route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
