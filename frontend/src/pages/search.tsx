import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Head from 'next/head';
import { searchContent } from '@/services/apiClient';
import { MovieCard } from '@/components/media/MovieCard';
import type { Post } from '@/types/api';

export default function SearchPage() {
    const router = useRouter();
    const { q } = router.query;

    const [results, setResults] = useState<Post[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!q) return;

        const fetchResults = async () => {
            setLoading(true);
            try {
                const data = await searchContent(q as string);
                setResults(data);
            } catch (error) {
                console.error("Search failed", error);
                setResults([]);
            } finally {
                setLoading(false);
            }
        };

        fetchResults();
    }, [q]);

    return (
        <>
            <Head>
                <title>Search Results: {q} - BBHC Theatre</title>
            </Head>

            <div className="pt-24 px-4 sm:px-6 lg:px-8 min-h-screen">
                <h1 className="text-2xl font-medium text-gray-400 mb-6">
                    Results for "<span className="text-white">{q}</span>"
                </h1>

                {loading ? (
                    <div className="flex justify-center pt-20">
                        <div className="h-10 w-10 animate-spin rounded-full border-4 border-t-[#E50914] border-r-transparent border-b-[#E50914] border-l-transparent"></div>
                    </div>
                ) : results.length > 0 ? (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                        {results.map((post, idx) => (
                            <div key={`${post.link}-${idx}`} className="aspect-[2/3]">
                                <MovieCard post={post} />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center text-gray-500 pt-20">
                        <p className="text-xl">Your search for "{q}" did not have any matches.</p>
                        <div className="mt-4 text-sm">
                            <p>Suggestions:</p>
                            <ul className="list-disc list-inside mt-2">
                                <li>Try different keywords</li>
                                <li>Looking for a movie or TV show?</li>
                                <li>Try using a movie, TV show title, or a director</li>
                            </ul>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
