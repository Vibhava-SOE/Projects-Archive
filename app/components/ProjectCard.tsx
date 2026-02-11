'use client';

import { motion } from 'framer-motion';
import { Project } from '@/app/types';
import { ArrowRight } from 'lucide-react';

interface ProjectCardProps {
    project: Project;
    onClick: () => void;
}

export default function ProjectCard({ project, onClick }: ProjectCardProps) {
    return (
        <motion.div
            whileHover={{ y: -5 }}
            className="group relative bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col h-full"
            onClick={onClick}
        >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-600 transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />

            <div className="p-6 flex flex-col flex-grow">
                <div className="mb-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                        {project.department}
                    </span>
                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white mt-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {project.title}
                    </h3>
                </div>

                <p className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed line-clamp-3 mb-6 flex-grow">
                    {project.shortDescription}
                </p>

                <div className="flex items-center text-sm font-medium text-zinc-900 dark:text-white mt-auto pt-4 border-t border-zinc-100 dark:border-zinc-800 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    View Details
                    <ArrowRight className="w-4 h-4 ml-2 transform group-hover:translate-x-1 transition-transform" />
                </div>
            </div>
        </motion.div>
    );
}
