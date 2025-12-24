import { useEffect, useRef } from 'react';
import Hls from 'hls.js';
import 'plyr-react/plyr.css';
import Plyr, { APITypes } from 'plyr-react';

interface Props {
    src: string;
    poster?: string;
    autoPlay?: boolean;
    duration?: number; // Duration in seconds
    onEnded?: () => void;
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
    if (!tracks || tracks.length === 0) return;

    // cleanup previous instances just in case
    const existingBtn = document.getElementById('plyr-audio-control');
    if (existingBtn) existingBtn.remove();
    const existingPane = document.getElementById('plyr-audio-menu');
    if (existingPane) existingPane.remove();

    const checkInterval = setInterval(() => {
        const menu = document.querySelector('.plyr__menu');
        const container = menu?.querySelector('.plyr__menu__container');

        if (!menu || !container) return;

        // The first child div of the container is ALWAYS the "Home" pane in Plyr
        // (The one that lists Settings, Speed, Quality, etc.)
        const panes = container.querySelectorAll(':scope > div');
        if (panes.length === 0) return;

        const homePane = panes[0] as HTMLElement;

        // Double check it's the right pane by ensuring it's not hidden if the menu is open
        // OR just trusting structure. Let's trust structure but verifying it has buttons.
        if (homePane.tagName !== 'DIV') return;

        console.log("Found Home Pane. Injecting Audio Menu...");
        clearInterval(checkInterval);

        // --- 1. Create Main Menu Button ---
        const audioBtn = document.createElement('button');
        audioBtn.type = 'button';
        audioBtn.id = 'plyr-audio-control';
        audioBtn.className = 'plyr__control plyr__control--forward';
        audioBtn.role = 'menuitem';
        audioBtn.setAttribute('aria-haspopup', 'true');
        audioBtn.innerHTML = `
            <span>Audio</span>
            <span class="plyr__menu__value">Default</span>
        `;

        // Append to the list of options in the home pane
        homePane.appendChild(audioBtn);

        // --- 2. Create Sub-menu Pane ---
        const audioPane = document.createElement('div');
        audioPane.id = 'plyr-audio-menu';
        audioPane.className = 'plyr__menu__container';
        audioPane.hidden = true;

        audioPane.innerHTML = `
            <div class="plyr__control--back">
                <button type="button" class="plyr__control plyr__control--back">
                    <span class="plyr__sr-only">Go back to previous menu</span>
                    <span class="plyr__menu__label">Audio</span>
                </button>
            </div>
            <div class="plyr__menu__content"></div>
        `;

        container.appendChild(audioPane);

        const contentDiv = audioPane.querySelector('.plyr__menu__content');
        if (!contentDiv) return;

        // --- 3. Populate Audio Tracks ---
        tracks.forEach((track, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'plyr__control';
            button.role = 'menuitemradio';
            button.setAttribute('aria-checked', index === hls.audioTrack ? 'true' : 'false');

            const langName = langMap[track.lang] || track.lang;
            let label = langName;
            if (!label) {
                label = track.name && !track.name.startsWith('audio_') ? track.name : `Audio ${index + 1}`;
            }

            // Create badge for selected state
            button.innerHTML = `
                <span>${label}</span>
                <span class="plyr__menu__value"></span>
            `;

            button.addEventListener('click', () => {
                hls.audioTrack = index;
                updateAudioUI(index, tracks, contentDiv as HTMLElement, audioBtn);
                showHome();
            });

            contentDiv.appendChild(button);
        });

        // --- 4. Navigation Handlers ---
        // Manually handle hiding/showing panes
        const showAudio = () => {
            // Hide all panes
            Array.from(container.children).forEach(child => {
                if (child.tagName === 'DIV') (child as HTMLElement).hidden = true;
            });
            // Show Audio
            audioPane.hidden = false;
        };

        const showHome = () => {
            // Hide Audio
            audioPane.hidden = true;
            // Show Home (first div)
            homePane.hidden = false;
        };

        audioBtn.addEventListener('click', (e) => {
            // We only need to stop immediate propagation to prevent Plyr from hijacking, 
            // but we must be careful not to break the menu "open" state.
            // Actually, for forward buttons, standard Plyr behavior is to show next pane.
            // Since we aren't wired into Plyr's router, we do it manually.
            showAudio();
        });

        const backBtn = audioPane.querySelector('.plyr__control--back');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                showHome();
            });
        }

        // --- 5. Initial UI ---
        updateAudioUI(hls.audioTrack, tracks, contentDiv as HTMLElement, audioBtn);

        hls.on(Hls.Events.AUDIO_TRACK_SWITCHED, (_event, data) => {
            updateAudioUI(data.id, tracks, contentDiv as HTMLElement, audioBtn);
        });

    }, 200);

    setTimeout(() => clearInterval(checkInterval), 10000);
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

