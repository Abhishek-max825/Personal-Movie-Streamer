import type { Post } from '@/types/api';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { ImageOff } from 'lucide-react';

import { cleanTitle } from '@/utils/textUtils';

interface Props {
    post: Post;
}

export const MovieCard = ({ post }: Props) => {
    const id = encodeURIComponent(post.link);
    const [imgError, setImgError] = useState(false);
    const displayTitle = cleanTitle(post.title);

    return (
        <Link href={`/title/${id}`} className="block h-full">
            <motion.div
                whileHover={{ scale: 1.05, zIndex: 10 }}
                transition={{ duration: 0.2 }}
                className="group relative h-full w-full aspect-[2/3] overflow-hidden rounded-md cursor-pointer shadow-md hover:shadow-xl bg-zinc-800"
            >
                {!imgError ? (
                    <img
                        src={post.image}
                        alt={post.title}
                        className="h-full w-full object-cover rounded-md"
                        loading="lazy"
                        onError={() => setImgError(true)}
                    />
                ) : (
                    <div className="h-full w-full relative bg-zinc-900 border border-zinc-800">
                        <img
                            src="/popcorn-placeholder.png"
                            alt="No Poster Available"
                            className="h-full w-full object-cover opacity-50"
                        />
                        <div className="absolute inset-0 flex items-end p-2 bg-gradient-to-t from-black via-black/50 to-transparent">
                            <span className="text-xs text-white font-medium line-clamp-3 text-center w-full shadow-black drop-shadow-md">
                                {displayTitle}
                            </span>
                        </div>
                    </div>
                )}

                {/* Overlay only on hover (only show if image is valid, otherwise fallback already has title) */}
                {!imgError && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        whileHover={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                        className="absolute inset-0 bg-black/60 flex items-center justify-center p-2"
                    >
                        <p className="text-center font-bold text-white text-sm line-clamp-3">{displayTitle}</p>
                    </motion.div>
                )}
            </motion.div>
        </Link>
    );
};
