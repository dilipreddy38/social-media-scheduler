// File: src/pages/CreateCampaignPage.tsx
import React, { useEffect, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../services/firebaseClient";
import { onAuthStateChanged, type User } from "firebase/auth";
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  Timestamp,
  type DocumentData,
} from "firebase/firestore";

interface Campaign extends DocumentData {
  id: string;
  name: string;
  platforms: string[];
  startDate: string;
  endDate: string;
  userId?: string;
  createdAt?: Timestamp;
}

const platformsList = ["Facebook", "Instagram", "Twitter", "LinkedIn", "TikTok"];

const borderColors = [
  "border-indigo-400",
  "border-blue-400",
  "border-green-400",
  "border-amber-400",
  "border-pink-400",
  "border-fuchsia-400",
];

const CreateCampaignPage: React.FC = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [showCreateCard, setShowCreateCard] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    platforms: [] as string[],
    startDate: "",
    endDate: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [showPlatformDropdown, setShowPlatformDropdown] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  //  Handle scroll for navbar shadow/blur
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  //  Auth + Campaign fetch
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        navigate("/login");
        return;
      }
      setUser(currentUser);

      const q = query(
        collection(db, "campaigns"),
        where("userId", "==", currentUser.uid)
      );

      const unsubscribeSnapshot = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as Campaign)
        );
        setCampaigns(data);
      });

      return () => unsubscribeSnapshot();
    });

    return () => unsubscribeAuth();
  }, [navigate]);

  //  Input Handling
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrorMessage("");
  };

  //  Platform selection
  const handlePlatformSelect = (platform: string) => {
    setFormData((prev) => {
      const alreadySelected = prev.platforms.includes(platform);
      return {
        ...prev,
        platforms: alreadySelected
          ? prev.platforms.filter((p) => p !== platform)
          : [...prev.platforms, platform],
      };
    });
  };

  //  Save Campaign
  const handleSaveCampaign = async () => {
    if (!formData.name || !formData.startDate || !formData.endDate) {
      setErrorMessage("Please fill all required fields.");
      return;
    }

    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    if (end < start) {
      setErrorMessage("End date cannot be earlier than start date.");
      return;
    }

    try {
      if (!user) throw new Error("User not logged in.");
      await addDoc(collection(db, "campaigns"), {
        ...formData,
        userId: user.uid,
        createdAt: new Date(),
      });
      setFormData({ name: "", platforms: [], startDate: "", endDate: "" });
      setShowCreateCard(false);
      setErrorMessage("");
    } catch (error) {
      console.error("Error adding campaign:", error);
      setErrorMessage("Failed to save campaign. Try again.");
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB");
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 text-black flex flex-col relative font-[Inter] overflow-hidden">
      {/* Subtle gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-purple-50 -z-10"></div>

      {/*  Navbar (matches homepage style) */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-white/80 shadow-lg shadow-blue-500/5"
            : "bg-gradient-to-b from-white/95 to-white/80"
        } backdrop-blur-lg border-b border-slate-200/50`}
      >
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
            {/* 🔹 Logo / Title */}
            <div
              className="flex items-center space-x-3 group cursor-pointer"
              onClick={() => navigate("/")}
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl blur opacity-50 group-hover:opacity-75 transition-opacity"></div>
                <div className="relative w-10 h-10 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-xl flex items-center justify-center overflow-hidden">
                  <div className="shimmer absolute inset-0"></div>
                  <Sparkles className="w-5 h-5 text-white relative z-10" />
                </div>
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                SYLVX Social Scheduler
              </span>
            </div>

            {/* 🔹 Right Side Buttons */}
            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigate("/")}
                className="nav-link px-5 py-2.5 text-sm font-medium text-slate-700 hover:text-blue-600 rounded-full hover:bg-white/80 transition-all duration-300"
              >
                Home
              </button>
              <button
                onClick={() => navigate("/campaign")}
                className="nav-link px-5 py-2.5 text-sm font-medium text-slate-700 hover:text-blue-600 rounded-full hover:bg-white/80 transition-all duration-300"
              >
                Campaigns
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/*  Campaign List Section */}
      <section className="w-full px-10 pt-28 pb-6">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-slate-900">Your Campaigns</h2>
          <button
            onClick={() => setShowCreateCard(true)}
            className="px-6 py-3 bg-gradient-to-r from-green-400 to-green-600 text-white rounded-xl shadow-md font-semibold hover:scale-105 active:scale-95 transition-all"
          >
            + Campaign
          </button>
        </div>

        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 transition ${
            showCreateCard ? "blur-sm pointer-events-none" : ""
          }`}
        >
          {campaigns.length === 0 ? (
            <p className="text-slate-600 text-center col-span-full font-medium">
              No campaigns found.
            </p>
          ) : (
            campaigns.map((camp, idx) => {
              const borderColor = borderColors[idx % borderColors.length];
              return (
                <div
                  key={camp.id}
                  className={`bg-white rounded-2xl border-t-8 ${borderColor} p-6 shadow-xl flex flex-col justify-between hover:shadow-2xl hover:border-b-8 hover:-translate-y-1 transition-all duration-200 relative`}
                >
                  <div>
                    <h3 className="text-xl font-bold text-slate-800">
                      {camp.name}
                    </h3>
                    <div className="flex mt-2 mb-1">
                      <span className="font-semibold text-slate-500 w-24">
                        Platforms:
                      </span>
                      <span className="text-slate-700">
                        {camp.platforms?.join(", ") || "N/A"}
                      </span>
                    </div>
                    <div className="flex mb-1">
                      <span className="font-semibold text-slate-500 w-24">
                        Start Date:
                      </span>
                      <span className="text-slate-700">
                        {formatDate(camp.startDate)}
                      </span>
                    </div>
                    <div className="flex">
                      <span className="font-semibold text-slate-500 w-24">
                        End Date:
                      </span>
                      <span className="text-slate-700">
                        {formatDate(camp.endDate)}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate(`/addposting/${camp.id}`)}
                    className="mt-5 px-5 py-2 rounded-xl font-semibold transition bg-gradient-to-r from-indigo-400 to-blue-600 text-white hover:scale-105 active:scale-95"
                  >
                    View Details
                  </button>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/*  Create Campaign Modal */}
      {showCreateCard && (
        <div className="fixed inset-0 flex justify-center items-center bg-black/30 backdrop-blur-sm z-30">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl p-8 relative animate-fadeIn border-t-8 border-indigo-400">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-900">
                Create Campaign
              </h2>
              <X
                onClick={() => setShowCreateCard(false)}
                className="w-6 h-6 cursor-pointer text-indigo-600 hover:text-green-600"
              />
            </div>

            {/* Form Fields */}
            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-4">
                <label className="w-32 font-medium text-slate-700">Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter campaign name"
                  className="flex-1 border border-indigo-200 rounded-xl p-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white shadow-sm text-slate-800"
                />
              </div>

              <div className="flex items-center gap-4">
                <label className="w-32 font-medium text-slate-700">
                  Platforms
                </label>
                <div className="relative flex-1">
                  <div
                    onClick={() =>
                      setShowPlatformDropdown(!showPlatformDropdown)
                    }
                    className="border border-indigo-200 rounded-xl p-2 cursor-pointer bg-white hover:ring-2 hover:ring-green-500 transition text-slate-800 shadow-sm"
                  >
                    {formData.platforms.length > 0
                      ? formData.platforms.join(", ")
                      : "Select platforms"}
                  </div>
                  {showPlatformDropdown && (
                    <div className="absolute z-10 mt-1 w-full bg-white border border-indigo-300 rounded-xl shadow-md">
                      {platformsList.map((platform) => (
                        <div
                          key={platform}
                          onClick={() => handlePlatformSelect(platform)}
                          className={`p-2 cursor-pointer flex items-center gap-2 hover:bg-green-50 transition ${
                            formData.platforms.includes(platform)
                              ? "bg-green-100 font-semibold"
                              : ""
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={formData.platforms.includes(platform)}
                            readOnly
                            className="w-4 h-4 accent-green-500"
                          />
                          <span className="text-slate-700">{platform}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <label className="w-32 font-medium text-slate-700">
                  Start Date
                </label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleInputChange}
                  className="flex-1 border border-indigo-200 rounded-xl p-2 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white shadow-sm text-slate-800"
                />
              </div>

              <div className="flex items-center gap-4">
                <label className="w-32 font-medium text-slate-700">
                  End Date
                </label>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleInputChange}
                  className="flex-1 border border-indigo-200 rounded-xl p-2 focus:outline-none focus:ring-2 focus:ring-green-400 bg-white shadow-sm text-slate-800"
                />
              </div>

              {errorMessage && (
                <p className="text-red-500 text-sm font-medium ml-32 -mt-4">
                  {errorMessage}
                </p>
              )}

              <div className="flex justify-end mt-6">
                <button
                  onClick={handleSaveCampaign}
                  className="px-8 py-3 bg-gradient-to-r from-green-400 to-green-600 text-white font-bold rounded-xl shadow-lg transition hover:scale-105 active:scale-95"
                >
                  Save Campaign
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/*  Footer */}
      <footer className="w-full text-center text-gray-500 text-sm py-8 bg-white relative px-10 mt-auto">
        <p className="font-medium">
          © {new Date().getFullYear()} SYLVX , Empowering Modern Marketing
        </p>
      </footer>
    </div>
  );
};

export default CreateCampaignPage;
