// File: src/pages/CreateCampaignPostPage.tsx
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { auth, db } from "../services/firebaseClient";
import { collection, addDoc, serverTimestamp, doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { X } from "lucide-react";

const platformsList = ["Facebook", "Instagram", "Twitter", "LinkedIn", "TikTok"];

interface Campaign {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
}

const CreateCampaignPostPage: React.FC = () => {
  const { campaignId } = useParams<{ campaignId: string }>();
  const navigate = useNavigate();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [user, setUser] = useState<any>(null);
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    platforms: [] as string[],
    date: "",
    time: "",
    remindBefore: "",
    links: "",
    allDay: false,
    durationMinutes: "",
    // timeZone: "",
  });
  const [showPlatformDropdown, setShowPlatformDropdown] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) navigate("/login");
      else setUser(currentUser);
    });
    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    setFormData({
      title: "",
      description: "",
      platforms: [],
      date: "",
      time: "",
      remindBefore: "",
      links: "",
      allDay: false,
      durationMinutes: "",
      // timeZone: "",
    });
  }, [campaignId]);

  useEffect(() => {
    const fetchCampaign = async () => {
      if (!campaignId) return;
      const docRef = doc(db, "campaigns", campaignId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data() as Omit<Campaign, "id">;
        setCampaign({ id: docSnap.id, ...data });
      }
    };
    fetchCampaign();
  }, [campaignId]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowPlatformDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  const handlePlatformSelect = (platform: string) => {
    setFormData((prev) => {
      const selected = prev.platforms.includes(platform);
      return {
        ...prev,
        platforms: selected
          ? prev.platforms.filter((p) => p !== platform)
          : [...prev.platforms, platform],
      };
    });
  };

  const handleSavePost = async () => {
    if (!formData.title || !formData.description || !formData.date) {
      setErrorMessage("Please fill all required fields.");
      return;
    }
    if (!user) {
      setErrorMessage("User not logged in.");
      return;
    }
    if (!campaign) {
      setErrorMessage("Campaign not found.");
      return;
    }

    const postDate = new Date(formData.date);
    const start = new Date(campaign.startDate);
    const end = new Date(campaign.endDate);

    if (postDate < start || postDate > end) {
      setErrorMessage(`Post date must be between ${campaign.startDate} and ${campaign.endDate}`);
      return;
    }

    try {
      const linksArray = formData.links
        .split(",")
        .map((link) => link.trim())
        .filter((link) => link !== "");

      await addDoc(collection(db, "posts"), {
        title: formData.title.trim(),
        description: formData.description.trim(),
        platforms: formData.platforms,
        date: formData.date,
        time: formData.allDay ? null : formData.time,
        remindBefore: formData.remindBefore,
        links: linksArray,
        allDay: formData.allDay,
        durationMinutes: formData.allDay
          ? null
          : formData.durationMinutes
          ? Number(formData.durationMinutes)
          : null,
        // timeZone: formData.timeZone,
        campaignId: campaignId,
        userId: user.uid,
        createdAt: serverTimestamp(),
      });

      setErrorMessage("");
      navigate(`/addposting/${campaignId}`);
    } catch (error) {
      console.error("❌ Error saving post:", error);
      setErrorMessage("Failed to save post. Please try again.");
    }
  };

  return (
    <div className="min-h-screen w-screen bg-slate-50 text-black flex flex-col items-center relative">
      {/* Matches the background gradient and full width of your project */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-purple-50 -z-10"></div>

      <div className="w-full max-w-3xl bg-white border border-green-100 shadow-lg rounded-3xl p-8 mt-20 relative">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-center w-full text-[#1B5E20]">
            Create Campaign Post
          </h2>
          <X
            onClick={() => navigate(-1)}
            className="w-6 h-6 absolute right-8 top-8 cursor-pointer text-gray-600 hover:text-black"
          />
        </div>

        <div className="flex flex-col gap-6">
          {/* Title */}
          <div className="flex items-center gap-4">
            <label className="w-40 font-semibold text-gray-700">Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter post title"
              className="flex-1 border border-green-200 rounded-xl p-3 bg-white focus:outline-none focus:ring-2 focus:ring-green-400 shadow-sm"
            />
          </div>

          {/* Description */}
          <div className="flex items-start gap-4">
            <label className="w-40 font-semibold text-gray-700 mt-2">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter post description"
              rows={3}
              className="flex-1 border border-green-200 rounded-xl p-3 bg-white focus:outline-none focus:ring-2 focus:ring-green-400 shadow-sm"
            />
          </div>

          {/* Links */}
          <div className="flex items-center gap-4">
            <label className="w-40 font-semibold text-gray-700">Links</label>
            <input
              type="text"
              name="links"
              value={formData.links}
              onChange={handleInputChange}
              placeholder="Enter links separated by commas"
              className="flex-1 border border-green-200 rounded-xl p-3 bg-white focus:outline-none focus:ring-2 focus:ring-green-400 shadow-sm"
            />
          </div>

          {/* Platforms */}
          <div className="flex items-center gap-4 relative" ref={dropdownRef}>
            <label className="w-40 font-semibold text-gray-700">Platforms</label>
            <div className="relative flex-1">
              <div
                onClick={() => setShowPlatformDropdown(!showPlatformDropdown)}
                className="border border-green-200 rounded-xl p-3 cursor-pointer bg-white focus:ring-2 focus:ring-green-400 shadow-sm"
              >
                {formData.platforms.length > 0
                  ? formData.platforms.join(", ")
                  : "Select platforms"}
              </div>
              {showPlatformDropdown && (
                <div className="absolute z-10 mt-1 w-full bg-white border border-green-200 rounded-xl shadow-md max-h-40 overflow-y-auto">
                  {platformsList.map((platform) => (
                    <div
                      key={platform}
                      onClick={() => handlePlatformSelect(platform)}
                      className={`p-2 cursor-pointer rounded-lg ${
                        formData.platforms.includes(platform)
                          ? "bg-green-100 font-semibold text-green-800"
                          : "hover:bg-green-50"
                      }`}
                    >
                      {platform}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Date */}
          <div className="flex items-center gap-4">
            <label className="w-40 font-semibold text-gray-700">Date</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleInputChange}
              className="flex-1 border border-green-200 rounded-xl p-3 bg-white focus:outline-none focus:ring-2 focus:ring-green-400 shadow-sm"
            />
          </div>

          {/* All Day Event */}
          <div className="flex items-center gap-4">
            <label className="w-40 font-semibold text-gray-700">All Day Event</label>
            <div className="flex gap-4 text-gray-800">
              <label className="flex items-center gap-1">
                <input
                  type="radio"
                  name="allDay"
                  checked={formData.allDay}
                  onChange={() => setFormData((prev) => ({ ...prev, allDay: true }))}
                />
                Yes
              </label>
              <label className="flex items-center gap-1">
                <input
                  type="radio"
                  name="allDay"
                  checked={!formData.allDay}
                  onChange={() => setFormData((prev) => ({ ...prev, allDay: false }))}
                />
                No
              </label>
            </div>
          </div>

          {/* Time & Duration */}
          {!formData.allDay && (
            <>
              <div className="flex items-center gap-4">
                <label className="w-40 font-semibold text-gray-700">Time</label>
                <input
                  type="time"
                  name="time"
                  value={formData.time}
                  onChange={handleInputChange}
                  className="flex-1 border border-green-200 rounded-xl p-3 bg-white focus:outline-none focus:ring-2 focus:ring-green-400 shadow-sm"
                />
              </div>

              <div className="flex items-center gap-4">
                <label className="w-40 font-semibold text-gray-700">
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  name="durationMinutes"
                  value={formData.durationMinutes}
                  onChange={handleInputChange}
                  min={15}
                  step={15}
                  className="flex-1 border border-green-200 rounded-xl p-3 bg-white focus:outline-none focus:ring-2 focus:ring-green-400 shadow-sm"
                />
              </div>
            </>
          )}

          {/* Reminder Before */}
          <div className="flex items-center gap-4">
            <label className="w-40 font-semibold text-gray-700">Remind Before</label>
            <input
              type="number"
              name="remindBefore"
              value={formData.remindBefore}
              onChange={handleInputChange}
              placeholder="e.g., 30 (minutes)"
              className="flex-1 border border-green-200 rounded-xl p-3 bg-white focus:outline-none focus:ring-2 focus:ring-green-400 shadow-sm"
            />
          </div>

          {/* Error Message */}
          {errorMessage && (
            <p className="text-red-500 text-sm font-medium ml-40">{errorMessage}</p>
          )}

          {/* Save Button */}
          <div className="flex justify-end mt-6">
            <button
              onClick={handleSavePost}
              className="px-6 py-3 bg-[#4CAF50] text-white font-semibold rounded-xl shadow-md hover:bg-[#43A047] transition"
            >
              Save Post
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateCampaignPostPage;
