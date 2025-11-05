import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      setIsAuthenticated(true);
    } else {
      navigate("/login");
    }

    // Finish checking
    setCheckingAuth(false);
  }, [navigate]);

  if (checkingAuth) {
    // Optional: You can add a spinner or leave it blank
    return <div className="h-screen w-full bg-white" />;
  }

  return isAuthenticated ? <>{children}</> : null;
};

export default ProtectedRoute;
