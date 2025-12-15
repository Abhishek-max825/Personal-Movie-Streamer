import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Head from 'next/head';
import { startStream } from '@/services/apiClient';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import dynamic from 'next/dynamic';

const VideoPlayer = dynamic(() => import('@/components/media/VideoPlayer').then(mod => mod.VideoPlayer), {
    ssr: false,
    loading: () => <div className="w-full aspect-video bg-slate-900 animate-pulse rounded-xl" />,
});

export default function WatchPage() {
    const router = useRouter();
    const { link, type, duration } = router.query;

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
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [status, setStatus] = useState('Initializing stream...');

    useEffect(() => {
        if (!link) return;

        const initStream = async () => {
            try {
                setStatus('Extracting video source...');
                // Decode the link
                const decodedLink = decodeURIComponent(link as string);

                setStatus('Starting proxy server...');
                const data = await startStream(decodedLink, type as string);

                if (data.proxyUrl) {
                    setStreamUrl(data.proxyUrl);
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

        initStream();
    }, [link, type]);

    return (
        <>
            <Head>
                <title>Watching... - StreamHub</title>
            </Head>

            <div className="min-h-screen bg-black flex flex-col">
                <div className="p-4">
                    <div className="p-4">
                        <button onClick={() => router.back()} className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
                            <ArrowLeft className="h-5 w-5" /> Back
                        </button>
                    </div>
                </div>

                <div className="flex-1 flex items-center justify-center p-4">
                    {loading ? (
                        <div className="text-center space-y-4">
                            <Loader2 className="h-12 w-12 animate-spin text-blue-500 mx-auto" />
                            <p className="text-slate-300 text-lg animate-pulse">{status}</p>
                            <p className="text-slate-500 text-sm">This might take a few seconds...</p>
                        </div>
                    ) : error ? (
                        <div className="text-center max-w-md">
                            <div className="text-red-500 text-xl mb-4">⚠️ Stream Error</div>
                            <p className="text-slate-300 mb-6">{error}</p>
                            <button
                                onClick={() => router.reload()}
                                className="px-6 py-2 bg-blue-600 rounded-full text-white hover:bg-blue-500"
                            >
                                Retry
                            </button>
                        </div>
                    ) : (
                        <div className="w-full max-w-6xl">
                            <VideoPlayer src={streamUrl} autoPlay duration={durationSec} />
                            <div className="mt-4 text-center text-slate-500 text-xs">
                                Stream URL: {streamUrl}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
