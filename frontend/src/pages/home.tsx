import { useState, useEffect } from 'react';
import Head from 'next/head';
import { searchContent, getMeta } from '@/services/apiClient';
import type { Post } from '@/types/api';
import { Hero } from '@/components/layout/Hero';
import { Row } from '@/components/layout/Row';

export default function Home() {
  const [heroMovie, setHeroMovie] = useState<Post | null>(null);
  const [heroDescription, setHeroDescription] = useState<string>("");
  const [trending, setTrending] = useState<Post[]>([]);
  const [actionMovies, setActionMovies] = useState<Post[]>([]);
  const [scifiMovies, setScifiMovies] = useState<Post[]>([]);
  const [animeMovies, setAnimeMovies] = useState<Post[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Parallel fetching for different categories
        const [trendData, actionData, avatarData, avengersData, harryPotterData, starWarsData, marvelData, duneData, animeData] = await Promise.all([
          searchContent('2024'),     // Simulate trending/new
          searchContent('Action'),
          searchContent('Avatar'),
          searchContent('Avengers'),
          searchContent('Harry Potter'),
          searchContent('Star Wars'),
          searchContent('Marvel'),
          searchContent('Dune'),
          searchContent('Anime')
        ]);

        if (trendData && trendData.length > 0) {
          const hero = trendData[0];
          setHeroMovie(hero); // First item as Hero
          setTrending(trendData.slice(1)); // Rest in trending row

          // Fetch details for the hero movie
          getMeta(hero.link).then(info => {
            if (info.synopsis) setHeroDescription(info.synopsis);
          }).catch(e => console.error("Hero meta fetch failed", e));
        }

        if (actionData) setActionMovies(actionData);

        // Combine and deduplicate Sci-Fi & Fantasy
        const allScifi = [
          ...(avatarData || []),
          ...(avengersData || []),
          ...(harryPotterData || []),
          ...(starWarsData || []),
          ...(marvelData || []),
          ...(duneData || [])
        ];

        // Deduplicate based on link
        const uniqueScifi = Array.from(new Map(allScifi.map(item => [item.link, item])).values());

        // Shuffle results
        const shuffledScifi = uniqueScifi.sort(() => 0.5 - Math.random());

        setScifiMovies(shuffledScifi);

        if (animeData) setAnimeMovies(animeData);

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
        <title>BBHC Theatre - Watch Movies & Series</title>
      </Head>

      <div className="bg-[#141414] min-h-screen pb-20">
        <Hero post={heroMovie} description={heroDescription} />

        <div className="relative z-10 -mt-24 space-y-8 pl-4 lg:pl-10">
          <Row title="Trending Now" movies={trending} />
          <Row title="Action Thrillers" movies={actionMovies} />
          <Row title="Sci-Fi & Fantasy" movies={scifiMovies} />
          <Row title="Anime" movies={animeMovies} />
        </div>
      </div>
    </>
  );
}
