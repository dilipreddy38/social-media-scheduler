import React, { useState } from "react";
import { auth, db } from "../services/firebaseClient";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { Sparkles } from "lucide-react";

const SignupPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // 🔹 Email/Password Signup
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await sendEmailVerification(user);
      setMessage("Verification email sent! Please check your inbox.");

      await setDoc(
        doc(db, "users", user.uid),
        {
          uid: user.uid,
          email: user.email,
          createdAt: serverTimestamp(),
          emailVerified: user.emailVerified,
        },
        { merge: true }
      );

      setTimeout(() => navigate("/login"), 5000);
    } catch (err: any) {
      console.error(err);
      if (err.code === "auth/email-already-in-use") {
        setError("Email already in use. Try logging in instead.");
      } else if (err.code === "auth/weak-password") {
        setError("Password should be at least 6 characters.");
      } else {
        setError("Signup failed: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Google Signup
  const handleGoogleSignup = async () => {
    const provider = new GoogleAuthProvider();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const { user } = await signInWithPopup(auth, provider);

      await setDoc(
        doc(db, "users", user.uid),
        {
          name: user.displayName || "Unnamed User",
          email: user.email,
          uid: user.uid,
          emailVerified: user.emailVerified,
          createdAt: serverTimestamp(),
          lastLogin: serverTimestamp(),
        },
        { merge: true }
      );

      navigate("/");
    } catch (err: any) {
      console.error(err);
      setError("Google signup failed: " + err.message);
    } finally {
      setLoading(false);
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

      {/* Signup Card */}
      <div
        className="w-full max-w-md rounded-3xl shadow-xl p-8 sm:p-10 relative z-10 border"
        style={{
          backgroundColor: "white",
          borderColor: "#E2E8F0",
        }}
      >
        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3 shadow-md"
            style={{
              background:
                "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
            }}
          >
            <Sparkles className="w-7 h-7 text-white" />
          </div>
          <h2
            className="text-3xl font-bold"
            style={{ color: "#0F172A" }}
          >
            Create Your Account
          </h2>
          <p className="mt-2 text-sm" style={{ color: "#64748B" }}>
            Join SYLVX Social Scheduler
          </p>
        </div>

        {/* Signup Form */}
        <form onSubmit={handleSignup} className="flex flex-col gap-4">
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
              style={{
                backgroundColor: "#FEF2F2",
                color: "#DC2626",
              }}
            >
              {error}
            </div>
          )}
          {message && (
            <div
              className="p-3 rounded-lg text-sm"
              style={{
                backgroundColor: "#F0FDF4",
                color: "#16A34A",
              }}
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
            {loading ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center my-6">
          <div
            className="flex-grow h-px"
            style={{ backgroundColor: "#E2E8F0" }}
          ></div>
          <span
            className="mx-3 text-sm"
            style={{ color: "#64748B" }}
          >
            or
          </span>
          <div
            className="flex-grow h-px"
            style={{ backgroundColor: "#E2E8F0" }}
          ></div>
        </div>

        {/* Google Signup */}
        <button
          onClick={handleGoogleSignup}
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

        {/* Redirect to Login */}
        <p
          className="mt-6 text-sm text-center"
          style={{ color: "#64748B" }}
        >
          Already have an account?{" "}
          <span
            onClick={() => navigate("/login")}
            className="font-semibold cursor-pointer"
            style={{ color: "#6366F1" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.textDecoration = "underline")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.textDecoration = "none")
            }
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
};

export default SignupPage;
