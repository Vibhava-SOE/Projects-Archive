'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Code, Calendar, User, Lightbulb, TrendingUp } from 'lucide-react';
import { Project } from '@/app/types';
import { useEffect } from 'react';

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
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            >
                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    onClick={(e) => e.stopPropagation()}
                    className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col border border-zinc-200 dark:border-zinc-800"
                >
                    <div className="flex items-center justify-between p-6 border-b border-zinc-100 dark:border-zinc-800">
                        <div>
                            <span className="text-sm font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                                {project.department}
                            </span>
                            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mt-1">
                                {project.title}
                            </h2>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        >
                            <X className="w-6 h-6 text-zinc-500" />
                        </button>
                    </div>

                    <div className="overflow-y-auto p-6 space-y-8">
                        {/* Links Section */}
                        {project.links && (project.links.github || project.links.linkedin) && (
                            <div className="flex gap-4">
                                {project.links.github && (
                                    <a
                                        href={project.links.github}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white rounded-lg hover:bg-zinc-700 transition-colors text-sm font-medium"
                                    >
                                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" /></svg>
                                        GitHub
                                    </a>
                                )}
                                {project.links.linkedin && (
                                    <a
                                        href={project.links.linkedin}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 px-4 py-2 bg-[#0077b5] text-white rounded-lg hover:bg-[#006396] transition-colors text-sm font-medium"
                                    >
                                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd" /></svg>
                                        LinkedIn
                                    </a>
                                )}
                            </div>
                        )}

                        {/* Detailed Description */}
                        <section>
                            <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-3 flex items-center gap-2">
                                <Lightbulb className="w-5 h-5 text-yellow-500" />
                                About the Project
                            </h3>
                            <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                                {project.detailedDescription || project.shortDescription}
                            </p>
                        </section>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Tech Stack */}
                            {project.techStack && (
                                <section>
                                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-3 flex items-center gap-2">
                                        <Code className="w-5 h-5 text-purple-500" />
                                        Tech Stack
                                    </h3>
                                    <p className="text-zinc-600 dark:text-zinc-300 whitespace-pre-line">
                                        {project.techStack}
                                    </p>
                                </section>
                            )}

                            {/* Breakthroughs */}
                            {project.breakthroughs && (
                                <section>
                                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-3 flex items-center gap-2">
                                        <TrendingUp className="w-5 h-5 text-green-500" />
                                        Key Achievements
                                    </h3>
                                    <p className="text-zinc-600 dark:text-zinc-300 whitespace-pre-line">
                                        {project.breakthroughs}
                                    </p>
                                </section>
                            )}
                        </div>

                        {/* Future Scope */}
                        {project.futureScope && (
                            <section>
                                <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-3 flex items-center gap-2">
                                    <Calendar className="w-5 h-5 text-orange-500" />
                                    Future Scope
                                </h3>
                                <p className="text-zinc-600 dark:text-zinc-300 whitespace-pre-line">
                                    {project.futureScope}
                                </p>
                            </section>
                        )}

                        {/* Team */}
                        {project.students && project.students.length > 0 && (
                            <section className="bg-zinc-50 dark:bg-zinc-800/50 rounded-xl p-6">
                                <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
                                    <User className="w-5 h-5 text-blue-500" />
                                    Team
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {project.students.map((student, idx) => (
                                        <div key={idx} className="flex items-center gap-3 bg-white dark:bg-zinc-800 p-3 rounded-lg border border-zinc-100 dark:border-zinc-700 shadow-sm">
                                            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-sm">
                                                {(student.name || 'S').charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-sm font-medium text-zinc-900 dark:text-white">
                                                    {student.name || 'Unknown Student'}
                                                </span>
                                                {student.email && (
                                                    <span className="text-xs text-zinc-500 flex items-center gap-1">
                                                        <Mail className="w-3 h-3" />
                                                        {student.email}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
