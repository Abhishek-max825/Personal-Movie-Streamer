import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Head from 'next/head';
import { getMeta } from '@/services/apiClient';
import type { Info } from '@/types/api';
import { Play, Star, Calendar, Clock, Film, ChevronLeft } from 'lucide-react';
import Link from 'next/link';

export default function TitleDetails() {
    const router = useRouter();
    const { id } = router.query;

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

    const handlePlay = async (link: string, type: string, nextEpisode?: { link: string; title: string }) => {
        const query: any = {
            link: encodeURIComponent(link),
            type,
            duration: meta?.duration
        };

        if (nextEpisode) {
            query.nextLink = encodeURIComponent(nextEpisode.link);
            query.nextTitle = encodeURIComponent(nextEpisode.title);
        }

        router.push({
            pathname: '/player',
            query,
        });
    };

    if (loading) return <div className="flex h-screen items-center justify-center text-red-500 font-black tracking-widest bg-[#141414] animate-pulse">LOADING...</div>;
    if (error) return <div className="flex h-screen items-center justify-center text-red-500 font-bold bg-[#141414]">{error}</div>;
    if (!meta) return null;

    return (
        <>
            <Head>
                <title>{meta.title} - BBHC Theatre</title>
            </Head>

            <div className="relative min-h-screen bg-[#141414] text-white">
                {/* Full Screen Ambient Backdrop */}
                <div className="fixed inset-0 h-screen w-full overflow-hidden pointer-events-none">
                    <img src={meta.image} alt="" className="h-full w-full object-cover opacity-20 blur-xl scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/95 to-black/80" />
                </div>

                <div className="relative z-10 container mx-auto px-4 pt-24 pb-20">
                    <button
                        onClick={() => router.back()}
                        className="mb-8 flex items-center gap-2 text-zinc-400 hover:text-white transition group"
                    >
                        <ChevronLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-sm font-bold uppercase tracking-widest">Back</span>
                    </button>

                    <div className="flex flex-col lg:flex-row gap-8 lg:gap-16 items-start">
                        {/* Poster Card */}
                        <div className="shrink-0 w-full max-w-sm mx-auto lg:mx-0">
                            <div className="relative group rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/10">
                                <img
                                    src={meta.image}
                                    alt={meta.title}
                                    className="h-[450px] sm:h-[550px] w-full object-cover transform transition duration-700 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                            </div>
                        </div>

                        <div className="flex-1 space-y-8 w-full">
                            <div className="space-y-6">
                                <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black text-white tracking-tighter leading-[1.1] break-words">
                                    {meta.title}
                                </h1>

                                <div className="flex flex-wrap items-center gap-3 text-sm font-bold">
                                    {meta.imdbId && (
                                        <div className="flex items-center gap-1.5 bg-[#f5c518] text-black px-3 py-1 rounded-md shadow-[0_0_15px_rgba(245,197,24,0.3)]">
                                            <Star className="h-4 w-4 fill-current" />
                                            <span>IMDb</span>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-1.5 bg-zinc-800/80 text-zinc-200 px-3 py-1 rounded-md border border-zinc-700 backdrop-blur-md">
                                        <Calendar className="h-4 w-4" />
                                        <span>2024</span>
                                    </div>
                                    {meta.duration && (
                                        <div className="flex items-center gap-1.5 bg-zinc-800/80 text-zinc-200 px-3 py-1 rounded-md border border-zinc-700 backdrop-blur-md">
                                            <Clock className="h-4 w-4" />
                                            <span>{meta.duration}</span>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-1.5 bg-red-600/10 text-red-500 px-3 py-1 rounded-md border border-red-600/30 uppercase tracking-widest">
                                        <Film className="h-4 w-4" />
                                        <span>{meta.type}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 max-w-4xl">
                                <h4 className="text-zinc-500 font-bold uppercase tracking-widest text-xs flex items-center gap-4">
                                    Overview
                                    <div className="h-[1px] flex-1 bg-zinc-800/50"></div>
                                </h4>
                                <p className="text-lg leading-relaxed text-zinc-300 drop-shadow-md">
                                    {meta.synopsis || 'Experience this incredible title with high-quality streaming on StreamHub.'}
                                </p>
                            </div>

                            <div className="space-y-8 pt-6 border-t border-zinc-800/50">
                                {meta.type === 'series' && meta.seasons && meta.seasons.length > 0 ? (
                                    <SeriesView seasons={meta.seasons} onPlay={(link, nextEp) => handlePlay(link, 'series', nextEp)} />
                                ) : (
                                    <div className="space-y-6">
                                        <h3 className="text-2xl font-black text-white flex items-center gap-3">
                                            <div className="h-8 w-1 bg-red-600 rounded-full"></div>
                                            Available Servers
                                        </h3>
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            {meta.linkList.map((group, idx) => (
                                                <div key={idx} className="group rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 hover:bg-zinc-900/60 transition-all hover:border-zinc-700 backdrop-blur-sm">
                                                    <div className="mb-4 flex items-center justify-between">
                                                        <h4 className="font-bold text-zinc-100 flex items-center gap-3">
                                                            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse ring-4 ring-green-500/20"></div>
                                                            {group.title}
                                                        </h4>
                                                        {group.quality && (
                                                            <span className="rounded bg-white/5 px-2 py-1 text-[10px] font-black uppercase text-zinc-400 border border-white/10 tracking-widest">
                                                                {group.quality}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="flex flex-wrap gap-2">
                                                        {group.directLinks.map((link, lIdx) => (
                                                            <button
                                                                key={lIdx}
                                                                onClick={() => handlePlay(link.link, meta.type)}
                                                                className="flex grow items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-black text-black hover:bg-zinc-200 hover:scale-[1.03] active:scale-95 transition-all shadow-xl"
                                                            >
                                                                <Play className="h-4 w-4 fill-current" />
                                                                {link.title || 'STREAM'}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

function SeriesView({ seasons, onPlay }: { seasons: NonNullable<Info['seasons']>; onPlay: (link: string, nextEp?: { link: string; title: string }) => void }) {
    const [selectedSeason, setSelectedSeason] = useState(seasons[0]);

    return (
        <div className="space-y-10">
            <div>
                <h4 className="text-zinc-500 font-bold uppercase tracking-widest text-xs flex items-center gap-4 mb-6">
                    Select Season
                    <div className="h-[1px] flex-1 bg-zinc-800/50"></div>
                </h4>
                <div className="flex flex-wrap gap-3">
                    {seasons.map((season) => (
                        <button
                            key={season.title}
                            onClick={() => setSelectedSeason(season)}
                            className={`rounded-2xl px-8 py-3 text-sm font-black transition-all shadow-xl ${selectedSeason.title === season.title
                                ? 'bg-red-600 text-white shadow-red-600/30 scale-105 z-10'
                                : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-800 hover:text-white border border-zinc-700/50'
                                }`}
                        >
                            {season.title}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-zinc-900/30 rounded-3xl p-6 sm:p-8 border border-zinc-800/50 backdrop-blur-sm shadow-2xl">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-2xl font-black text-white italic">Episodes</h3>
                    <span className="bg-zinc-800 px-4 py-1.5 rounded-full text-xs font-black text-zinc-400 tracking-widest border border-zinc-700 uppercase">
                        {selectedSeason.title}
                    </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {selectedSeason.episodes
                        .filter(ep => !ep.title.includes('1720'))
                        .map((episode, idx) => (
                            <button
                                key={idx}
                                onClick={() => {
                                    const nextEp = selectedSeason.episodes[idx + 1];
                                    onPlay(episode.link, nextEp ? { link: nextEp.link, title: nextEp.title } : undefined);
                                }}
                                className="group flex items-center gap-5 rounded-2xl border border-zinc-800/40 bg-zinc-900/40 p-4 text-left hover:border-red-600/50 hover:bg-zinc-900 transition-all duration-300 shadow-md hover:shadow-red-600/10"
                            >
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-zinc-800 text-zinc-400 group-hover:bg-red-600 group-hover:text-white transition-all duration-300 shadow-inner group-hover:rotate-6">
                                    <Play className="h-4 w-4 fill-current ml-1" />
                                </div>
                                <div className="min-w-0">
                                    <p className="line-clamp-2 text-sm font-black text-zinc-300 group-hover:text-white transition-colors leading-tight uppercase tracking-tight">
                                        {episode.title}
                                    </p>
                                </div>
                            </button>
                        ))}
                </div>
            </div>
        </div>
    );
}
