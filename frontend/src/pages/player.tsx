import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Head from 'next/head';
import { startStream } from '@/services/apiClient';
import { ArrowLeft, Loader2 } from 'lucide-react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';


const VideoPlayer = dynamic(() => import('@/components/media/VideoPlayer').then(mod => mod.VideoPlayer), {
    ssr: false,
    loading: () => <div className="w-full aspect-video bg-slate-900 animate-pulse rounded-xl" />,
});

export default function WatchPage() {
    const router = useRouter();
    const { link, type, duration, nextLink, nextTitle } = router.query;

    const [showNextOverlay, setShowNextOverlay] = useState(false);
    const [countdown, setCountdown] = useState(5);
    const [mounted, setMounted] = useState(false);

    // Parse duration string (e.g., "2h 45min" or "1h 30m") to seconds
    const parseDuration = (str: string | undefined): number | undefined => {
        if (!str) return undefined;
        try {
            const hoursMatch = str.match(/(\d+)\s*h/i);
            const minsMatch = str.match(/(\d+)\s*m/i);

            let totalSeconds = 0;
            if (hoursMatch) totalSeconds += parseInt(hoursMatch[1]) * 3600;
            if (minsMatch) totalSeconds += parseInt(minsMatch[1]) * 60;

            return totalSeconds > 0 ? totalSeconds : undefined;
        } catch (e) {
            return undefined;
        }
    };

    const durationSec = parseDuration(duration as string);

    const [streamUrl, setStreamUrl] = useState('');
    const [exactDuration, setExactDuration] = useState<number | undefined>(undefined);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [status, setStatus] = useState('Initializing stream...');

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (showNextOverlay) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
        }
        return () => {
            document.body.style.overflow = 'auto';
        };
    }, [showNextOverlay]);

    useEffect(() => {
        if (!link || !mounted) return;

        const initStream = async () => {
            setLoading(true);
            setError('');
            setStreamUrl('');
            setExactDuration(undefined);
            setShowNextOverlay(false);

            try {
                setStatus('Extracting video source...');
                // Decode the link
                const decodedLink = decodeURIComponent(link as string);

                setStatus('Starting proxy server...');
                const data = await startStream(decodedLink, type as string);

                if (data.proxyUrl) {
                    setStreamUrl(data.proxyUrl);
                    if (data.duration) {
                        setExactDuration(data.duration);
                    }
                } else {
                    throw new Error('No stream URL returned');
                }
            } catch (err: any) {
                console.error(err);
                setError(err.response?.data?.error || err.message || 'Failed to start stream');
            } finally {
                setLoading(false);
            }
        };

        if (mounted) {
            initStream();
        }
    }, [link, type, mounted]);

    if (!mounted) {
        return <div className="min-h-screen bg-black" />;
    }

    return (
        <>
            <Head>
                <title>Watching... - BBHC Theatre</title>
            </Head>

            <div className="min-h-screen bg-black flex flex-col text-white">
                <div className="pt-4 px-4 pb-4">
                    <button onClick={() => router.back()} className="inline-flex items-center gap-2 text-gray-400 hover:text-[#E50914] transition-colors mb-4">
                        <ArrowLeft className="h-5 w-5" /> Back
                    </button>
                </div>

                <div className="flex-1 flex items-center justify-center p-4 relative overflow-hidden">
                    {loading ? (
                        <div className="text-center space-y-4">
                            <Loader2 className="h-12 w-12 animate-spin text-[#E50914] mx-auto" />
                            <p className="text-gray-300 text-lg animate-pulse">{status}</p>
                            <p className="text-gray-500 text-sm">This might take a few seconds...</p>
                        </div>
                    ) : error ? (
                        <div className="text-center max-w-md">
                            <div className="text-[#E50914] text-xl mb-4">⚠️ Stream Error</div>
                            <p className="text-gray-300 mb-6">{error}</p>
                            <button
                                onClick={() => router.reload()}
                                className="px-6 py-2 bg-[#E50914] rounded-full text-white hover:bg-[#b20710] transition-colors font-medium"
                            >
                                Retry
                            </button>
                        </div>
                    ) : (
                        <div className="w-full max-w-6xl relative group">
                            <VideoPlayer
                                src={streamUrl}
                                autoPlay
                                duration={exactDuration || durationSec}
                                onEnded={() => {
                                    if (nextLink) {
                                        setShowNextOverlay(true);
                                        setCountdown(5);
                                    }
                                }}
                            />

                            {nextLink && !showNextOverlay && (
                                <button
                                    onClick={() => {
                                        const { nextLink: _, nextTitle: __, ...restQuery } = router.query;
                                        router.push({
                                            pathname: '/player',
                                            query: { ...restQuery, link: nextLink }
                                        });
                                    }}
                                    className="absolute top-4 right-4 z-40 bg-black/60 hover:bg-[#E50914] text-white px-4 py-2 rounded-full backdrop-blur-md border border-white/20 transition-all opacity-0 group-hover:opacity-100 flex items-center gap-2 font-bold text-sm"
                                >
                                    Next Episode <ArrowLeft className="h-4 w-4 rotate-180" />
                                </button>
                            )}

                            <AnimatePresence>
                                {showNextOverlay && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md rounded-xl border border-white/10"
                                    >
                                        <CountdownTimer
                                            initialCount={5}
                                            onTick={setCountdown}
                                            onComplete={() => {
                                                const { nextLink: _, nextTitle: __, ...restQuery } = router.query;
                                                router.push({
                                                    pathname: '/player',
                                                    query: { ...restQuery, link: nextLink }
                                                });
                                                setShowNextOverlay(false);
                                            }}
                                        />
                                        <div className="max-w-md w-full text-center space-y-8 p-8">
                                            <div className="space-y-2">
                                                <p className="text-zinc-500 font-black uppercase tracking-[0.3em] text-xs">Up Next</p>
                                                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tighter line-clamp-2">
                                                    {nextTitle ? decodeURIComponent(nextTitle as string) : 'Next Episode'}
                                                </h3>
                                            </div>

                                            <div className="relative h-24 w-24 mx-auto flex items-center justify-center">
                                                <svg className="h-full w-full rotate-[-90deg]">
                                                    <circle
                                                        cx="48" cy="48" r="44"
                                                        stroke="currentColor"
                                                        strokeWidth="4"
                                                        fill="transparent"
                                                        className="text-white/10"
                                                    />
                                                    <motion.circle
                                                        cx="48" cy="48" r="44"
                                                        stroke="currentColor"
                                                        strokeWidth="4"
                                                        fill="transparent"
                                                        strokeDasharray="276"
                                                        initial={{ strokeDashoffset: 276 }}
                                                        animate={{ strokeDashoffset: 0 }}
                                                        transition={{ duration: 5, ease: "linear" }}
                                                        className="text-red-600"
                                                    />
                                                </svg>
                                                <span className="absolute text-3xl font-black text-white">{countdown}</span>
                                            </div>

                                            <div className="flex flex-col sm:flex-row gap-4">
                                                <button
                                                    onClick={() => {
                                                        const { nextLink: _, nextTitle: __, ...restQuery } = router.query;
                                                        router.push({
                                                            pathname: '/player',
                                                            query: { ...restQuery, link: nextLink }
                                                        });
                                                        setShowNextOverlay(false);
                                                    }}
                                                    className="flex-1 bg-white text-black font-black py-4 rounded-lg hover:bg-zinc-200 transition active:scale-95"
                                                >
                                                    Play Now
                                                </button>
                                                <button
                                                    onClick={() => setShowNextOverlay(false)}
                                                    className="flex-1 bg-zinc-800 text-white font-black py-4 rounded-lg hover:bg-zinc-700 transition active:scale-95"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

function CountdownTimer({ initialCount, onComplete, onTick }: { initialCount: number, onComplete: () => void, onTick: (val: number) => void }) {
    useEffect(() => {
        let count = initialCount;
        const timer = setInterval(() => {
            count -= 1;
            onTick(count);
            if (count <= 0) {
                clearInterval(timer);
                onComplete();
            }
        }, 1000);
        return () => clearInterval(timer);
    }, [initialCount, onComplete, onTick]);

    return null;
}
