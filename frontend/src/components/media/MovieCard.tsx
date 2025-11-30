import type { Post } from '@/types/api';
import Link from 'next/link';

interface Props {
    post: Post;
}

export const MovieCard = ({ post }: Props) => {
    // Encode the link to pass as ID
    const id = encodeURIComponent(post.link);

    return (
        <Link href={`/title/${id}`}>
            <div className="group relative aspect-[2/3] overflow-hidden rounded-xl bg-slate-800 cursor-pointer transition-all hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/20">
                <img
                    src={post.image}
                    alt={post.title}
                    className="h-full w-full object-cover transition-opacity duration-300 group-hover:opacity-80"
                    loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                    <h3 className="text-white font-bold text-lg leading-tight line-clamp-2">{post.title}</h3>
                    <button className="mt-3 w-full rounded-lg bg-blue-600 py-2 text-sm font-semibold text-white shadow-lg hover:bg-blue-500 transition-colors">
                        Watch Now
                    </button>
                </div>
            </div>
        </Link>
    );
};
