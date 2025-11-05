// 📁 test/src/sections/FeaturesSection.tsx
import React from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Layers,
  Bell,
  Cloud,
} from "lucide-react";

type Feature = {
  id: string;
  title: string;
  description: string;
  Icon: React.ComponentType<any>;
};

const FEATURES: Feature[] = [
  {
    id: "calendar",
    title: "Calendar Integration",
    description: "Sync schedules with Google Calendar and other calendars seamlessly.",
    Icon: Calendar,
  },
  
  {
    id: "campaigns",
    title: "Campaign Management",
    description: "Create and group posts into campaigns for organized planning.",
    Icon: Layers,
  },
  {
    id: "notifications",
    title: "Smart Notifications",
    description: "Get reminders, approvals, and alerts across your team channels.",
    Icon: Bell,
  },
  {
    id: "cloud",
    title: "Cloud Storage (Firebase)",
    description: "Securely store assets and drafts in Firebase for instant access.",
    Icon: Cloud,
  },
];

const cardVariants = {
  offscreen: { opacity: 0, y: 20 },
  onscreen: { opacity: 1, y: 0 },
};

export default function FeaturesSection() {
  return (
    <section
      id="features"
      className="relative py-20 bg-gradient-to-b from-white via-[#F3F8FF] to-[#F6F2FF]"
      aria-label="All-in-One Scheduling Power"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Title */}
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-800">
            All-in-One Scheduling Power
          </h2>
          <p className="mt-3 text-slate-600 max-w-2xl mx-auto">
            Everything you need to plan, schedule, and analyze your social media ,
            in one elegant, intelligent workspace.
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {FEATURES.map((f, i) => (
            <motion.article
              key={f.id}
              initial="offscreen"
              whileInView="onscreen"
              viewport={{ once: true, amount: 0.2 }}
              variants={cardVariants}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="group relative bg-white/80 backdrop-blur-md border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-lg transform transition-all hover:-translate-y-1 hover:scale-[1.012] focus-within:shadow-lg"
            >
              <div className="flex items-start gap-4">
                <div
                  className="flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center"
                  aria-hidden
                >
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-sky-100 to-violet-100 flex items-center justify-center">
                    <f.Icon className="w-6 h-6 text-sky-600 group-hover:text-violet-600 transition-colors" />
                  </div>
                </div>

                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-slate-800">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-slate-600 text-sm">{f.description}</p>

                 
                </div>
              </div>

              {/* subtle neon-ish glow ring on hover */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              >
                <div className="absolute inset-0 rounded-2xl border border-transparent shadow-[0_8px_30px_rgba(163,137,255,0.08)]"></div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
