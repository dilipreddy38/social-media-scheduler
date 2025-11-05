// 📁 test/src/sections/IntegrationSection.tsx
import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Instagram,
  Facebook,
  Twitter,
  Linkedin,
  Calendar,
  CheckCircle2,
  Plug,
} from "lucide-react";

type Integration = {
  id: string;
  name: string;
  Icon: React.ComponentType<any>;
  connected: boolean;
};

const initialIntegrations: Integration[] = [
  { id: "insta", name: "Instagram", Icon: Instagram, connected: true },
  { id: "fb", name: "Facebook", Icon: Facebook, connected: true },
  { id: "x", name: "X (Twitter)", Icon: Twitter, connected: false },
  { id: "ln", name: "LinkedIn", Icon: Linkedin, connected: true },
  { id: "cal", name: "Google Calendar", Icon: Calendar, connected: false },
];

export default function IntegrationSection() {
  const [integrations, setIntegrations] = useState(initialIntegrations);

  const handleToggle = (id: string) => {
    setIntegrations((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, connected: !i.connected } : i
      )
    );
  };

  return (
    <section
      id="integrations"
      className="relative py-24 bg-gradient-to-b from-[#FFFFFF] via-[#F4F8FF] to-[#F5F2FF]"
      aria-label="Integrations Showcase"
    >
      <div className="max-w-6xl mx-auto px-6 text-center">
        {/* Section Title */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-3xl sm:text-4xl font-extrabold text-slate-800"
        >
          Seamless Connections
        </motion.h2>

        <p className="mt-3 text-slate-600 max-w-2xl mx-auto">
          Integrate your favorite platforms in just one click. Stay connected and manage everything in one place.
        </p>

        {/* Integrations Grid / Carousel */}
        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          {integrations.map((intg, index) => (
            <motion.div
              key={intg.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className={`group relative rounded-2xl p-6 backdrop-blur-md border text-center shadow-md transition-all hover:shadow-xl hover:scale-[1.02] ${
                intg.connected
                  ? "bg-white/80 border-sky-200"
                  : "bg-white/60 border-slate-200"
              }`}
            >
              {/* Icon */}
              <div className="flex justify-center">
                <div
                  className={`w-16 h-16 rounded-xl flex items-center justify-center ${
                    intg.connected
                      ? "bg-gradient-to-br from-sky-100 to-violet-100"
                      : "bg-gradient-to-br from-slate-100 to-slate-50"
                  }`}
                >
                  <intg.Icon
                    className={`w-8 h-8 ${
                      intg.connected
                        ? "text-sky-600 group-hover:text-violet-600"
                        : "text-slate-500 group-hover:text-slate-700"
                    } transition-colors`}
                  />
                </div>
              </div>

              {/* Text */}
              <h3 className="mt-4 text-lg font-semibold text-slate-800">
                {intg.name}
              </h3>

              {/* Status Indicator */}
              <div className="mt-3 flex items-center justify-center gap-2">
                {intg.connected ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-sky-600" />
                    <span className="text-sky-600 text-sm font-medium">
                      Connected
                    </span>
                  </>
                ) : (
                  <>
                    <Plug className="w-5 h-5 text-slate-500" />
                    <span className="text-slate-500 text-sm font-medium">
                      Not Connected
                    </span>
                  </>
                )}
              </div>

              {/* Connect Button */}
              <button
                onClick={() => handleToggle(intg.id)}
                className={`mt-5 px-5 py-2 rounded-full font-medium text-sm transition-all shadow-sm ${
                  intg.connected
                    ? "bg-gradient-to-r from-violet-500 to-sky-500 text-white hover:scale-[1.03]"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {intg.connected ? "Disconnect" : "Connect"}
              </button>

              {/* Neon Glow */}
              <div
                aria-hidden
                className={`pointer-events-none absolute inset-0 rounded-2xl transition-all duration-300 ${
                  intg.connected
                    ? "shadow-[0_0_30px_rgba(125,185,255,0.3)]"
                    : "shadow-none"
                }`}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
