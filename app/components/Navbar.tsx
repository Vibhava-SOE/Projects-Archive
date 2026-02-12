'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 w-full border-b border-zinc-800 bg-black/80 backdrop-blur-md">
      <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-12 h-14 flex items-center justify-between">
        <a
          href="https://vibhava.cusat.co.in/"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-emerald-400 transition-colors font-sans"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Back to Vibhava</span>
          <span className="sm:hidden">Vibhava</span>
        </a>

        <span className="text-sm font-bold tracking-wider uppercase text-zinc-500 font-clash">
          Projects Archive
        </span>
      </div>
    </nav>
  );
}
