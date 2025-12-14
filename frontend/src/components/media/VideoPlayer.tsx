import { useEffect, useRef } from 'react';
import Hls from 'hls.js';
import 'plyr-react/plyr.css';
import Plyr, { APITypes } from 'plyr-react';

interface Props {
    src: string;
    poster?: string;
    autoPlay?: boolean;
    duration?: number; // Duration in seconds
}

// Language code mapping
const langMap: Record<string, string> = {
    'hin': 'Hindi', 'eng': 'English', 'kan': 'Kannada', 'tel': 'Telugu',
    'tam': 'Tamil', 'mal': 'Malayalam', 'spa': 'Spanish', 'fre': 'French',
    'ger': 'German', 'ita': 'Italian', 'jpn': 'Japanese', 'kor': 'Korean',
    'chi': 'Chinese', 'rus': 'Russian', 'und': 'Unknown'
};

// Inject audio selector into Plyr settings menu
function injectAudioSelector(hls: Hls, tracks: any[]) {
    // Wait for Plyr menu to be ready
    const checkInterval = setInterval(() => {
        const menu = document.querySelector('.plyr__menu');
        if (!menu || document.getElementById('plyr-audio-menu')) return;

        // Find the Settings home pane (contains Speed button)
        const allButtons = Array.from(menu.querySelectorAll('button'));
        console.log("Plyr menu buttons found:", allButtons.length);

        const speedBtn = allButtons.find(btn => {
            const span = btn.querySelector('span');
            // Log button text for debugging
            if (span) console.log("Button found:", span.textContent);
            return span && span.textContent?.trim().toLowerCase() === 'speed';
        });

        if (speedBtn) console.log("Speed button found!");
        else console.log("Speed button NOT found.");

        const homeContent = speedBtn?.parentElement || menu.querySelector('.plyr__menu__container div');

        if (!homeContent) {
            console.log("Home content container not found in Plyr menu.");
            return;
        }

        console.log("Injecting Audio menu into Plyr settings...");
        clearInterval(checkInterval); // Stop checking once injected

        // 1. Create Main Menu Button
        const audioBtn = document.createElement('button');
        audioBtn.type = 'button';
        audioBtn.id = 'plyr-audio-control'; // Add ID for cleanup
        audioBtn.className = 'plyr__control plyr__control--forward';
        audioBtn.role = 'menuitem';
        audioBtn.setAttribute('aria-haspopup', 'true');
        audioBtn.innerHTML = `
            <span>Audio</span>
            <span class="plyr__menu__value">Default</span>
        `;

        // Insert after Speed button or append to end
        if (speedBtn && speedBtn.nextSibling) {
            console.log("Inserting Audio button after Speed button.");
            homeContent.insertBefore(audioBtn, speedBtn.nextSibling);
        } else {
            console.log("Appending Audio button to home content.");
            homeContent.appendChild(audioBtn);
        }

        // 2. Create Sub-menu Container
        const audioPane = document.createElement('div');
        audioPane.id = 'plyr-audio-menu';
        audioPane.className = 'plyr__menu__container';
        audioPane.hidden = true;
        audioPane.innerHTML = `
            <div class="plyr__control--back">
                <button type="button" class="plyr__control plyr__control--back">
                    <span>Settings</span>
                    <span class="plyr__sr-only">Go back to previous menu</span>
                </button>
                <span class="plyr__menu__label">Audio</span>
            </div>
            <div class="plyr__menu__content"></div>
        `;

        const contentDiv = audioPane.querySelector('.plyr__menu__content');
        if (!contentDiv) return;

        // 3. Populate Audio Tracks
        tracks.forEach((track, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'plyr__control';
            button.role = 'menuitemradio';

            const langName = langMap[track.lang] || track.lang;
            // Prefer language name if available, otherwise use track name or index
            let label = langName;
            if (!label) {
                label = track.name && !track.name.startsWith('audio_') ? track.name : `Audio ${index + 1}`;
            }

            button.innerHTML = `<span>${label}</span>`;

            button.addEventListener('click', () => {
                hls.audioTrack = index;
                updateAudioUI(index, tracks, contentDiv as HTMLElement, audioBtn);
                showHome();
            });

            contentDiv.appendChild(button);
        });

        menu.appendChild(audioPane);

        // 4. Navigation Logic
        const homePane = homeContent.closest('.plyr__menu__container');

        const showAudio = () => {
            if (homePane) (homePane as HTMLElement).hidden = true;
            audioPane.hidden = false;
        };

        const showHome = () => {
            audioPane.hidden = true;
            if (homePane) (homePane as HTMLElement).hidden = false;
        };

        audioBtn.addEventListener('click', showAudio);
        audioPane.querySelector('.plyr__control--back')?.addEventListener('click', showHome);

        // 5. Initial state
        updateAudioUI(hls.audioTrack, tracks, contentDiv as HTMLElement, audioBtn);

        // 6. Listen for external track changes
        hls.on(Hls.Events.AUDIO_TRACK_SWITCHED, (_event, data) => {
            updateAudioUI(data.id, tracks, contentDiv as HTMLElement, audioBtn);
        });
    }, 1000); // Check every second

    // Clear interval after 30 seconds to avoid infinite checking
    setTimeout(() => clearInterval(checkInterval), 30000);
}

