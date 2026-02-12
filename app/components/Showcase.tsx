'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DepartmentGroup, Project } from '@/app/types';
import ProjectCard from './ProjectCard';
import ProjectModal from './ProjectModal';
import { cn } from '@/app/lib/utils';

const DEPARTMENTS = [
  { id: 'ALL', label: 'All Projects' },
  { id: 'CS', label: 'CS' },
  { id: 'IT', label: 'IT' },
  { id: 'MECH', label: 'MECH' },
  { id: 'EC', label: 'EC' },
  { id: 'CIVIL', label: 'CIVIL' },
  { id: 'EEE', label: 'EEE' },
  { id: 'SAFETY', label: 'SAFETY' },
];

export default function Showcase({ data }: { data: DepartmentGroup[] }) {
  const [activeTab, setActiveTab] = useState('ALL');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Normalize and filter projects based on active tab
  const filteredProjects = useMemo(() => {
    const allProjects = data.flatMap(g => g.projects);

    if (activeTab === 'ALL') {
      return allProjects;
    }

    return allProjects.filter(p => p.department === activeTab);
  }, [data, activeTab]);

  return (
    <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-12 py-12 min-h-screen">
      {/* Tabs */}
      <div className="flex flex-wrap justify-center gap-2 mb-12">
        {DEPARTMENTS.filter(dept => {
          if (dept.id === 'ALL') return true;
          return data.flatMap(g => g.projects).some(p => p.department === dept.id);
        }).map((dept) => (
          <button
            key={dept.id}
            onClick={() => setActiveTab(dept.id)}
            className={cn(
              "px-6 py-2 rounded-sm text-sm font-bold uppercase tracking-wider transition-all duration-300 border",
              activeTab === dept.id
                ? "bg-emerald-400 text-black border-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.3)]"
                : "bg-black/50 text-zinc-500 border-zinc-800 hover:border-emerald-800 hover:text-zinc-300"
            )}
          >
            {dept.label}
          </button>
        ))}
      </div>

      {/* Projects Grid */}
      <div className="min-h-[400px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {filteredProjects.length > 0 ? (
              filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onClick={() => setSelectedProject(project)}
                />
              ))
            ) : (
              <div className="col-span-full flex flex-col items-center justify-center py-20 text-zinc-600">
                <p className="text-xl">No projects found for {activeTab}</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
