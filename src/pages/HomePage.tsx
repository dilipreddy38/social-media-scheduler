import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { auth } from "../services/firebaseClient";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { Menu, X } from "lucide-react";

// Sections
import HeroSection from "../sections/HeroSection";
import FeaturesSection from "../sections/FeaturesSection";
import WorkflowSection from "../sections/WorkflowSection";
import CTASection from "../sections/CTASection";
import FooterSection from "../sections/FooterSection";

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  //  Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
    });
    return () => unsubscribe();
  }, []);

  //  Add shadow on scroll
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  //  Handle protected navigation
  const handleProtectedNavigation = (path: string) => {
    if (user) {
      navigate(path);
    } else {
      // store the intended redirect path for after login
      localStorage.setItem("redirectAfterLogin", path);
      navigate("/login");
    }
  };

  //  Handle logout
  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  //  Pricing alert
  const handlePricingClick = () => {
    alert("🎉 Good news! SYLVX is completely free to use!");
  };

  //  Smooth scroll for sections
  const handleNavClick = (sectionId: string) => {
    setMobileOpen(false);
    const scrollToSection = () => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(scrollToSection, 350);
    } else {
      scrollToSection();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-[#F5F9FF] to-[#E9F1FF] text-slate-800 overflow-x-hidden">
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled
          ? "bg-white/80 shadow-lg shadow-blue-500/5"
          : "bg-gradient-to-b from-white/95 to-white/80"
          } backdrop-blur-lg border-b border-slate-200/50`}
      >
        <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes scaleIn {
          from { 
            transform: scale(0.9);
            opacity: 0;
          }
          to { 
            transform: scale(1);
            opacity: 1;
          }
        }
        
        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        @keyframes confetti {
          0% {
            transform: translateY(-100%) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
          }
        }
        
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        
        .animate-scaleIn {
          animation: scaleIn 0.3s ease-out;
        }
        
        .animate-gradient {
          background-size: 200% 200%;
          animation: gradient 3s ease infinite;
        }
        
        .animate-confetti {
          animation: confetti linear infinite;
        }
        
        .animate-spin-slow {
          animation: spin-slow 3s linear infinite;
        }
          @keyframes shimmer {
            0% { background-position: -1000px 0; }
            100% { background-position: 1000px 0; }
          }
          .shimmer {
            background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
            background-size: 1000px 100%;
            animation: shimmer 3s infinite;
          }
          .nav-link {
            position: relative;
            transition: all 0.3s ease;
          }
          .nav-link::before {
            content: '';
            position: absolute;
            bottom: -4px;
            left: 50%;
            width: 0;
            height: 2px;
            background: linear-gradient(90deg, #3B82F6, #8B5CF6);
            transform: translateX(-50%);
            transition: width 0.3s ease;
          }
          .nav-link:hover::before { width: 100%; }
        `}</style>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* 🔹 Logo */}
            <div
              className="flex items-center space-x-3 group cursor-pointer"
              onClick={() => {
                navigate("/");
                setMobileOpen(false);
              }}
            >
              <div className="relative">
                <div className="relative w-10 h-10 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-xl flex items-center justify-center overflow-hidden">
                  <img src="/sms.png" alt="logo" />
                </div>
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                SYLVX Social Media Scheduler
              </span>
            </div>

            {/* 🔹 Center Nav Links (Desktop) */}
            <div className="hidden lg:flex items-center space-x-1 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="flex items-center space-x-1 bg-slate-100/50 backdrop-blur-sm rounded-full px-2 py-2 border border-slate-200/50 shadow-sm">
                <button
                  onClick={() => handleNavClick("features")}
                  className="nav-link px-5 py-2.5 text-sm font-medium text-slate-700 hover:text-blue-600 rounded-full hover:bg-white/80 transition-all duration-300"
                >
                  Features
                </button>
                <button
                  onClick={() => handleNavClick("workflow")}
                  className="nav-link px-5 py-2.5 text-sm font-medium text-slate-700 hover:text-blue-600 rounded-full hover:bg-white/80 transition-all duration-300"
                >
                  How It Works
                </button>
                <button
                  onClick={() => setIsOpen(true)}
                  className="nav-link px-5 py-2.5 text-sm font-medium text-slate-700 hover:text-blue-600 rounded-full hover:bg-white/80 transition-all duration-300"
                >
                  Pricing
                </button>
              </div>
            </div>

            {/* 🔹 Right side (auth buttons) */}
            <div className="hidden lg:flex items-center space-x-3">
              {!user ? (
                <>
                  <button
                    onClick={() => {
                      localStorage.setItem("redirectAfterLogin", "/"); // 👈 go home after login
                      navigate("/login");
                      setMobileOpen(false);
                    }}
                    className="px-5 py-2.5 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => {
                      localStorage.setItem("redirectAfterLogin", "/"); // 👈 go home after signup
                      navigate("/signup");
                      setMobileOpen(false);
                    }}
                    className="px-6 py-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:shadow-xl hover:scale-105 transition-all duration-300"
                  >
                    Signup
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      handleProtectedNavigation("/campaign");
                      setMobileOpen(false);
                    }}
                    className="px-6 py-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:shadow-xl hover:scale-105 transition-all duration-300"
                  >
                    Get Started
                  </button>
                  <button
                    onClick={handleLogout}
                    className="px-5 py-2.5 text-sm font-medium text-slate-700 hover:text-red-600 transition-colors"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>

            {/* 🔹 Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 text-slate-700 hover:text-slate-900 transition-colors"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* 🔹 Mobile Menu */}
        <div
          className={`lg:hidden transition-all duration-300 ease-in-out overflow-hidden ${mobileOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
            }`}
        >
          <div className="px-4 pt-2 pb-6 space-y-2 bg-white/95 backdrop-blur-lg border-t border-slate-200/50">
            <button
              onClick={() => handleNavClick("features")}
              className="block px-4 py-3 text-sm font-medium text-slate-700 hover:text-blue-600 hover:bg-slate-50 rounded-lg transition-all"
            >
              Features
            </button>
            <button
              onClick={() => handleNavClick("workflow")}
              className="block px-4 py-3 text-sm font-medium text-slate-700 hover:text-blue-600 hover:bg-slate-50 rounded-lg transition-all"
            >
              How It Works
            </button>
            <button
              onClick={() => {
                handlePricingClick();
                setMobileOpen(false);
              }}
              className="block w-full text-left px-4 py-3 text-sm font-medium text-slate-700 hover:text-blue-600 hover:bg-slate-50 rounded-lg transition-all"
            >
              Pricing
            </button>

            <div className="pt-4 space-y-2">
              {!user ? (
                <>
                  <button
                    onClick={() => {
                      localStorage.setItem("redirectAfterLogin", "/");
                      navigate("/login");
                      setMobileOpen(false);
                    }}
                    className="w-full px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-all"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => {
                      localStorage.setItem("redirectAfterLogin", "/");
                      navigate("/signup");
                      setMobileOpen(false);
                    }}
                    className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white text-sm font-semibold rounded-lg hover:shadow-lg transition-all"
                  >
                    Signup
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      handleProtectedNavigation("/campaign");
                      setMobileOpen(false);
                    }}
                    className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white text-sm font-semibold rounded-lg hover:shadow-lg transition-all"
                  >
                    Get Started
                  </button>
                  <button
                    onClick={() => {
                      handleLogout();
                      setMobileOpen(false);
                    }}
                    className="w-full px-4 py-3 text-sm font-medium text-slate-700 hover:text-red-600 hover:bg-slate-50 rounded-lg transition-all"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* 🔹 Main Sections */}
      <main className="pt-20">
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm"
              onClick={() => setIsOpen(false)}
            />

            {/* Modal Content */}
            <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden animate-scaleIn">
              {/* Close Button */}
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-4 right-4 z-10 p-2 bg-white bg-opacity-90 rounded-full hover:bg-opacity-100 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <X className="w-6 h-6 text-gray-700" />
              </button>

              {/* Content */}
              <div className="p-8 text-center">


                {/* Video Container */}
                <div className="relative mb-6 rounded-xl overflow-hidden shadow-2xl">
                  <video
                    autoPlay
                    loop
                    playsInline
                    className="w-full h-64 object-cover"
                  >
                    <source src="/free.mp4" type="video/mp4" />
                  </video>
                  {/* Overlay Text */}
                  {/* <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40"></div> */}
                </div>

                {/* Meme Text */}
                <div className="space-y-4">
                  <p className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600">
                    Why charge when we can make friends instead? 
                  </p>

                  <p className="text-gray-600 text-sm mt-4">
                    🎉 YOU'VE UNLOCKED THE ULTIMATE DEAL! 🎉
                  </p>
                </div>

                {/* CTA Button */}
                <button
                  onClick={() => setIsOpen(false)}
                  className="mt-8 px-8 py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 text-lg"
                >
                  LET'S GO!
                </button>
              </div>

              {/* Confetti Effect */}
              <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
                {[...Array(20)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute animate-confetti"
                    style={{
                      left: `${Math.random() * 100}%`,
                      animationDelay: `${Math.random() * 2}s`,
                      animationDuration: `${2 + Math.random() * 2}s`
                    }}
                  >
                    {['🎉', '🎊', '✨', '🌟', '💰', '🎈'][Math.floor(Math.random() * 6)]}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <HeroSection user={user} onProtectedNavigate={handleProtectedNavigation} />
        <section id="features">
          <FeaturesSection />
        </section>
        <section id="workflow">
          <WorkflowSection />
        </section>
        <CTASection user={user} onProtectedNavigate={handleProtectedNavigation} />
        <FooterSection />
      </main>
    </div>
  );
};

export default HomePage;