export const VideoPlayer = ({ src, poster, autoPlay = false, duration, onEnded }: Props) => {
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
                    autoplay: autoPlay,
                    invertTime: false,
                    displayDuration: true,
                    duration: duration,
                }}
                onEnded={onEnded}
            />

            {/* Direct Style Injection to Override Plyr Defaults */}
            <style jsx global>{`
                /* Force correct Netflix Red */
                :root {
                --plyr-color-main: #E50914 !important;
                --plyr-video-control-color: #e5e5e5;
                --plyr-range-track-height: 3px;
                --plyr-range-thumb-height: 14px;
                --plyr-range-thumb-width: 14px;
                --plyr-range-thumb-background: #fff;
                --plyr-range-thumb-shadow: 0 1px 4px rgba(0,0,0,0.5);
                --plyr-range-fill-background: #E50914 !important;
                --plyr-menu-background: rgba(20, 20, 20, 0.95);
                --plyr-menu-color: #fff;
                }

                /* Enforce THIN track */
                .plyr--full-ui input[type=range]::-webkit-slider-runnable-track {
                height: 3px !important;
                background: rgba(255, 255, 255, 0.25) !important;
                }
                .plyr--full-ui input[type=range]::-moz-range-track {
                height: 3px !important;
                background: rgba(255, 255, 255, 0.25) !important;
                }
                .plyr--full-ui input[type=range]::-ms-track {
                height: 3px !important;
                background: rgba(255, 255, 255, 0.25) !important;
                }
                
                /* Enforce WHITE SHADOW THUMB */
                .plyr--full-ui input[type=range]::-webkit-slider-thumb {
                height: 14px !important;
                width: 14px !important;
                background: #fff !important;
                box-shadow: 0 1px 4px rgba(0,0,0,0.5) !important;
                margin-top: -5.5px !important;
                transform: scale(1);
                transition: transform 0.2s ease;
                }
                .plyr--full-ui input[type=range]::-moz-range-thumb {
                height: 14px !important;
                width: 14px !important;
                background: #fff !important;
                box-shadow: 0 1px 4px rgba(0,0,0,0.5) !important;
                }

                /* Hover Effect */
                .plyr--full-ui input[type=range]:active::-webkit-slider-thumb,
                .plyr__progress__container:hover input[type=range]::-webkit-slider-thumb {
                transform: scale(1.3) !important;
                }

                /* Play Button Static & Glow */
                .plyr__control--overlaid {
                background: rgba(229, 9, 20, 0.9) !important;
                transform: translate(-50%, -50%) !important; 
                }
                .plyr__control--overlaid:hover {
                background: #ff0a16 !important;
                box-shadow: 0 0 60px rgba(255, 10, 22, 0.8) !important;
                transform: translate(-50%, -50%) !important;
                }
                
                /* Audio Menu Customization */
                .plyr__menu__container {
                    background: rgba(20,20,20,0.95) !important;
                    backdrop-filter: blur(20px) !important;
                    border-radius: 8px !important;
                    padding: 8px !important;
                }
                
                /* Standardize all menu items (Speed, Audio, Quality, etc.) */
                .plyr__menu__container .plyr__control {
                    display: flex !important;
                    align-items: center !important;
                    justify-content: space-between !important;
                    width: 100% !important;
                    padding: 8px 12px !important;
                    margin: 2px 0 !important;
                    border-radius: 4px !important;
                    font-weight: 500 !important;
                }

                /* Hover states for menu items */
                .plyr__menu__container .plyr__control:hover {
                    background: rgba(255, 255, 255, 0.1) !important;
                }

                /* Fix alignment of label vs value */
                .plyr__menu__container .plyr__control > span:first-child {
                    text-align: left;
                    flex: 1;
                }
                
                .plyr__menu__container .plyr__control .plyr__menu__value {
                    opacity: 0.7;
                    margin-right: 4px;
                    font-size: 0.9em;
                }

                /* Highlight selected items in submenus */
                .plyr__menu__container .plyr__control[aria-checked="true"] {
                    background: rgba(229, 9, 20, 0.1) !important; 
                    color: #E50914 !important;
                }
                .plyr__menu__container .plyr__control[aria-checked="true"]::after {
                    background: #E50914 !important;
                    box-shadow: 0 0 8px #E50914 !important;
                }
            `}</style>
        </div>
    );
};
