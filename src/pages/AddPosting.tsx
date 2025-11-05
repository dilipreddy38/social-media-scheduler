// File: src/pages/AddPostingPage.tsx
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { X } from "lucide-react";
import {
  doc,
  getDoc,
  updateDoc,
  collection,
  query,
  where,
  onSnapshot,
} from "firebase/firestore";
import { db, auth } from "../services/firebaseClient";
import Papa from "papaparse";
import { useGoogleCalendarFirebase } from "../hooks/useGoogleCalendarFirebase.ts";
import { formatPostAsEvent } from "../utils/formatEvent";
import { authService } from "../services/authService.ts";

interface Campaign {
  id: string;
  name: string;
  platforms: string[];
  startDate: string;
  endDate: string;
  description?: string;
  userId?: string;
}

interface Post {
  allDay: any;
  id: string;
  title?: string;
  description?: string;
  links?: string | string[];
  platforms?: string[];
  date?: any;
  time?: string;
  remindBefore?: number;
  campaignId?: string;
  userId?: string;
  durationMinutes?: number;
}

const platformsList = ["Facebook", "Instagram", "Twitter", "LinkedIn", "TikTok"];
const borderColors = [
  "border-indigo-400", "border-blue-400", "border-green-400", "border-amber-400", "border-pink-400", "border-fuchsia-400"
];

const formatDate = (dateStr?: any) => {
  if (!dateStr) return "";
  try {
    const d = dateStr.toDate ? dateStr.toDate() : new Date(dateStr);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  } catch {
    return "";
  }
};

