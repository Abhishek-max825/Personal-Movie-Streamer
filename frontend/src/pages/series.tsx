import { useState, useEffect } from 'react';
import Head from 'next/head';
import { searchContent } from '@/services/apiClient';
import type { Post } from '@/types/api';
import { Hero } from '@/components/layout/Hero';
import { Row } from '@/components/layout/Row';

export default function Series() {
    const [heroSeries, setHeroSeries] = useState<Post | null>(null);
    const [popularSeries, setPopularSeries] = useState<Post[]>([]);
    const [newEpisodes, setNewEpisodes] = useState<Post[]>([]);
    const [animeSeries, setAnimeSeries] = useState<Post[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [
                    wednesdayData,
                    theBoysData,
                    strangerThingsData,
                    breakingBadData,
                    gotData,
                    seasonData,
                    animeData
                ] = await Promise.all([
                    searchContent('Wednesday'),
                    searchContent('The Boys'),
                    searchContent('Stranger Things'),
                    searchContent('Breaking Bad'),
                    searchContent('Game of Thrones'),
                    searchContent('Season'),
                    searchContent('Anime Series')
                ]);

                // Combine Popular Series
                const allPopular = [
                    ...(wednesdayData || []),
                    ...(theBoysData || []),
                    ...(strangerThingsData || []),
                    ...(breakingBadData || []),
                    ...(gotData || [])
                ];
                // Deduplicate
                const uniquePopular = Array.from(new Map(allPopular.map(item => [item.link, item])).values());

                if (uniquePopular.length > 0) {
                    setHeroSeries(uniquePopular[0]);
                    setPopularSeries(uniquePopular.slice(1));
                }

                if (seasonData) setNewEpisodes(seasonData);
                if (animeData) setAnimeSeries(animeData);

            } catch (err) {
                console.error("Failed to fetch series", err);
            }
        };

        fetchData();
    }, []);

    if (!heroSeries) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#141414]">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-t-[#E50914] border-r-transparent border-b-[#E50914] border-l-transparent"></div>
            </div>
        );
    }

    return (
        <>
            <Head>
                <title>Series - BBHC Theatre</title>
            </Head>

            <div className="bg-[#141414] min-h-screen pb-20">
                <Hero post={heroSeries} />

                <div className="relative z-10 -mt-24 space-y-8 pl-4 lg:pl-10">
                    <Row title="Popular Series" movies={popularSeries} />
                    <Row title="New Episodes" movies={newEpisodes} />
                    <Row title="Anime Series" movies={animeSeries} />
                </div>
            </div>
        </>
    );
}
