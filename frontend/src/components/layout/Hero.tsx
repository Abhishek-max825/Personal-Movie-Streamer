import { Play, Info, ImageOff } from 'lucide-react';
import Link from 'next/link';
import type { Post } from '@/types/api';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { cleanTitle } from '@/utils/textUtils';

interface Props {
    post: Post;
    description?: string;
}

export const Hero = ({ post, description }: Props) => {
    const id = encodeURIComponent(post.link);

    const displayTitle = cleanTitle(post.title);
    const [imgError, setImgError] = useState(false);

    // Determine valid description
    const isJunkDescription = (desc?: string) => {
        if (!desc) return true;
        // Check for common filename patterns in description
        const junkPattern = /(\(\d{4}\)|\[.*?\]|\d{3,4}p|WEB-DL|Dual Audio|HEVC|x264|10Bit|HDTC|BluRay|ESub)/i;
        return junkPattern.test(desc) || desc.trim() === post.title.trim() || cleanTitle(desc) === displayTitle;
    };

    const finalDescription = !isJunkDescription(description)
        ? description
        : "Watch this amazing title now on BBHC Theatre. Experience high-quality streaming without interruptions.";

    return (
        <div className="relative h-[80vh] w-full bg-black">
            {/* Background Image */}
            <div className="absolute inset-0">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, scale: 1.05 }}
                    transition={{
                        opacity: { duration: 1.5 },
                        scale: { duration: 20, ease: "linear", repeat: Infinity, repeatType: "reverse" }
                    }}
                    className="h-full w-full"
                >
                    {!imgError ? (
                        <img
                            src={post.image}
                            alt={displayTitle}
                            className="h-full w-full object-cover"
                            onError={() => setImgError(true)}
                        />
                    ) : (
                        <div className="h-full w-full flex items-center justify-center bg-zinc-900">
                            <div className="absolute inset-0 bg-[url('https://assets.nflxext.com/ffe/siteui/vlv3/f85718e0-bc46-4f47-90f8-b787af293e56/20002.jpg')] bg-cover opacity-20 blur-sm"></div>
                        </div>
                    )}
                </motion.div>
                {/* Gradients */}
                <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/20 to-transparent bottom-0 h-[50vh]" />
            </div>

            {/* Content */}
            <div className="absolute inset-0 flex flex-col justify-center px-4 sm:px-6 lg:px-12 pb-32">
                <div className="max-w-2xl space-y-6 pt-20">
                    <motion.h1
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.2, duration: 0.8 }}
                        className="text-3xl sm:text-5xl lg:text-7xl font-black text-white shadow-black drop-shadow-2xl leading-[1.1] tracking-tighter"
                    >
                        {displayTitle}
                    </motion.h1>
                    <motion.p
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.4, duration: 0.8 }}
                        className="text-lg md:text-xl text-gray-200 drop-shadow-lg line-clamp-3 max-w-xl font-medium shadow-black"
                    >
                        {finalDescription}
                    </motion.p>

                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.6, duration: 0.8 }}
                        className="flex flex-wrap items-center gap-3 sm:gap-4 pt-4"
                    >
                        <Link href={`/title/${id}`} className="flex flex-1 sm:flex-none items-center justify-center gap-3 rounded bg-white px-6 sm:px-8 py-3 text-base sm:text-lg font-bold text-black hover:bg-gray-200 transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:scale-105 active:scale-95">
                            <Play className="h-5 w-5 sm:h-6 sm:h-6 fill-black" />
                            Play
                        </Link>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};
