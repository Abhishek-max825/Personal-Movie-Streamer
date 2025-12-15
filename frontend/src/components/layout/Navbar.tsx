import Link from 'next/link';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/router';

export const Navbar = () => {
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const router = useRouter();

    const handleSearch = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && searchQuery.trim()) {
            router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
            setIsSearchOpen(false); // Optional: close after search? Or keep open. Netflix keeps text.
        }
    };

    return (
        <nav className="fixed top-0 z-50 w-full bg-gradient-to-b from-black/80 to-transparent transition-all duration-300">
            <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                <Link href="/home" className="flex items-center gap-2">
                    <span className="text-2xl font-bold uppercase tracking-wide text-[#E50914] drop-shadow-md">BBHC Theatre</span>
                </Link>

                <div className="flex items-center gap-6">
                    <div className="hidden md:flex items-center gap-4 text-sm font-medium text-gray-300">
                        <Link href="/home" className="hover:text-white transition-colors">Home</Link>
                        <Link href="/series" className="hover:text-white transition-colors">Series</Link>
                        <Link href="/movies" className="hover:text-white transition-colors">Movies</Link>
                        <Link href="#" className="hover:text-white transition-colors">New & Popular</Link>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className={`flex items-center border ${isSearchOpen ? 'border-white bg-black/80 px-2' : 'border-transparent'} transition-all duration-300`}>
                            <button onClick={() => setIsSearchOpen(!isSearchOpen)} className="text-white hover:text-gray-300 focus:outline-none p-1">
                                <Search className="h-6 w-6" />
                            </button>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={handleSearch}
                                placeholder="Titles, people, genres"
                                className={`${isSearchOpen ? 'w-60 opacity-100 ml-2' : 'w-0 opacity-0'} bg-transparent text-white text-sm focus:outline-none transition-all duration-300 placeholder-gray-400`}
                            />
                        </div>

                        <div className="h-8 w-8 overflow-hidden rounded-md bg-zinc-800 cursor-pointer border border-transparent hover:border-white/50 transition-all">
                            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
};
