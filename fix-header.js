const fs = require('fs');

const content = `'use client';
import Link from 'next/link';
import { Search, User } from 'lucide-react';

export default function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 bg-[#0f0f11]/90 backdrop-blur-md border-b border-zinc-800 z-50 h-14 flex items-center justify-between px-4">
      <div className="flex items-center gap-6">
        <Link href="/" className="text-xl font-black text-[#e50914] tracking-tight">
          Oskar <span className="text-white">TV</span>
        </Link>
        <Link href="/football" className="text-sm font-bold text-white hover:text-[#e50914] transition">
          مباريات
        </Link>
      </div>

      <div className="flex items-center gap-4 text-zinc-400">
        <Link href="/search" className="hover:text-white transition">
          <Search className="w-5 h-5" />
        </Link>
        <button className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center overflow-hidden hover:border-[#e50914] transition">
          <User className="w-4 h-4 text-zinc-400" />
        </button>
      </div>
    </header>
  );
}
`;

fs.writeFileSync('src/components/Header.tsx', content);
console.log('✅ Header fixed and saved perfectly!');