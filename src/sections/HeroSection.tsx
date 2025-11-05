import React from "react";
import { motion } from "framer-motion";
import { type User } from "firebase/auth";

interface HeroSectionProps {
  user: User | null;
  onProtectedNavigate: (path: string) => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({  onProtectedNavigate }) => {
  return (
    <section
      id="hero"
      className="relative flex flex-col items-center justify-center text-center px-6 py-12 sm:py-14 md:py-16 
                 bg-gradient-to-b from-white via-[#F8FAFF] to-[#EEF3FF]"
    >
      <motion.h1
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-900"
      >
        Plan it.{" "}
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
          Post it.
        </span>{" "}
        Relax.
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="mt-3 text-slate-600 max-w-2xl text-base sm:text-lg leading-relaxed"
      >
        SYLVX helps you manage and schedule all your social media posts effortlessly. <br />
        Focus on creating great content while we handle the timing.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9 }}
        className="mt-6"
      >
        <button
          onClick={() => onProtectedNavigate("/campaign")}
          className="px-7 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-full 
                     shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300"
        >
          Get Started →
        </button>
      </motion.div>
    </section>
  );
};

export default HeroSection;
