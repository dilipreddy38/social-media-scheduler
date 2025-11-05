import React from "react";
import { motion } from "framer-motion";
import { type User } from "firebase/auth";

interface CTASectionProps {
  user: User | null;
  onProtectedNavigate: (path: string) => void;
}

const CTASection: React.FC<CTASectionProps> = ({  onProtectedNavigate }) => {
  return (
    <section className="relative py-16 bg-gradient-to-b from-[#EEF3FF] to-white text-center px-6">
      <motion.h2
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-3xl sm:text-4xl font-bold text-slate-900"
      >
        Take control of your social strategy today
      </motion.h2>

      <motion.p
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="mt-3 text-slate-600 max-w-xl mx-auto text-base sm:text-lg leading-relaxed"
      >
        Start planning, scheduling, and growing your brand effortlessly with SYLVX.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9 }}
        className="mt-8"
      >
        <button
          onClick={() => onProtectedNavigate("/campaign")}
          className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-full 
                     shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300"
        >
          Get Started →
        </button>
      </motion.div>
    </section>
  );
};

export default CTASection;
