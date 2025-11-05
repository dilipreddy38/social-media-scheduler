import { useState, useEffect } from "react";
import { Menu, X, Sparkles } from "lucide-react";
import { type User } from "firebase/auth";

interface FuturisticNavProps {
  user: User | null;
  onProtectedNavigate: (path: string) => void;
}

const FuturisticNav: React.FC<FuturisticNavProps> = ({ user, onProtectedNavigate }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handlePricingClick = () => {
    alert("🎉 Good news! It's completely free to use!");
  };

  return (
    <>
      <style>{`
        @keyframes shimmer {
          0% { background-position: -1000px 0; }
          100% { background-position: 1000px 0; }
        }
        .shimmer {
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
          background-size: 1000px 100%;
          animation: shimmer 3s infinite;
        }
        .nav-blur { backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); }
        .nav-link { position: relative; transition: all 0.3s ease; }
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

      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-white/80 shadow-lg shadow-blue-500/5"
            : "bg-gradient-to-b from-white/95 to-white/80"
        } nav-blur border-b border-slate-200/50`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* 🔹 Logo */}
            <div
              className="flex items-center space-x-3 group cursor-pointer"
              onClick={() => onProtectedNavigate("/")}
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl blur opacity-50 group-hover:opacity-75 transition-opacity"></div>
                <div className="relative w-10 h-10 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-xl flex items-center justify-center overflow-hidden">
                  <div className="shimmer absolute inset-0"></div>
                  <Sparkles className="w-5 h-5 text-white relative z-10" />
                </div>
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                SYLVX
              </span>
            </div>

            {/* 🔹 Center Navigation */}
            <div className="hidden lg:flex items-center space-x-1 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="flex items-center space-x-1 bg-slate-100/50 backdrop-blur-sm rounded-full px-2 py-2 border border-slate-200/50 shadow-sm">
                {[
                  { label: "Features", href: "#features" },
                  { label: "How It Works", href: "#how" },
                ].map((link, i) => (
                  <a
                    key={i}
                    href={link.href}
                    className="nav-link px-5 py-2.5 text-sm font-medium text-slate-700 hover:text-blue-600 rounded-full hover:bg-white/80 transition-all duration-300"
                  >
                    {link.label}
                  </a>
                ))}
                <button
                  onClick={handlePricingClick}
                  className="nav-link px-5 py-2.5 text-sm font-medium text-slate-700 hover:text-blue-600 rounded-full hover:bg-white/80 transition-all duration-300"
                >
                  Pricing
                </button>
              </div>
            </div>

            {/* 🔹 Right Side */}
            <div className="hidden lg:flex items-center space-x-3">
              {user ? (
                <>
                  <button
                    onClick={() => onProtectedNavigate("/campaign")}
                    className="px-5 py-2.5 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors"
                  >
                    Dashboard
                  </button>
                  <button
                    onClick={() => onProtectedNavigate("/campaign")}
                    className="px-6 py-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:shadow-xl hover:scale-105 transition-all duration-300"
                  >
                    Get Started
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => onProtectedNavigate("/login")}
                    className="px-5 py-2.5 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => onProtectedNavigate("/signup")}
                    className="px-6 py-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:shadow-xl hover:scale-105 transition-all duration-300"
                  >
                    Signup
                  </button>
                </>
              )}
            </div>

            {/* 🔹 Mobile Menu Toggle */}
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
          className={`lg:hidden transition-all duration-300 ease-in-out overflow-hidden ${
            mobileOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="px-4 pt-2 pb-6 space-y-2 bg-white/95 backdrop-blur-lg border-t border-slate-200/50">
            {[
              { label: "Features", href: "#features" },
              { label: "How It Works", href: "#how" },
            ].map((link, i) => (
              <a
                key={i}
                href={link.href}
                className="block px-4 py-3 text-sm font-medium text-slate-700 hover:text-blue-600 hover:bg-slate-50 rounded-lg transition-all"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </a>
            ))}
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
              {user ? (
                <>
                  <button
                    onClick={() => {
                      onProtectedNavigate("/campaign");
                      setMobileOpen(false);
                    }}
                    className="w-full px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-all"
                  >
                    Dashboard
                  </button>
                  <button
                    onClick={() => {
                      onProtectedNavigate("/campaign");
                      setMobileOpen(false);
                    }}
                    className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white text-sm font-semibold rounded-lg hover:shadow-lg transition-all"
                  >
                    Get Started
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      onProtectedNavigate("/login");
                      setMobileOpen(false);
                    }}
                    className="w-full px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-all"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => {
                      onProtectedNavigate("/signup");
                      setMobileOpen(false);
                    }}
                    className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white text-sm font-semibold rounded-lg hover:shadow-lg transition-all"
                  >
                    Signup
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};

export default FuturisticNav;
