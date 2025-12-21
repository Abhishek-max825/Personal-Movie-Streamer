import type { Post } from '@/types/api';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface Props {
    post: Post;
}

export const MovieCard = ({ post }: Props) => {
    const id = encodeURIComponent(post.link);
    const [imgError, setImgError] = useState(false);

    return (
        <Link href={`/title/${id}`} className="block h-full">
            <motion.div
                whileHover={{ scale: 1.05, zIndex: 10 }}
                transition={{ duration: 0.2 }}
                className="group relative h-full w-full overflow-hidden rounded-md cursor-pointer shadow-md hover:shadow-xl bg-zinc-800"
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
                    <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-zinc-800 via-zinc-900 to-black p-3 text-center border border-zinc-700 relative">
                        <img
                            src="/popcorn-placeholder.png"
                            alt="Popcorn"
                            className="w-2
                            6 h-16 object-contain opacity-60 mb-2"
                        />
                        <span className="text-xs text-zinc-400 font-medium line-clamp-2">
                            {post.title}
                        </span>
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
                        <p className="text-center font-bold text-white text-sm line-clamp-3">{post.title}</p>
                    </motion.div>
                )}
            </motion.div>
        </Link>
    );
};
