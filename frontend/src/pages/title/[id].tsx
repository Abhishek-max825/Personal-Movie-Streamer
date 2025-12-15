import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Head from 'next/head';
import { getMeta } from '@/services/apiClient';
import type { Info } from '@/types/api';
import { Play, Star, Calendar } from 'lucide-react';

export default function TitleDetails() {
    const router = useRouter();
    const { id } = router.query; // id is the encoded link

    const [meta, setMeta] = useState<Info | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!id) return;

        const fetchMeta = async () => {
            try {
                const link = decodeURIComponent(id as string);
                const data = await getMeta(link);
                setMeta(data);
            } catch (err) {
                setError('Failed to load details.');
            } finally {
                setLoading(false);
            }
        };

        fetchMeta();
    }, [id]);

    const handlePlay = async (link: string, type: string) => {
        router.push({
            pathname: '/player',
            query: {
                link: encodeURIComponent(link),
                type,
                duration: meta?.duration
            },
        });
    };

    if (loading) return <div className="flex h-[50vh] items-center justify-center text-blue-500">Loading details...</div>;
    if (error) return <div className="text-center text-red-400 mt-10">{error}</div>;
    if (!meta) return null;

    return (
        <>
            <Head>
                <title>{meta.title} - StreamHub</title>
            </Head>

            <div className="relative -mt-8 mb-8 h-[40vh] w-full overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent z-10" />
                <img src={meta.image} alt="Backdrop" className="h-full w-full object-cover opacity-30 blur-sm" />
            </div>

            <div className="relative z-20 -mt-32 flex flex-col gap-8 md:flex-row">
                <div className="shrink-0 mx-auto md:mx-0">
                    <img
                        src={meta.image}
                        alt={meta.title}
                        className="h-96 w-64 rounded-xl object-cover shadow-2xl ring-1 ring-white/10"
                    />
                </div>

                <div className="flex-1 space-y-6">
                    <div>
                        <h1 className="text-4xl font-bold text-white">{meta.title}</h1>
                        <div className="mt-2 flex items-center gap-4 text-sm text-slate-400">
                            {meta.imdbId && (
                                <span className="flex items-center gap-1 text-yellow-400">
                                    <Star className="h-4 w-4 fill-current text-[#E50914]" /> IMDb
                                </span>
                            )}
                            <span className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" /> {new Date().getFullYear()}
                            </span>
                            <span className="uppercase px-2 py-0.5 rounded bg-slate-800 text-xs font-bold tracking-wider">
                                {meta.type}
                            </span>
                        </div>
                    </div>

                    <p className="text-lg leading-relaxed text-slate-300 max-w-3xl">
                        {meta.synopsis || 'No synopsis available.'}
                    </p>

                    <div className="space-y-4">
                        {meta.type === 'series' && meta.seasons && meta.seasons.length > 0 ? (
                            <SeriesView seasons={meta.seasons} onPlay={(link) => handlePlay(link, 'series')} />
                        ) : (
                            <>
                                <h3 className="text-xl font-semibold text-white">Available Streams</h3>
                                <div className="grid gap-4">
                                    {meta.linkList.map((group, idx) => (
                                        <div key={idx} className="rounded-lg border border-slate-800 bg-slate-900/50 p-4">
                                            <div className="mb-3 flex items-center justify-between">
                                                <h4 className="font-medium text-slate-200">{group.title}</h4>
                                                {group.quality && (
                                                    <span className="rounded bg-[#E50914]/10 px-2 py-1 text-xs font-bold text-[#E50914]">
                                                        {group.quality}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex flex-wrap gap-2">
                                                {group.directLinks.map((link, lIdx) => (
                                                    <button
                                                        key={lIdx}
                                                        onClick={() => handlePlay(link.link, meta.type)}
                                                        className="flex items-center gap-2 rounded-lg bg-[#E50914] px-4 py-2 text-sm font-medium text-white hover:bg-[#b00710] transition-colors"
                                                    >
                                                        <Play className="h-4 w-4" />
                                                        {link.title || 'Watch'}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

function SeriesView({ seasons, onPlay }: { seasons: NonNullable<Info['seasons']>; onPlay: (link: string) => void }) {
    const [selectedSeason, setSelectedSeason] = useState(seasons[0]);

    return (
        <div className="space-y-6">
            <div>
                <h3 className="mb-3 text-lg font-semibold text-white">Seasons</h3>
                <div className="flex flex-wrap gap-2">
                    {seasons.map((season) => (
                        <button
                            key={season.title}
                            onClick={() => setSelectedSeason(season)}
                            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${selectedSeason.title === season.title
                                ? 'bg-[#E50914] text-white'
                                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                                }`}
                        >
                            {season.title}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <h3 className="mb-3 text-lg font-semibold text-white">
                    Episodes <span className="text-slate-500 text-sm font-normal">({selectedSeason.title})</span>
                </h3>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                    {selectedSeason.episodes
                        .filter(ep => !ep.title.includes('1720'))
                        .map((episode, idx) => (
                            <button
                                key={idx}
                                onClick={() => onPlay(episode.link)}
                                className="group flex flex-col items-start gap-2 rounded-lg border border-slate-800 bg-slate-900/50 p-3 text-left hover:border-[#E50914]/50 hover:bg-slate-800 transition-all"
                            >
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-slate-400 group-hover:bg-[#E50914] group-hover:text-white transition-colors">
                                    <Play className="h-3 w-3 ml-0.5" />
                                </div>
                                <span className="line-clamp-2 text-sm font-medium text-slate-200 group-hover:text-white">
                                    {episode.title}
                                </span>
                            </button>
                        ))}
                </div>
            </div>
        </div>
    );
}
