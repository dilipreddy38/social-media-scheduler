// 📁 test/src/sections/FooterSection.tsx
import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUp, Send } from "lucide-react";

export default function FooterSection() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    // 🔧 Integrate this function with Firebase or your API endpoint
    console.log("Subscribed with:", email);
    setEmail("");
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer
      id="footer"
      className="relative bg-gradient-to-b from-white via-[#F7F8FF] to-[#F3F0FF] border-t border-slate-200 pt-16 pb-8 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Grid Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-10">
          {/* Product Column */}
          <div>
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Product</h3>
            <ul className="space-y-2 text-slate-600 text-sm">
              <li><a href="#features" className="hover:text-violet-600 transition">Features</a></li>
              <li><a href="#workflow" className="hover:text-violet-600 transition">Workflow</a></li>
              <li><a href="#integrations" className="hover:text-violet-600 transition">Integrations</a></li>
              <li><a href="/pricing" className="hover:text-violet-600 transition">Pricing</a></li>
            </ul>
          </div>

          {/* Company Column */}
          <div>
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Company</h3>
            <ul className="space-y-2 text-slate-600 text-sm">
              <li><a href="/about" className="hover:text-violet-600 transition">About Us</a></li>
              <li><a href="/careers" className="hover:text-violet-600 transition">Careers</a></li>
              <li><a href="/blog" className="hover:text-violet-600 transition">Blog</a></li>
              <li><a href="/contact" className="hover:text-violet-600 transition">Contact</a></li>
            </ul>
          </div>

          {/* Support Column */}
          <div>
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Support</h3>
            <ul className="space-y-2 text-slate-600 text-sm">
              <li><a href="/help" className="hover:text-violet-600 transition">Help Center</a></li>
              <li><a href="/faq" className="hover:text-violet-600 transition">FAQ</a></li>
              <li><a href="/terms" className="hover:text-violet-600 transition">Terms of Service</a></li>
              <li><a href="/privacy" className="hover:text-violet-600 transition">Privacy Policy</a></li>
            </ul>
          </div>

          {/* Newsletter Column */}
          <div>
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Stay Updated</h3>
            <p className="text-slate-600 text-sm mb-3">
              Join our newsletter for the latest scheduling updates.
            </p>
            <form onSubmit={handleSubscribe} className="flex items-center bg-white/80 backdrop-blur-sm border border-slate-200 rounded-full overflow-hidden shadow-sm">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-grow px-4 py-2 text-sm text-slate-700 bg-transparent outline-none"
                required
              />
              <button
                type="submit"
                className="p-2 bg-gradient-to-r from-sky-500 to-violet-500 text-white rounded-full mr-1 hover:scale-105 transition"
                aria-label="Subscribe"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Divider */}
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent my-6"
        />

        {/* Bottom Section */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-500">
            © {currentYear} <span className="font-semibold text-slate-700">SYLVX - Social Media Scheduler</span>. All rights reserved.
          </p>

          
        </div>

        {/* Scroll To Top Button */}
        <motion.button
          onClick={scrollToTop}
          whileHover={{ scale: 1.1 }}
          className="fixed bottom-6 right-6 bg-gradient-to-r from-sky-500 to-violet-500 text-white p-3 rounded-full shadow-lg hover:shadow-xl focus:ring-4 focus:ring-sky-200 transition"
          aria-label="Scroll to top"
        >
          <ArrowUp className="w-5 h-5" />
        </motion.button>
      </div>
    </footer>
  );
}
