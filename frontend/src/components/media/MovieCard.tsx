import type { Post } from '@/types/api';
import Link from 'next/link';

interface Props {
    post: Post;
}

export const MovieCard = ({ post }: Props) => {
    const id = encodeURIComponent(post.link);

    return (
        <Link href={`/title/${id}`} className="block h-full">
            <div className="group relative h-full w-full overflow-hidden rounded-md cursor-pointer transition-all duration-300 hover:scale-110 hover:z-50 hover:shadow-xl">
                <img
                    src={post.image}
                    alt={post.title}
                    className="h-full w-full object-cover rounded-md"
                    loading="lazy"
                />

                {/* Overlay only on hover */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-2">
                    <p className="text-center font-bold text-white text-sm line-clamp-3">{post.title}</p>
                </div>
            </div>
        </Link>
    );
};
