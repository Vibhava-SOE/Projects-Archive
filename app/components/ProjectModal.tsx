'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Github, Linkedin, ExternalLink, Code2, Users, Lightbulb, Trophy, Target } from 'lucide-react';
import { Project } from '@/app/types';
import { useEffect } from 'react';
import { cn } from '@/app/lib/utils';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (project) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [project]);

  if (!project) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 md:p-8"
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-zinc-950 w-full max-w-5xl max-h-[90vh] overflow-hidden rounded-sm border border-zinc-800 shadow-2xl flex flex-col"
        >
          {/* Header */}
          <div className="p-6 md:p-8 border-b border-zinc-900 flex justify-between items-start gap-4">
            <div>
              <span className="inline-block px-3 py-1 text-xs font-mono uppercase tracking-widest text-emerald-400 bg-emerald-400/10 rounded-sm border border-emerald-400/20 mb-3">
                {project.department}
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-white font-clash leading-tight">
                {project.title}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-zinc-900 text-zinc-400 hover:text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 md:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">

              {/* Left Column: Description & Details */}
              <div className="lg:col-span-2 space-y-10">
                <section>
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-yellow-500" />
                    Overview
                  </h3>
                  <p className="text-zinc-400 leading-relaxed whitespace-pre-line text-lg">
                    {project.detailedDescription || project.shortDescription}
                  </p>
                </section>

                {project.techStack && (
                  <section>
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <Code2 className="w-5 h-5 text-purple-500" />
                      Technology Stack
                    </h3>
                    <div className="p-4 bg-zinc-900/50 rounded-xl border border-zinc-800/50">
                      <p className="text-zinc-400 whitespace-pre-line font-mono text-sm">
                        {project.techStack}
                      </p>
                    </div>
                  </section>
                )}

                {project.breakthroughs && (
                  <section>
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-green-500" />
                      Breakthroughs
                    </h3>
                    <p className="text-zinc-400 leading-relaxed whitespace-pre-line">
                      {project.breakthroughs}
                    </p>
                  </section>
                )}

                {project.futureScope && (
                  <section>
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <Target className="w-5 h-5 text-red-500" />
                      Future Scope
                    </h3>
                    <p className="text-zinc-400 leading-relaxed whitespace-pre-line">
                      {project.futureScope}
                    </p>
                  </section>
                )}
              </div>

              {/* Right Column: Links & Team */}
              <div className="space-y-8">
                {/* Links */}
                {project.links && (project.links.github || project.links.linkedin) && (
                  <div className="flex flex-col gap-3">
                    {project.links.github && (
                      <a
                        href={project.links.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-zinc-100 text-black rounded-lg hover:bg-white transition-all font-semibold"
                      >
                        <Github className="w-5 h-5" />
                        View Source
                      </a>
                    )}
                    {project.links.linkedin && (
                      <a
                        href={project.links.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-[#0a66c2] text-white rounded-lg hover:bg-[#004182] transition-colors font-semibold"
                      >
                        <Linkedin className="w-5 h-5" />
                        LinkedIn Post
                      </a>
                    )}
                  </div>
                )}

                {/* Team */}
                {project.students && project.students.length > 0 && (
                  <section>
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <Users className="w-5 h-5 text-teal-500" />
                      The Team
                    </h3>
                    <div className="space-y-3">
                      {project.students.map((student, idx) => (
                        <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-zinc-900 border border-zinc-800">
                          <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400 border border-zinc-700">
                            {(student.name || '?').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-white">
                              {student.name}
                            </p>
                            {student.email && (
                              <p className="text-xs text-zinc-500">
                                {student.email}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
