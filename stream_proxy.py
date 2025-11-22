import argparse
import asyncio
import shutil
import sys
import tempfile
from pathlib import Path
from typing import List

from aiohttp import web
#python stream_proxy.py --url "" --host 127.0.0.1 --port 8080  
HTML_TEMPLATE = """
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Universal Streaming Proxy</title>
    <link rel="stylesheet" href="https://cdn.plyr.io/3.7.8/plyr.css" />
    <style>
      :root {{
        --plyr-color-main: #3b82f6;
        --plyr-video-background: #000;
        --plyr-menu-background: #1e293b;
        --plyr-menu-color: #e2e8f0;
      }}
      body {{
        font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        margin: 0;
        padding: 0;
        background: #0f172a;
        color: #e2e8f0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
      }}
      .container {{
        width: 100%;
        max-width: 1200px;
        padding: 1rem;
        box-sizing: border-box;
      }}
      .video-wrapper {{
        background: #000;
        border-radius: 16px;
        overflow: hidden;
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        aspect-ratio: 16/9;
        width: 100%;
      }}
      video {{
        width: 100%;
        height: 100%;
      }}
      .info {{
        margin-top: 1.5rem;
        text-align: center;
        color: #94a3b8;
        font-size: 0.9rem;
      }}
      code {{
        background: rgba(148, 163, 184, 0.1);
        padding: 0.2rem 0.4rem;
        border-radius: 4px;
      }}
    </style>
  </head>
  <body>
    <div class="container">
      <div class="video-wrapper">
        <video id="player" controls crossorigin playsinline>
          <source src="{playlist_url}" type="application/vnd.apple.mpegurl" />
        </video>
      </div>

      <div class="info">
        <p>Source: <code>{source_url}</code></p>
      </div>
    </div>

    <script src="https://cdn.plyr.io/3.7.8/plyr.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
    <script>
      document.addEventListener('DOMContentLoaded', () => {{
        const source = "{playlist_url}";
        const video = document.querySelector('#player');
        
        // Initialize Plyr with custom controls to match the requested UI
        const player = new Plyr(video, {{
          controls: [
            'play-large', // The large play button in the center
            'restart', // Restart playback
            'rewind', // Rewind by the seek time (default 10 seconds)
            'play', // Play/pause playback
            'fast-forward', // Fast forward by the seek time (default 10 seconds)
            'progress', // The progress bar and scrubber for playback and buffering
            'current-time', // The current time of playback
            'duration', // The full duration of the media
            'mute', // Toggle mute
            'volume', // Volume control
            'captions', // Toggle captions
            'settings', // Settings menu
            'pip', // Picture-in-picture (currently Safari only)
            'airplay', // Airplay (currently Safari only)
            'fullscreen', // Toggle fullscreen
          ],
          seekTime: 10,
          keyboard: {{ focused: true, global: true }},
        }});

        // Initialize HLS
        if (Hls.isSupported()) {{
          const hls = new Hls();
          hls.loadSource(source);
          hls.attachMedia(video);
          window.hls = hls;
          
          // Handle changing captions
          player.on('languagechange', () => {{
            setTimeout(() => hls.subtitleTrack = player.currentTrack, 50);
          }});
        }} else if (video.canPlayType('application/vnd.apple.mpegurl')) {{
          video.src = source;
        }}
      }});
    </script>
  </body>
</html>
"""


def build_ffmpeg_command(
    source_url: str,
    output_dir: Path,
    segment_duration: int,
    video_bitrate: str,
    audio_bitrate: str,
    preset: str,
) -> List[str]:
    playlist_path = output_dir / "stream.m3u8"
    segment_pattern = output_dir / "segment_%05d.ts"
    return [
        "ffmpeg",
        "-y",
        "-loglevel",
        "warning",
        "-i",
        source_url,
        "-c:v",
        "libx264",
        "-preset",
        preset,
        "-tune",
        "zerolatency",
        "-b:v",
        video_bitrate,
        "-c:a",
        "aac",
        "-b:a",
        audio_bitrate,
        "-ac",
        "2",
        "-f",
        "hls",
        "-hls_time",
        str(segment_duration),
        "-hls_playlist_type",
        "event",
        "-hls_flags",
        "delete_segments+program_date_time",
        "-hls_segment_filename",
        str(segment_pattern),
        str(playlist_path),
    ]


