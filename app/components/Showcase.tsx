'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { DepartmentGroup, Project } from '@/app/types';
import ProjectCard from './ProjectCard';
import ProjectModal from './ProjectModal';

export default function Showcase({ data }: { data: DepartmentGroup[] }) {
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);

    if (!data || data.length === 0) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-12 text-center text-zinc-500">
                No projects found. Please check the data source.
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {data.map((dept) => (
                <section key={dept.name} className="mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="mb-8 flex items-end gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4"
                    >
                        <h2 className="text-3xl font-bold text-zinc-900 dark:text-white">
                            {dept.name}
                        </h2>
                        <span className="text-zinc-500 mb-1">
                            {dept.projects.length} Project{dept.projects.length !== 1 && 's'}
                        </span>
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {dept.projects.map((project) => (
                            <ProjectCard
                                key={project.id}
                                project={project}
                                onClick={() => setSelectedProject(project)}
                            />
                        ))}
                    </div>
                </section>
            ))}

            <ProjectModal
                project={selectedProject}
                onClose={() => setSelectedProject(null)}
            />
        </div>
    );
}
