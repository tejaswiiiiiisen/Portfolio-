"use client";

import { useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, Cpu, X } from "lucide-react";
import { DarkRevealItem } from "@/components/DarkReveal";
import type { Project } from "./Projects";

export default function ProjectCaseStudyModal({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const modalScrollRef = useRef<HTMLDivElement | null>(null);

  return (
    <AnimatePresence>
      {project && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-xl">
          <motion.div
            ref={modalScrollRef}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25 }}
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#0a0a0a] p-6 sm:p-10 shadow-2xl"
          >
            <button
              onClick={onClose}
              className="absolute top-6 right-6 p-2 rounded-full border border-white/10 bg-white/5 text-neutral-400 hover:text-white transition-colors"
              aria-label="Close case study"
            >
              <X className="h-5 w-5" />
            </button>

            <DarkRevealItem root={modalScrollRef} threshold={0.22}>
              <div className="flex items-center gap-2 text-xs font-mono text-amber-400">
                <Cpu className="h-4 w-4" />
                <span>CASE STUDY BRIEF // {project.category}</span>
              </div>
              <h3 className="mt-3 text-2xl sm:text-3xl font-bold text-white">{project.title}</h3>
              <p className="text-sm text-neutral-400 mt-1 font-mono">{project.subtitle}</p>
            </DarkRevealItem>

            <DarkRevealItem root={modalScrollRef} threshold={0.22} delay={0.09}>
              <div className="mt-6 border-y border-white/10 py-5">
                <h4 className="text-xs font-mono uppercase text-neutral-400 tracking-wider">Technical Architecture</h4>
                <p className="mt-2 text-sm sm:text-base text-neutral-200 leading-relaxed font-light">{project.longDescription}</p>
              </div>
            </DarkRevealItem>

            <div className="mt-6 grid grid-cols-3 gap-3">
              {project.metrics.map((metric) => (
                <DarkRevealItem key={metric.label} root={modalScrollRef} threshold={0.22} delay={0.18}>
                  <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3 text-center">
                    <span className="text-[11px] font-mono text-neutral-500 uppercase">{metric.label}</span>
                    <p className="text-base font-bold text-white mt-1">{metric.value}</p>
                  </div>
                </DarkRevealItem>
              ))}
            </div>

            <DarkRevealItem root={modalScrollRef} threshold={0.22} delay={0.27}>
              <div className="mt-6">
                <div className="text-xs font-mono text-neutral-400 mb-2">INTEGRATED TECHNOLOGIES</div>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span key={tag} className="rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs font-mono text-neutral-300">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </DarkRevealItem>

            <DarkRevealItem root={modalScrollRef} threshold={0.22} delay={0.36}>
            <div className="mt-8 flex items-center justify-end gap-3 pt-4 border-t border-white/10">
              <button onClick={onClose} className="rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-xs font-mono text-neutral-300 hover:bg-white/10 transition-colors">
                Close
              </button>
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-amber-500 hover:bg-amber-400 text-black px-6 py-2.5 text-xs font-bold transition-all shadow-lg shadow-amber-500/20">
                <ExternalLink className="h-4 w-4" />
                <span>Inspect Codebase</span>
              </a>
            </div>
            </DarkRevealItem>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
