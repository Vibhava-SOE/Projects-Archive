'use client';

import { motion } from 'framer-motion';
import { Project } from '@/app/types';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/app/lib/utils';

interface ProjectCardProps {
  project: Project;
  onClick: () => void;
}

export default function ProjectCard({ project, onClick }: ProjectCardProps) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="group relative bg-zinc-900/50 border border-zinc-800 rounded-sm overflow-hidden hover:border-zinc-600 transition-all duration-300 cursor-pointer flex flex-col h-full backdrop-blur-sm"
      onClick={onClick}
    >
      <div className="p-6 flex flex-col h-full">
        <div className="flex justify-between items-start mb-4">
          <span className="px-2 py-1 text-[10px] font-mono uppercase tracking-widest text-zinc-400 bg-zinc-800/50 rounded-sm border border-zinc-700/50">
            {project.department || 'General'}
          </span>
          <ArrowUpRight className="w-5 h-5 text-zinc-600 group-hover:text-white transition-colors duration-300" />
        </div>

        <h3 className="text-xl font-bold text-white font-clash mb-3 group-hover:text-emerald-400 transition-colors duration-300 line-clamp-2">
          {project.title}
        </h3>

        <p className="text-zinc-400 text-sm leading-relaxed line-clamp-3 mb-6 flex-grow font-sans">
          {project.shortDescription}
        </p>

        <div className="pt-4 border-t border-zinc-800/50 flex items-center gap-2">
          <div className="flex -space-x-2">
            {project.students && project.students.slice(0, 3).map((s, i) => (
              <div key={i} className="w-6 h-6 rounded-full bg-zinc-800 border border-zinc-900 flex items-center justify-center text-[10px] text-zinc-400">
                {s.name ? s.name.charAt(0).toUpperCase() : '?'}
              </div>
            ))}
            {project.students && project.students.length > 3 && (
              <div className="w-6 h-6 rounded-full bg-zinc-800 border border-zinc-900 flex items-center justify-center text-[10px] text-zinc-400">
                +{project.students.length - 3}
              </div>
            )}
          </div>
          <span className="text-xs text-zinc-500 ml-2">Team</span>
        </div>
      </div>
    </motion.div>
  );
}
