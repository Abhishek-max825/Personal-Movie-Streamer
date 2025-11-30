import Link from 'next/link';
import { Search, Film } from 'lucide-react';

export const Navbar = () => {
    return (
        <nav className="sticky top-0 z-50 w-full border-b border-white/10 bg-slate-900/80 backdrop-blur-md">
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
                <Link href="/" className="flex items-center gap-2">
                    <Film className="h-6 w-6 text-blue-500" />
                    <span className="text-xl font-bold text-white tracking-tight">Stream<span className="text-blue-500">Hub</span></span>
                </Link>

                <div className="flex items-center gap-4">
                    <div className="relative hidden md:block">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search movies..."
                            className="h-9 w-64 rounded-full bg-slate-800 pl-10 pr-4 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>
            </div>
        </nav>
    );
};
