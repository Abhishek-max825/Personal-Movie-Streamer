import { useEffect, useRef } from 'react';
import Hls from 'hls.js';
import 'plyr-react/plyr.css';
import Plyr, { APITypes } from 'plyr-react';

interface Props {
    src: string;
    poster?: string;
    autoPlay?: boolean;
}

export const VideoPlayer = ({ src, poster, autoPlay = false }: Props) => {
    const ref = useRef<APITypes>(null);

    useEffect(() => {
        const loadVideo = async () => {
            // Plyr-react renders a wrapper div, we need to find the video element inside or use the ref API
            // However, for HLS.js manual attachment, we need the raw video element.
            // A reliable way is to query selector by ID if we can set it, or traverse ref.

            // Let's try to find the video element within the Plyr container
            // The plyr-react component doesn't easily expose the video element via ref directly in all versions.
            // But we can use standard DOM query if we wrap it.

            // Actually, let's use a simpler approach: Render a video tag and wrap it with Plyr manually if needed,
            // OR trust Plyr's built-in HLS support if configured? 
            // Plyr has HLS support but often needs hls.js passed to it.

            // For this implementation, we will use a standard video tag + Hls.js + Plyr (via plyr-react or manual).
            // Let's stick to the previous plan but ensure we get the element.

            const video = document.querySelector('.plyr video') as HTMLVideoElement;
            if (!video) return;

            if (Hls.isSupported()) {
                const hls = new Hls();
                hls.loadSource(src);
                hls.attachMedia(video);

                hls.on(Hls.Events.MANIFEST_PARSED, () => {
                    if (autoPlay) video.play().catch(() => { });
                });

                return () => {
                    hls.destroy();
                };
            } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = src;
                if (autoPlay) video.play().catch(() => { });
            }
        };

        // Small delay to ensure DOM is ready
        const timer = setTimeout(loadVideo, 500);
        return () => clearTimeout(timer);
    }, [src, autoPlay]);

    return (
        <div className="w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl">
            <Plyr
                ref={ref}
                source={{
                    type: 'video',
                    sources: [
                        {
                            src: src,
                            type: 'application/x-mpegURL',
                        },
                    ],
                    poster: poster,
                }}
                options={{
                    controls: [
                        'play-large', 'play', 'progress', 'current-time', 'mute', 'volume', 'captions', 'settings', 'pip', 'airplay', 'fullscreen'
                    ],
                    autoplay: autoPlay,
                }}
            />
        </div>
    );
};
