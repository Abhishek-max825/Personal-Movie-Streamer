import { Play, Info } from 'lucide-react';
import Link from 'next/link';
import type { Post } from '@/types/api';
import { motion } from 'framer-motion';

interface Props {
    post: Post;
}

export const Hero = ({ post }: Props) => {
    const id = encodeURIComponent(post.link);

    // Helper to clean up the title
    const cleanTitle = (rawTitle: string) => {
        return rawTitle
            .replace(/\s*(\(\d{4}\)|\[.*?\]|\d{3,4}p|WEB-DL|Dual Audio|HEVC|x264|10Bit).*$/i, '') // Remove technical jargon
            .trim();
    };

    const displayTitle = cleanTitle(post.title);

    return (
        <div className="relative h-[80vh] w-full bg-black">
            {/* Background Image */}
            <div className="absolute inset-0">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.7 }}
                    transition={{ duration: 1.5 }}
                    className="h-full w-full"
                >
                    <img
                        src={post.image}
                        alt={displayTitle}
                        className="h-full w-full object-cover"
                    />
                </motion.div>
                {/* Gradients */}
                <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent bottom-0 h-64" />
            </div>

            {/* Content */}
            <div className="absolute inset-0 flex flex-col justify-center px-4 sm:px-6 lg:px-12 pb-32">
                <div className="max-w-2xl space-y-6 pt-20">
                    <motion.h1
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.2, duration: 0.8 }}
                        className="text-4xl md:text-6xl lg:text-7xl font-black text-white shadow-black drop-shadow-2xl leading-tight tracking-tight line-clamp-2"
                    >
                        {displayTitle}
                    </motion.h1>
                    <motion.p
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.4, duration: 0.8 }}
                        className="text-lg md:text-xl text-gray-200 drop-shadow-lg line-clamp-3 max-w-xl font-medium shadow-black"
                    >
                        {/* Description is not available in basic Post type, so we use a placeholder */}
                        Watch this amazing title now on BBHC Theatre. Experience high-quality streaming without interruptions.
                    </motion.p>

                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.6, duration: 0.8 }}
                        className="flex items-center gap-4 pt-4"
                    >
                        <Link href={`/title/${id}`} className="flex items-center gap-2 rounded bg-white px-8 py-3 text-lg font-bold text-black hover:bg-opacity-80 transition-all shadow-lg hover:scale-105 active:scale-95">
                            <Play className="h-6 w-6 fill-black" />
                            Play
                        </Link>
                        <button className="flex items-center gap-2 rounded bg-gray-600/70 px-8 py-3 text-lg font-bold text-white hover:bg-gray-600/50 transition-all backdrop-blur-md shadow-lg hover:scale-105 active:scale-95">
                            <Info className="h-6 w-6" />
                            More Info
                        </button>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};
