import type { Post } from '@/types/api';
import { MovieCard } from '@/components/media/MovieCard';
import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface Props {
    title: string;
    movies: Post[];
}

export const Row = ({ title, movies }: Props) => {
    const rowRef = useRef<HTMLDivElement>(null);

    const scroll = (direction: 'left' | 'right') => {
        if (rowRef.current) {
            const { scrollLeft, clientWidth } = rowRef.current;
            const scrollTo = direction === 'left'
                ? scrollLeft - clientWidth / 2
                : scrollLeft + clientWidth / 2;

            rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
        }
    };

    if (movies.length === 0) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="py-8 space-y-4 group"
        >
            <h2 className="px-4 text-2xl font-semibold text-white/90 hover:text-white transition-colors cursor-pointer">
                {title}
            </h2>

            <div className="relative">
                <button
                    onClick={() => scroll('left')}
                    className="absolute left-0 top-0 bottom-0 z-40 h-full w-14 opacity-0 group-hover:opacity-100 transition-all duration-300 bg-black/50 hover:bg-black/70 flex items-center justify-center backdrop-blur-sm"
                >
                    <ChevronLeft className="h-10 w-10 text-white drop-shadow-lg transform hover:scale-125 transition-transform" />
                </button>

                <div
                    ref={rowRef}
                    className="flex items-center gap-3 overflow-x-auto scrollbar-hide px-4 scroll-smooth py-4"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                    {movies.map((movie, idx) => (
                        <div key={`${movie.link}-${idx}`} className="flex-none w-[160px] md:w-[200px] lg:w-[240px]">
                            <MovieCard post={movie} />
                        </div>
                    ))}
                </div>

                <button
                    onClick={() => scroll('right')}
                    className="absolute right-0 top-0 bottom-0 z-40 h-full w-14 opacity-0 group-hover:opacity-100 transition-all duration-300 bg-black/50 hover:bg-black/70 flex items-center justify-center backdrop-blur-sm"
                >
                    <ChevronRight className="h-10 w-10 text-white drop-shadow-lg transform hover:scale-125 transition-transform" />
                </button>
            </div>
        </motion.div>
    );
};