async def pipe_stream(stream: asyncio.StreamReader | None, prefix: str) -> None:
    if stream is None:
        return
    try:
        while True:
            line = await stream.readline()
            if not line:
                break
            print(f"[{prefix}] {line.decode(errors='ignore').rstrip()}")
    except asyncio.CancelledError:
        pass


async def wait_for_playlist(playlist_path: Path, timeout: int) -> None:
    elapsed = 0.0
    interval = 0.25
    while elapsed < timeout:
        if playlist_path.exists() and playlist_path.stat().st_size > 0:
            return
        await asyncio.sleep(interval)
        elapsed += interval
    raise TimeoutError("Timed out waiting for HLS playlist to be generated")


def create_app(hls_dir: Path, playlist_name: str, source_url: str) -> web.Application:
    app = web.Application()
    playlist_url = f"/hls/{playlist_name}"

    async def index(_: web.Request) -> web.Response:
        return web.Response(
            text=HTML_TEMPLATE.format(source_url=source_url, playlist_url=playlist_url),
            content_type="text/html",
        )

    async def health(_: web.Request) -> web.Response:
        return web.json_response({"status": "ok", "source": source_url, "playlist": playlist_url})

    app.router.add_get("/", index)
    app.router.add_get("/health", health)
    app.router.add_static("/hls/", path=str(hls_dir), show_index=False)
    return app


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Transcode any remote video/audio URL to browser-friendly HLS for in-browser playback.",
    )
    parser.add_argument("--url", required=True, help="Remote HTTPS/HTTP media URL to relay")
    parser.add_argument("--host", default="127.0.0.1", help="Local interface to bind")
    parser.add_argument("--port", type=int, default=8000, help="Port to expose the proxy on")
    parser.add_argument(
        "--segment-duration",
        type=int,
        default=4,
        help="Target segment duration in seconds (controls latency vs. efficiency)",
    )
    parser.add_argument(
        "--video-bitrate",
        default="3500k",
        help="Target video bitrate for the HLS rendition (e.g. 2500k, 5M)",
    )
    parser.add_argument(
        "--audio-bitrate",
        default="160k",
        help="Target audio bitrate for the HLS rendition",
    )
    parser.add_argument(
        "--preset",
        default="veryfast",
        help="x264 preset controlling CPU vs. compression efficiency",
    )
    parser.add_argument(
        "--startup-timeout",
        type=int,
        default=60,
        help="Seconds to wait for ffmpeg to emit the first playlist before aborting",
    )
    return parser.parse_args()


