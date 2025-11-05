import React, { useState } from "react";
import { auth, db } from "../services/firebaseClient";
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { authService } from "../services/authService";

const LoginPage: React.FC = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const { user } = await signInWithEmailAndPassword(auth, email, password);

      if (!user.emailVerified) {
        setError("Email not verified. Please check your inbox.");
        setLoading(false);
        return;
      }

      await setDoc(
        doc(db, "users", user.uid),
        {
          lastLogin: serverTimestamp(),
          emailVerified: user.emailVerified,
        },
        { merge: true }
      );

      //  Redirect user to intended page or default campaign page
      const redirectPath = localStorage.getItem("redirectAfterLogin") || "/campaign";
      localStorage.removeItem("redirectAfterLogin");
      navigate(redirectPath);
    } catch (err: any) {
      console.error("Login error:", err);
      switch (err.code) {
        case "auth/user-not-found":
          setError("User not found. Please sign up.");
          break;
        case "auth/wrong-password":
          setError("Incorrect password. Try again.");
          break;
        case "auth/invalid-email":
          setError("Invalid email address.");
          break;
        default:
          setError("Login failed: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError("Please enter your email to reset password.");
      return;
    }
    setError("");
    setMessage("");
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage("Password reset email sent! Check your inbox.");
    } catch (err: any) {
      console.error(err);
      setError("Failed to send reset email: " + err.message);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setMessage("");
    try {
      const { user } = await authService.loginWithGoogleAndSaveToken();

      await setDoc(
        doc(db, "users", user.uid),
        {
          name: user.displayName || "Unnamed User",
          email: user.email,
          uid: user.uid,
          emailVerified: user.emailVerified,
          lastLogin: serverTimestamp(),
          createdAt: serverTimestamp(),
        },
        { merge: true }
      );

      //  Redirect user after Google login too
      const redirectPath = localStorage.getItem("redirectAfterLogin") || "/campaign";
      localStorage.removeItem("redirectAfterLogin");
      navigate(redirectPath);
    } catch (err: any) {
      console.error("Google login failed:", err);
      setError("Google login failed: " + (err?.message ?? String(err)));
    }
  };

  return (
    <div
      className="flex items-center justify-center min-h-screen w-screen p-4 relative overflow-hidden"
      style={{ backgroundColor: "#F8FAFB" }}
    >
      {/* Decorative Background Elements */}
      <div
        className="absolute top-20 left-10 w-72 h-72 rounded-full opacity-10 blur-3xl"
        style={{
          background:
            "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
        }}
      ></div>
      <div
        className="absolute bottom-20 right-10 w-96 h-96 rounded-full opacity-10 blur-3xl"
        style={{
          background:
            "linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)",
        }}
      ></div>

      <div
        className="w-full max-w-md rounded-3xl shadow-xl p-8 sm:p-10 relative z-10 border"
        style={{ backgroundColor: "white", borderColor: "#E2E8F0" }}
      >
        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <h2 className="text-3xl font-bold" style={{ color: "#0F172A" }}>
            Welcome Back
          </h2>
          <p className="mt-2 text-sm" style={{ color: "#64748B" }}>
            Login to continue managing your campaigns
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border rounded-xl p-3 focus:outline-none focus:ring-2 transition-all bg-white"
            style={{
              borderColor: "#E2E8F0",
              color: "#1E293B",
            }}
            onFocus={(e) =>
              (e.currentTarget.style.borderColor = "#6366F1")
            }
            onBlur={(e) =>
              (e.currentTarget.style.borderColor = "#E2E8F0")
            }
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border rounded-xl p-3 focus:outline-none focus:ring-2 transition-all bg-white"
            style={{
              borderColor: "#E2E8F0",
              color: "#1E293B",
            }}
            onFocus={(e) =>
              (e.currentTarget.style.borderColor = "#6366F1")
            }
            onBlur={(e) =>
              (e.currentTarget.style.borderColor = "#E2E8F0")
            }
            required
          />

          {error && (
            <div
              className="p-3 rounded-lg text-sm"
              style={{ backgroundColor: "#FEF2F2", color: "#DC2626" }}
            >
              {error}
            </div>
          )}
          {message && (
            <div
              className="p-3 rounded-lg text-sm"
              style={{ backgroundColor: "#F0FDF4", color: "#16A34A" }}
            >
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="py-3 mt-2 rounded-xl text-white font-semibold shadow-md transition-all"
            style={{
              background: loading
                ? "#C7D2FE"
                : "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
              cursor: loading ? "not-allowed" : "pointer",
            }}
            onMouseEnter={(e) => {
              if (!loading)
                e.currentTarget.style.transform = "translateY(-1px)";
            }}
            onMouseLeave={(e) => {
              if (!loading)
                e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {/* Forgot Password */}
        <button
          onClick={handleForgotPassword}
          className="mt-4 w-full py-3 rounded-xl font-semibold transition-all"
          style={{
            backgroundColor: "#EEF2FF",
            color: "#6366F1",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = "#E0E7FF")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = "#EEF2FF")
          }
        >
          Forgot Password?
        </button>

        {/* Divider */}
        <div className="flex items-center my-6">
          <div
            className="flex-grow h-px"
            style={{ backgroundColor: "#E2E8F0" }}
          ></div>
          <span className="mx-3 text-sm" style={{ color: "#64748B" }}>
            or
          </span>
          <div
            className="flex-grow h-px"
            style={{ backgroundColor: "#E2E8F0" }}
          ></div>
        </div>

        {/* Google Login */}
        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 py-3 border rounded-xl font-semibold transition-all bg-white"
          style={{ borderColor: "#E2E8F0", color: "#1E293B" }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = "#F8FAFB")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = "white")
          }
        >
          <FcGoogle size={24} /> Continue with Google
        </button>

        {/* Signup Redirect */}
        <p className="mt-6 text-sm text-center" style={{ color: "#64748B" }}>
          New user?{" "}
          <span
            onClick={() => navigate("/signup")}
            className="font-semibold cursor-pointer"
            style={{ color: "#6366F1" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.textDecoration = "underline")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.textDecoration = "none")
            }
          >
            Sign Up
          </span>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
