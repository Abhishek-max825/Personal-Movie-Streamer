# 🎬 Movies Streaming

A hybrid Node.js and Python application for streaming movies and series. This project allows you to search for content, extract streaming links, and play them directly or via a local proxy with support for range requests and transcoding.

## ✨ Features

-   **Hybrid Architecture**: Combines Node.js for scraping/CLI and Python for robust stream handling.
-   **Interactive CLI**: Easy-to-use terminal interface for searching and selecting content.
-   **Streaming Proxy**: Local Python proxy server that handles:
    -   Cloudflare bypass headers.
    -   HLS/m3u8 stream handling.
    -   Transcoding support.
    -   Range requests for seeking.
-   **ZIP Archive Support**: capable of streaming individual files directly from remote ZIP archives without full downloads.
-   **Docker Support**: Fully containerized environment for easy deployment.

## ✅ Prerequisites

Before you begin, ensure you have the following installed:

1.  **Node.js** (v16 or higher)
2.  **Python** (v3.10 or higher)
3.  **FFmpeg**:
    *   **Windows**: Download from [gyan.dev](https://www.gyan.dev/ffmpeg/builds/), extract, and add the `bin` folder to your System PATH.
    *   **Linux/Mac**: Install via package manager (e.g., `sudo apt install ffmpeg` or `brew install ffmpeg`).
    *   **Verification**: Run `ffmpeg -version` in your terminal. If it fails, the application **will not work**.

## 🚀 Installation

1.  **Install Node.js Dependencies**:
    ```bash
    npm install
    ```

2.  **Install Python Dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

3.  **Build the Project**:
    ```bash
    npm run build
    ```

## 🎮 Running the Application

### Interactive CLI (Recommended)
The easiest way to use the app is via the interactive Command Line Interface (CLI).

```bash
npm start
```

**How to use:**
1.  **Search**: Enter the name of a movie or series (e.g., "Money Heist").
2.  **Select**: Choose a result from the list by entering its number.
3.  **Quality/Season**:
    *   For **Movies**: Select the desired quality.
    *   For **Series**: Select the Season/Group, then the Episode.
4.  **Stream**: The app will automatically start the streaming proxy and give you a local URL (e.g., `http://127.0.0.1:8000/`).
5.  **Watch**: Open the provided URL in your web browser.

### 📦 ZIP Archive Support
Some series are hosted as ZIP archives containing multiple episodes. The app handles this automatically!

1.  If you select a result that is a ZIP file, the app will fetch the file list.
2.  You will see a list of video files (e.g., `.mkv`, `.mp4`) inside the ZIP.
3.  Select the episode you want to watch.
4.  The app will stream **only that specific file** from the remote ZIP without downloading the whole archive.

---

## 🛠️ Manual Usage (Advanced)

You can run the streaming proxy directly using Python if you already have a media URL.

### Standard Stream
```bash
python src/python/stream_proxy.py --url "https://example.com/video.mp4"
```

### Streaming from a ZIP Archive
To stream a specific file from a remote ZIP:

1.  **List files in the ZIP**:
    ```bash
    python src/python/zip_helper.py list --url "https://example.com/series.zip"
    ```

2.  **Stream a specific file**:
    Copy the filename from the list above and run:
    ```bash
    python src/python/stream_proxy.py --url "https://example.com/series.zip" --zip-file "path/to/episode.mkv"
    ```

### Proxy Arguments
| Argument | Description | Default |
| :--- | :--- | :--- |
| `--url` | **Required**. The remote media URL. | - |
| `--zip-file` | Path to a file inside the ZIP (if URL is a ZIP). | `None` |
| `--port` | Port to run the proxy on. | `8000` |
| `--host` | Host interface to bind to. | `127.0.0.1` |
| `--video-bitrate` | Target video bitrate for transcoding. | `3500k` |
| `--audio-bitrate` | Target audio bitrate. | `160k` |
| `--headers` | JSON string of custom HTTP headers. | `None` |

---

## 📂 Project Structure

- `src/node/`: TypeScript application code (scraper, CLI interactions).
- `src/python/`: Python helper scripts (stream proxy, probing, zip handling).
- `tools/`: Utility scripts.
- `docker/`: Docker configuration files.

## 🐳 Docker Usage

You can also run the application in a Docker container.

1.  **Navigate to the docker directory**:
    ```bash
    cd docker
    ```

2.  **Build and Run**:
    ```bash
    docker-compose up --build
    ```

*Note: GPU acceleration in Docker requires the NVIDIA Container Toolkit and specific configuration.*

## ❓ Troubleshooting

*   **`ffmpeg binary not found`**: Ensure FFmpeg is installed and added to your system's PATH. Restart your terminal after installing.
*   **`Port 8000 is busy`**: The app will automatically try the next available port (8001, 8002, etc.).
*   **`403 Forbidden`**: The source URL might have expired or requires specific headers. The CLI tries to handle this, but some links may just be dead.