async def run_proxy(args: argparse.Namespace) -> None:
    temp_dir = Path(tempfile.mkdtemp(prefix="hls_proxy_"))
    playlist_name = "stream.m3u8"
    playlist_path = temp_dir / playlist_name
    ffmpeg_proc: asyncio.subprocess.Process | None = None
    log_tasks: list[asyncio.Task] = []
    runner: web.AppRunner | None = None

    try:
        # Trim whitespace from URL to prevent ffmpeg errors
        args.url = args.url.strip()

        cmd = build_ffmpeg_command(
            source_url=args.url,
            output_dir=temp_dir,
            segment_duration=args.segment_duration,
            video_bitrate=args.video_bitrate,
            audio_bitrate=args.audio_bitrate,
            preset=args.preset,
        )

        print("Launching ffmpeg to transcode into HLS...")
        try:
            ffmpeg_proc = await asyncio.create_subprocess_exec(
                *cmd,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
            )
        except FileNotFoundError as exc:
            raise RuntimeError(
                "ffmpeg binary not found. Install it and ensure it is available on PATH."
            ) from exc

        log_tasks = [
            asyncio.create_task(pipe_stream(ffmpeg_proc.stdout, "ffmpeg")),
            asyncio.create_task(pipe_stream(ffmpeg_proc.stderr, "ffmpeg")),
        ]

        # Wait for playlist, but also check if ffmpeg fails early
        elapsed = 0.0
        interval = 0.5
        playlist_ready = False
        print(f"Waiting for playlist generation (timeout: {args.startup_timeout}s)...")
        
        while elapsed < args.startup_timeout:
            if ffmpeg_proc.returncode is not None:
                # Process exited early
                raise RuntimeError(f"ffmpeg exited early with code {ffmpeg_proc.returncode}. Check logs for details.")
            
            if playlist_path.exists() and playlist_path.stat().st_size > 0:
                playlist_ready = True
                print("Playlist generated successfully!")
                break
            
            if elapsed > 0 and int(elapsed) % 5 == 0:
                 print(f"Still waiting... ({int(elapsed)}s)")

            await asyncio.sleep(interval)
            elapsed += interval
        
        if not playlist_ready:
             raise TimeoutError(f"Timed out after {args.startup_timeout}s waiting for HLS playlist. Check your network connection or the URL.")

        app = create_app(temp_dir, playlist_name, args.url)
        runner = web.AppRunner(app)
        await runner.setup()
        # Try to bind to the requested port, or find the next available one
        retries = 10
        for i in range(retries):
            try:
                site = web.TCPSite(runner, host=args.host, port=args.port + i)
                await site.start()
                # Update args.port to the actual bound port
                args.port = args.port + i
                break
            except OSError as e:
                # Check for common port errors:
                # 13: EACCES (Permission denied)
                # 48: EADDRINUSE (Address already in use - Mac/Linux)
                # 98: EADDRINUSE (Address already in use - Linux)
                # 10013: WSAEACCES (Permission denied - Windows)
                # 10048: WSAEADDRINUSE (Address already in use - Windows)
                if e.errno in {13, 48, 98, 10013, 10048}:
                    print(f"Port {args.port + i} is busy or restricted, trying {args.port + i + 1}...")
                    if i == retries - 1:
                        raise RuntimeError(f"Could not find an available port starting from {args.port}") from e
                else:
                    raise

        display_host = "127.0.0.1" if args.host in {"0.0.0.0", "::"} else args.host
        print("================ Universal Streaming Proxy ================")
        print(f"Remote source : {args.url}")
        print(f"Browser player : http://{display_host}:{args.port}/")
        print(f"Raw playlist   : http://{display_host}:{args.port}/hls/{playlist_name}")
        print("Press Ctrl+C to stop.")

        stop_event = asyncio.Event()

        async def monitor_ffmpeg() -> None:
            if ffmpeg_proc is None:
                return
            returncode = await ffmpeg_proc.wait()
            if returncode == 0:
                print("ffmpeg exited cleanly (source ended).")
            else:
                print(f"ffmpeg exited with code {returncode}.")
            stop_event.set()

        monitor_task = asyncio.create_task(monitor_ffmpeg())

        try:
            while not stop_event.is_set():
                await asyncio.sleep(1)
        except (KeyboardInterrupt, asyncio.CancelledError):
            print("Stopping proxy...")
            stop_event.set()
        finally:
            monitor_task.cancel()
    finally:
        if ffmpeg_proc and ffmpeg_proc.returncode is None:
            ffmpeg_proc.terminate()
            try:
                await asyncio.wait_for(ffmpeg_proc.wait(), timeout=5)
            except asyncio.TimeoutError:
                ffmpeg_proc.kill()
                await ffmpeg_proc.wait()

        for task in log_tasks:
            task.cancel()

        if runner is not None:
            await runner.cleanup()

        shutil.rmtree(temp_dir, ignore_errors=True)


def main() -> None:
    args = parse_args()
    try:
        asyncio.run(run_proxy(args))
    except RuntimeError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
