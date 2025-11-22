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
<html lang=\"en\">
  <head>
    <meta charset=\"utf-8\" />
    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />
    <title>Universal Streaming Proxy</title>
    <style>
      body {{
        font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        margin: 0;
        padding: 2rem;
        background: #0f172a;
        color: #e2e8f0;
      }}
      .card {{
        max-width: 960px;
        margin: 0 auto;
        background: #1e293b;
        border-radius: 16px;
        padding: 1.5rem;
        box-shadow: 0 25px 50px -12px rgba(15, 23, 42, 0.5);
      }}
      video {{
        width: 100%;
        height: auto;
        border-radius: 12px;
        background: #000;
      }}
      p {{
        margin-top: 1rem;
        line-height: 1.5;
      }}
      code {{
        background: rgba(148, 163, 184, 0.2);
        padding: 0.1rem 0.4rem;
        border-radius: 6px;
        font-size: 0.9rem;
      }}
    </style>
  </head>
  <body>
    <div class=\"card\">
      <h1>Universal Streaming Proxy</h1>
      <video controls autoplay playsinline>
        <source src=\"{playlist_url}\" type=\"application/vnd.apple.mpegurl\" />
        Your browser does not support HLS playback.
      </video>
      <p>
        The video/audio are transcoded to H.264/AAC HLS segments so browsers can play virtually any
        original container or codec without installing extensions.
      </p>
    </div>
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
        "error",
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
        default=20,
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

        await wait_for_playlist(playlist_path, timeout=args.startup_timeout)

        app = create_app(temp_dir, playlist_name, args.url)
        runner = web.AppRunner(app)
        await runner.setup()
        site = web.TCPSite(runner, host=args.host, port=args.port)
        await site.start()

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
