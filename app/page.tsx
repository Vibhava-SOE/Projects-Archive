import { fetchProjects } from '@/app/lib/api';
import Showcase from '@/app/components/Showcase';

export const revalidate = 3600; // Revalidate every hour

export default async function Home() {
  const data = await fetchProjects();

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-black">
      {/* Hero Section */}
      <div className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h1 className="text-4xl md:text-6xl font-black text-zinc-900 dark:text-white tracking-tight mb-4">
            Innovation Showcase
          </h1>
          <p className="text-lg md:text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
            Exploring the frontiers of technology across our departments.
          </p>
        </div>
      </div>

      <Showcase data={data} />
    </main>
  );
}
