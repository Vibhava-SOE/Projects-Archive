import { fetchProjects } from '@/app/lib/api';
import Showcase from '@/app/components/Showcase';

export const revalidate = 3600; // Revalidate every hour

export default async function Home() {
  const data = await fetchProjects();

  return (
    <main className="min-h-screen bg-black">
      {/* Hero Section */}
      <div className="bg-zinc-950 border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight mb-4 font-clash">
            Innovation <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200">Showcase</span>
          </h1>
          <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto">
            Exploring the frontiers of technology across our departments.
          </p>
        </div>
      </div>

      <Showcase data={data} />
    </main>
  );
}