// Update UI when audio track changes
function updateAudioUI(trackId: number, tracks: any[], contentDiv: HTMLElement, audioBtn: HTMLElement) {
    const buttons = contentDiv.querySelectorAll('button');
    buttons.forEach((btn, idx) => {
        if (idx === trackId) {
            btn.setAttribute('aria-checked', 'true');
            btn.classList.add('plyr__control--pressed');
        } else {
            btn.setAttribute('aria-checked', 'false');
            btn.classList.remove('plyr__control--pressed');
        }
    });

    const track = tracks[trackId];
    const langName = langMap[track.lang] || track.lang;
    let trackName = langName;
    if (!trackName) {
        trackName = track.name && !track.name.startsWith('audio_') ? track.name : `Audio ${trackId + 1}`;
    }

    const valueSpan = audioBtn.querySelector('.plyr__menu__value');
    if (valueSpan) valueSpan.textContent = trackName;
}

export const VideoPlayer = ({ src, poster, autoPlay = false, duration }: Props) => {
    const ref = useRef<APITypes>(null);
    const hlsRef = useRef<Hls | null>(null);

    useEffect(() => {
        const loadVideo = async () => {
            const video = document.querySelector('.plyr video') as HTMLVideoElement;
            if (!video) {
                console.log("Video element not found yet, retrying...");
                return;
            }

            console.log("Video element found, initializing HLS...");

            if (Hls.isSupported()) {
                const hls = new Hls();
                hlsRef.current = hls;

                console.log("Loading source:", src);
                hls.loadSource(src);
                hls.attachMedia(video);

                // Store HLS instance globally for audio track switching
                (window as any).hls = hls;

                hls.on(Hls.Events.MANIFEST_PARSED, (event, data) => {
                    console.log("HLS Manifest Parsed", data);
                    if (autoPlay) video.play().catch(() => { });

                    // Force duration again after manifest loaded (as HLS might override it)
                    if (duration && ref.current && ref.current.plyr) {
                        console.log("Forcing duration after manifest parsed:", duration);
                        (ref.current.plyr as any).config.duration = duration;
                    }

                    const tracks = data.audioTracks || hls.audioTracks;
                    console.log("Audio tracks found:", tracks);

                    // Add audio selector to Plyr settings if audio tracks exist
                    if (tracks && tracks.length >= 1) {
                        console.log("Calling injectAudioSelector with", tracks.length, "tracks");
                        injectAudioSelector(hls, tracks);
                    } else {
                        console.log("No audio tracks found or tracks.length < 1");
                    }
                });

                hls.on(Hls.Events.ERROR, (event, data) => {
                    console.error("HLS Error:", data);
                });

                return () => {
                    console.log("Cleaning up HLS instance");
                    hls.destroy();
                    // Cleanup injected audio controls
                    const audioMenu = document.getElementById('plyr-audio-menu');
                    if (audioMenu) audioMenu.remove();
                    const audioBtn = document.getElementById('plyr-audio-control');
                    if (audioBtn) audioBtn.remove();
                };
            } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = src;
                if (autoPlay) video.play().catch(() => { });
            }

            // Force duration after initialization
            if (duration && ref.current && ref.current.plyr) {
                console.log("Forcing duration in loadVideo:", duration);
                (ref.current.plyr as any).config.duration = duration;
            }
        };

        // Give Plyr time to initialize first
        const timer = setTimeout(loadVideo, 1000);
        return () => clearTimeout(timer);
    }, [src, autoPlay]);

    // Force Plyr to use provided duration and override UI
    useEffect(() => {
        if (!duration) return;

        console.log("Setting forced duration:", duration);
        if (ref.current && ref.current.plyr && (ref.current.plyr as any).config) {
            (ref.current.plyr as any).config.duration = duration;
        }

        // Nuclear option: Directly manipulate DOM to ensure duration is shown correctly
        // This defeats any HLS/stream override that tries to set it to 11s or whatever
        const formatTime = (seconds: number) => {
            const h = Math.floor(seconds / 3600);
            const m = Math.floor((seconds % 3600) / 60);
            const s = Math.floor(seconds % 60);
            if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
            return `${m}:${s.toString().padStart(2, '0')}`;
        };

        const updateDurationUI = () => {
            const durationEl = document.querySelector('.plyr__time--duration');
            if (durationEl) {
                // Only override if it's wildly wrong (like < 1 minute but we expect > 10 mins)
                // Or just always override if we have a trusted duration
                // Using textContent override
                const formatted = formatTime(duration);
                if (durationEl.textContent !== formatted) {
                    // We intentionally don't overwrite if it matches, to avoid flickering if Plyr is somehow right
                    // But here we trust our duration more.
                    // Check if Plyr shows something like "00:11" vs "01:45:00"
                    durationEl.textContent = formatted;
                }
            }
        };

        const interval = setInterval(updateDurationUI, 500); // Check every 500ms
        return () => clearInterval(interval);
    }, [duration]);

    return (
        <div className="w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl">
            <Plyr
                ref={ref}
                source={{
                    type: 'video',
                    sources: [],
                    poster: poster,
                }}
                options={{
                    controls: [
                        'play-large', 'play', 'progress', 'current-time', 'duration', 'mute', 'volume', 'captions', 'settings', 'pip', 'airplay', 'fullscreen'
                    ],
                    autoplay: false,
                    invertTime: false,
                    displayDuration: true,
                    duration: duration, // Use external duration if available
                }}
            />
        </div>
    );
};
