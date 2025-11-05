// 📁 test/src/sections/WorkflowSection.tsx
import { motion } from "framer-motion";
import { PenTool, FilePlus2, CalendarCheck2, CloudUpload } from "lucide-react";

const steps = [
  {
    id: 1,
    title: "Create Campaign",
    description: "Start by creating a new campaign to organize your social media content.",
    icon: PenTool,
  },
  {
    id: 2,
    title: "Add Posts",
    description: "Design and upload your posts , images, videos, or text content , instantly.",
    icon: FilePlus2,
  },
  {
    id: 3,
    title: "Schedule",
    description: "Pick ideal times, set automation rules, and queue your posts with precision.",
    icon: CalendarCheck2,
  },
  {
    id: 4,
    title: "Sync to Calendar",
    description: "Easily sync all scheduled posts to your connected calendar in one click.",
    icon: CloudUpload,
  },
];

export default function WorkflowSection() {
  return (
    <section
      id="workflow"
      className="relative py-24 bg-gradient-to-b from-[#F6F9FF] via-[#FFFFFF] to-[#F8F4FF]"
      aria-label="Workflow Timeline"
    >
      <div className="max-w-6xl mx-auto px-6 text-center">
        {/* Section Heading */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-3xl sm:text-4xl font-extrabold text-slate-800"
        >
          How It Works
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mt-3 text-slate-600 max-w-2xl mx-auto"
        >
          A simple, intuitive process , from campaign creation to calendar sync , all in one seamless flow.
        </motion.p>

        {/* Timeline */}
        <div className="relative mt-16 flex flex-col sm:flex-row sm:justify-center sm:items-center gap-10 sm:gap-20">
          {steps.map((step, index) => (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.2 }}
              className="relative flex flex-col items-center text-center group"
            >
              {/* Icon Bubble */}
              <div className="w-20 h-20 rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200 flex items-center justify-center shadow-md group-hover:shadow-xl group-hover:scale-105 transition-all">
                <step.icon className="w-10 h-10 text-sky-600 group-hover:text-violet-600 transition-colors" />
              </div>

              {/* Text */}
              <h3 className="mt-4 text-lg font-semibold text-slate-800">
                {step.title}
              </h3>
              <p className="mt-2 text-slate-600 text-sm max-w-xs">{step.description}</p>

              {/* Connecting Line */}
              {index < steps.length - 1 && (
                <div
                  aria-hidden
                  className="hidden sm:block absolute top-1/2 right-[-70px] w-32 h-[2px] bg-gradient-to-r from-sky-300 to-violet-300"
                />
              )}
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="mt-16"
        >
          
        </motion.div>
      </div>
    </section>
  );
}