const AddPostingPage: React.FC = () => {
  const navigate = useNavigate();
  const { campaignId } = useParams<{ campaignId: string }>();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const { getGoogleAccessToken, addEventWithFirebaseToken } = useGoogleCalendarFirebase();
  const [, setAdding] = useState(false);

  const [showEditCampaignCard, setShowEditCampaignCard] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    platforms: [] as string[],
    startDate: "",
    endDate: "",
    description: "",
  });
  const [showPlatformDropdown, setShowPlatformDropdown] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!campaignId) return;
    const fetchCampaign = async () => {
      try {
        const docRef = doc(db, "campaigns", campaignId);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          const data = { id: snap.id, ...snap.data() } as Campaign;
          setCampaign(data);
          setFormData({
            name: data.name,
            platforms: data.platforms || [],
            startDate: data.startDate,
            endDate: data.endDate,
            description: data.description || "",
          });
        }
      } catch (error) {
        console.error("Error fetching campaign:", error);
      }
    };
    fetchCampaign();
  }, [campaignId]);

  useEffect(() => {
    if (!campaignId || !auth.currentUser) return;
    const userId = auth.currentUser.uid;
    const q = query(
      collection(db, "posts"),
      where("campaignId", "==", campaignId),
      where("userId", "==", userId)
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetchedPosts = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        })) as Post[];
        setPosts(fetchedPosts);
      },
      (err) => console.error("Error fetching posts:", err)
    );
    return () => unsubscribe();
  }, [campaignId]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrorMessage("");
  };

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

  const handleUpdateCampaign = async () => {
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
      if (campaign) {
        const docRef = doc(db, "campaigns", campaign.id);
        await updateDoc(docRef, { ...formData });
        setCampaign({ ...campaign, ...formData });
        setShowEditCampaignCard(false);
        setErrorMessage("");
      }
    } catch (err) {
      console.error("Failed to update campaign:", err);
      setErrorMessage("Failed to update campaign. Try again.");
    }
  };

  const handleDownloadCSV = () => {
    if (!posts || posts.length === 0) return;
    const data = posts.map((p) => {
      const dateObj = p.date ? (p.date.toDate ? p.date.toDate() : new Date(p.date)) : new Date();
      const dateStr = `${String(dateObj.getMonth() + 1).padStart(2, "0")}/${String(
        dateObj.getDate()
      ).padStart(2, "0")}/${dateObj.getFullYear()}`;
      const timeStr = p.time || "09:00";
      const [hour, minute] = timeStr.split(":");
      let hourNum = parseInt(hour);
      const ampm = hourNum >= 12 ? "PM" : "AM";
      if (hourNum > 12) hourNum -= 12;
      if (hourNum === 0) hourNum = 12;
      const startTime = `${hourNum}:${minute} ${ampm}`;
      const endHourNum = hourNum === 12 ? 1 : hourNum + 1;
      const endAmpm = hourNum === 11 ? (ampm === "AM" ? "PM" : "AM") : ampm;
      const endTime = `${endHourNum}:${minute} ${endAmpm}`;
      return {
        Subject: p.title || "",
        "Start Date": dateStr,
        "Start Time": startTime,
        "End Date": dateStr,
        "End Time": endTime,
        "All Day Event": "false",
        Description: `${p.description || ""}\nLinks: ${Array.isArray(p.links) ? p.links.join(", ") : p.links || ""
          }\nPlatforms: ${Array.isArray(p.platforms) ? p.platforms.join(", ") : p.platforms || ""}`,
        Location: "",
      };
    });
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${campaign?.name || "campaign"}-google-calendar.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAddToCalendar = async () => {
    if (!posts || posts.length === 0) return;
    setAdding(true);
    let token = getGoogleAccessToken(); //  Call the function!
    if (!token) {
      try {
        const res = await authService.loginWithGoogleAndSaveToken();
        token = res.accessToken;
        if (!token) {
          alert("Google login succeeded but no calendar token was returned.");
          setAdding(false);
          return;
        }
      } catch (err: any) {
        console.error("User cancelled or sign-in failed:", err);
        alert("Google sign-in failed or was cancelled.");
        setAdding(false);
        return;
      }
    }
    let userTz = "UTC";
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) userTz = tz;
    } catch { }
    const results: Array<{ ok: boolean; error?: string; event?: any }> = [];
    for (const p of posts) {
      try {
        const evt = formatPostAsEvent(p, userTz);
        const res = await addEventWithFirebaseToken(token!, evt as any);
        results.push({ ok: true, event: res });
        await new Promise((r) => setTimeout(r, 150));
      } catch (err: any) {
        console.error("Add event failed:", err);
        results.push({ ok: false, error: err.message ?? String(err) });
      }
    }
    const failed = results.filter((r) => !r.ok);
    if (failed.length === 0) {
      alert(` ${results.length} events added to your Google Calendar.`);
    } else {
      alert(`Completed with ${failed.length} failures. Check console for details.`);
      console.error("Add to Calendar results:", results);
    }
    setAdding(false);
  };

  return (
    <div className="min-h-screen w-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-indigo-100 text-indigo-900 flex flex-col items-center relative">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-purple-50 -z-10"></div>
      {/* Navbar: scrollable/sticky exactly like other themed pages */}
      <nav className="w-full flex justify-between items-center px-10 py-6 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <h1
          onClick={() => navigate("/")}
          className="text-lg md:text-xl font-bold cursor-pointer text-slate-800"
        >
          SYLVX Social Scheduler
        </h1>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => navigate("/")}
            className="px-4 py-2 rounded-lg font-medium text-slate-600 hover:text-indigo-600 transition"
            type="button"
          >
            Home
          </button>
          <button
            onClick={() => navigate("/campaign")}
            className="px-4 py-2 rounded-lg font-medium text-slate-600 hover:text-indigo-600 transition"
            type="button"
          >
            Campaigns
          </button>
        </div>
      </nav>



      {/* Campaign Details */}
      <div className="w-full max-w-6xl px-6 flex flex-col gap-6 mt-6 relative">
        {campaign ? (
          <div className="bg-white rounded-2xl shadow-lg p-6 flex flex-col justify-between relative">
            <h3 className="text-2xl font-bold text-black">{campaign.name}</h3>
            <div className="flex">
              <span className="font-bold w-28">Platforms:</span>
              <span className="text-black">{campaign.platforms.join(", ")}</span>
            </div>
            <div className="flex">
              <span className="font-bold w-28">Start Date:</span>
              <span className="text-black">{formatDate(campaign.startDate)}</span>
            </div>
            <div className="flex">
              <span className="font-bold w-28">End Date:</span>
              <span className="text-black">{formatDate(campaign.endDate)}</span>
            </div>
            <button
              onClick={() => setShowEditCampaignCard(true)}
              className="absolute top-6 right-6 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-400 to-blue-600 text-white font-semibold transition hover:scale-105"
              style={{ textShadow: "none" }}
            >
              Edit
            </button>
          </div>
        ) : (
          <div className="text-center text-lg text-indigo-700">
            Loading campaign details...
          </div>
        )}
      </div>

      {/* + Post Button */}
      <div className="flex justify-end mt-4 w-full max-w-6xl px-6">
        <button
          onClick={() =>
            navigate(`/addposting/${campaign?.id}/create-post`)
          }
          className="px-6 py-3 bg-gradient-to-r from-indigo-400 to-blue-600 text-white rounded-xl font-semibold hover:scale-105 active:scale-95 transition"
          style={{ textShadow: "none" }}
        >
          + Post
        </button>
      </div>

      {/* Posts Section */}
      <div className="w-full max-w-6xl px-6 flex flex-col gap-6 mt-8">
        {posts.length === 0 ? (
          <p className="text-gray-700 text-center">
            No posts yet for this campaign.
          </p>
        ) : (
          posts.map((post, idx) => {
            const borderColor = borderColors[idx % borderColors.length];
            return (
              <div
                key={post.id}
                className={`bg-white rounded-2xl shadow-lg p-6 relative border-t-8 ${borderColor}`}
              >
                <h3 className="text-2xl font-bold text-black mb-2">{post.title}</h3>
                {post.description && (
                  <p className="text-gray-800 mb-1">
                    <span className="font-bold">Description:</span>{" "}
                    {post.description}
                  </p>
                )}
                {post.links && (
                  <p className="text-gray-800 mb-1">
                    <span className="font-bold">Links:</span>{" "}
                    {Array.isArray(post.links)
                      ? post.links.join(", ")
                      : post.links}
                  </p>
                )}
                {post.platforms && (
                  <p className="text-gray-800 mb-1">
                    <span className="font-bold">Platforms:</span>{" "}
                    {Array.isArray(post.platforms)
                      ? post.platforms.join(", ")
                      : post.platforms}
                  </p>
                )}
                {post.date && (
                  <p className="text-gray-800 mb-1">
                    <span className="font-bold">Date:</span>{" "}
                    {formatDate(post.date)}
                  </p>
                )}
                {post.time && (
                  <p className="text-gray-800 mb-1">
                    <span className="font-bold">Time:</span> {post.time}
                  </p>
                )}
                {post.allDay ? (
                  <p className="text-gray-800 mb-1">
                    <span className="font-bold">Duration:</span> All Day
                  </p>
                ) : (
                  post.durationMinutes && (
                    <p className="text-gray-800 mb-1">
                      <span className="font-bold">Duration:</span>{" "}
                      {post.durationMinutes} minutes
                    </p>
                  )
                )}
                {post.remindBefore !== undefined && (
                  <p className="text-gray-800 mb-1">
                    <span className="font-bold">Remind Before:</span>{" "}
                    {post.remindBefore} mins
                  </p>
                )}
              </div>
            );
          })
        )}
        {posts.length > 0 && (
          <div className="flex justify-center gap-4 mt-6 mb-12">
            <button
              onClick={handleDownloadCSV}
              className="px-6 py-3 bg-gradient-to-r from-green-400 to-green-600 text-white rounded-xl font-semibold hover:scale-105 transition"
              style={{ textShadow: "none" }}
            >
              Download CSV
            </button>
            <button
              onClick={handleAddToCalendar}
              className="px-6 py-3 bg-gradient-to-r from-indigo-400 to-blue-600 text-white rounded-xl font-semibold hover:scale-105 transition"
              style={{ textShadow: "none" }}
            >
              Add to Calendar
            </button>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {showEditCampaignCard && (
        <div className="absolute inset-0 flex justify-center items-center bg-black/30 backdrop-blur-sm z-30">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl p-8 relative animate-fadeIn">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-black">Edit Campaign</h2>
              <X
                onClick={() => setShowEditCampaignCard(false)}
                className="w-6 h-6 cursor-pointer text-indigo-600 hover:text-green-600"
              />
            </div>
            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-4">
                <label className="w-32 font-medium text-black">Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="flex-1 border border-black rounded-xl p-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div className="flex items-center gap-4">
                <label className="w-32 font-medium text-black">Platforms</label>
                <div className="relative flex-1">
                  <div
                    onClick={() =>
                      setShowPlatformDropdown(!showPlatformDropdown)
                    }
                    className="border border-black rounded-xl p-2 cursor-pointer bg-white hover:ring-2 hover:ring-green-500 transition"
                  >
                    {formData.platforms.length > 0
                      ? formData.platforms.join(", ")
                      : "Select platforms"}
                  </div>
                  {showPlatformDropdown && (
                    <div className="absolute z-10 mt-1 w-full bg-white border border-black rounded-xl shadow-md">
                      {platformsList.map((platform) => (
                        <div
                          key={platform}
                          onClick={() => handlePlatformSelect(platform)}
                          className={`p-2 cursor-pointer flex items-center gap-2 hover:bg-green-50 transition ${formData.platforms.includes(platform)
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
                          <span>{platform}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <label className="w-32 font-medium text-black">Start Date</label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleInputChange}
                  className="flex-1 border border-black rounded-xl p-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div className="flex items-center gap-4">
                <label className="w-32 font-medium text-black">End Date</label>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleInputChange}
                  className="flex-1 border border-black rounded-xl p-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              {errorMessage && (
                <p className="text-red-500 text-sm font-medium ml-32 -mt-4">
                  {errorMessage}
                </p>
              )}
              <div className="flex justify-end mt-6">
                <button
                  onClick={handleUpdateCampaign}
                  className="px-6 py-2 bg-gradient-to-r from-green-400 to-green-600 text-white font-bold rounded-xl shadow-md transition hover:scale-105 active:scale-95"
                  style={{ textShadow: "none" }}
                >
                  Update Campaign
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="w-full text-center text-gray-500 text-sm py-8 border-t border-transparent bg-white relative px-10 mt-auto">
        <p className="font-medium">
          © {new Date().getFullYear()} SYLVX , Empowering Modern Marketing
        </p>
      </footer>
    </div>
  );
};

export default AddPostingPage;
