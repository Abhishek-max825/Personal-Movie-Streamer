import { useState, useEffect } from 'react';
import Head from 'next/head';
import { searchContent } from '@/services/apiClient';
import type { Post } from '@/types/api';
import { Hero } from '@/components/layout/Hero';
import { Row } from '@/components/layout/Row';

export default function Movies() {
    const [heroMovie, setHeroMovie] = useState<Post | null>(null);
    const [trending, setTrending] = useState<Post[]>([]);
    const [actionMovies, setActionMovies] = useState<Post[]>([]);
    const [horrorMovies, setHorrorMovies] = useState<Post[]>([]);
    const [comedyMovies, setComedyMovies] = useState<Post[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [trendData, actionData, horrorData, comedyData] = await Promise.all([
                    searchContent('2024'),
                    searchContent('Action'),
                    searchContent('Horror'),
                    searchContent('Comedy')
                ]);

                if (trendData && trendData.length > 0) {
                    setHeroMovie(trendData[0]);
                    setTrending(trendData.slice(1));
                }

                if (actionData) setActionMovies(actionData);
                if (horrorData) setHorrorMovies(horrorData);
                if (comedyData) setComedyMovies(comedyData);

            } catch (err) {
                console.error("Failed to fetch movies", err);
            }
        };

        fetchData();
    }, []);

    if (!heroMovie) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#141414]">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-t-[#E50914] border-r-transparent border-b-[#E50914] border-l-transparent"></div>
            </div>
        );
    }

    return (
        <>
            <Head>
                <title>Movies - BBHC Theatre</title>
            </Head>

            <div className="bg-[#141414] min-h-screen pb-20">
                <Hero post={heroMovie} />

                <div className="relative z-10 -mt-24 space-y-8 pl-4 lg:pl-10">
                    <Row title="Trending Movies" movies={trending} />
                    <Row title="Action & Adventure" movies={actionMovies} />
                    <Row title="Horror" movies={horrorMovies} />
                    <Row title="Comedy" movies={comedyMovies} />
                </div>
            </div>
        </>
    );
}
