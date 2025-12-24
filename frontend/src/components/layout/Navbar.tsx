import Link from 'next/link';
import { Search, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';

export const Navbar = () => {
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [isScrolled, setIsScrolled] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 0) {
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleSearch = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && searchQuery.trim()) {
            router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
            setIsScrolled(true); // Ensure background is dark on search result pages
        }
    };

    return (
        <nav className={`fixed top-0 z-50 w-full transition-all duration-500 ${isScrolled || isMenuOpen ? 'bg-black/95 backdrop-blur-md shadow-lg' : 'bg-gradient-to-b from-black/80 to-transparent'
            }`}>
            <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-12">
                <div className="flex items-center gap-4 lg:gap-8">
                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="lg:hidden text-white p-1 hover:bg-white/10 rounded-md transition"
                    >
                        {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                    </button>

                    <Link href="/home" className="flex items-center gap-2">
                        <span className="text-xl md:text-2xl font-black uppercase tracking-tighter text-[#E50914] drop-shadow-[0_0_10px_rgba(229,9,20,0.4)] whitespace-nowrap">
                            BBHC Theatre
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden lg:flex items-center gap-6">
                        <Link href="/home" className="text-sm font-medium text-zinc-300 hover:text-white transition">Home</Link>
                        <Link href="/series" className="text-sm font-medium text-zinc-300 hover:text-white transition">Series</Link>
                        <Link href="/movies" className="text-sm font-medium text-zinc-300 hover:text-white transition">Movies</Link>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className={`relative flex items-center transition-all duration-300 ${isSearchOpen ? 'w-32 sm:w-64' : 'w-8'}`}>
                        {isSearchOpen && (
                            <input
                                autoFocus
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={handleSearch}
                                onBlur={() => !searchQuery && setIsSearchOpen(false)}
                                placeholder="Search..."
                                className="w-full bg-zinc-900/80 pl-4 pr-10 py-1.5 text-sm text-white placeholder-zinc-500 border border-zinc-700 rounded focus:border-red-600 focus:outline-none backdrop-blur-sm"
                            />
                        )}
                        <button
                            onClick={() => setIsSearchOpen(!isSearchOpen)}
                            className={`absolute right-0 p-1.5 text-zinc-300 hover:text-white transition-colors ${isSearchOpen ? 'text-zinc-500' : ''}`}
                        >
                            <Search className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="lg:hidden bg-black/95 border-t border-zinc-800 backdrop-blur-xl overflow-hidden shadow-2xl"
                    >
                        <div className="container mx-auto py-6 px-4 flex flex-col gap-6">
                            <Link
                                href="/home"
                                onClick={() => setIsMenuOpen(false)}
                                className="text-lg font-bold text-white flex items-center justify-between group"
                            >
                                Home
                                <div className="h-1.5 w-1.5 rounded-full bg-red-600 opacity-0 group-hover:opacity-100 transition"></div>
                            </Link>
                            <Link
                                href="/series"
                                onClick={() => setIsMenuOpen(false)}
                                className="text-lg font-bold text-white flex items-center justify-between group"
                            >
                                Series
                                <div className="h-1.5 w-1.5 rounded-full bg-red-600 opacity-0 group-hover:opacity-100 transition"></div>
                            </Link>
                            <Link
                                href="/movies"
                                onClick={() => setIsMenuOpen(false)}
                                className="text-lg font-bold text-white flex items-center justify-between group"
                            >
                                Movies
                                <div className="h-1.5 w-1.5 rounded-full bg-red-600 opacity-0 group-hover:opacity-100 transition"></div>
                            </Link>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};
