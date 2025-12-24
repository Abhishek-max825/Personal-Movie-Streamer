import type { NextApiRequest, NextApiResponse } from 'next';
import { spawn, spawnSync } from 'child_process';
import path from 'path';
import { getStream } from '@backend/stream';
import { createProviderContext } from '@backend/provider-context';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== 'POST') return res.status(405).end();

    const { link, type = 'movie' } = req.body;

    if (!link) {
        return res.status(400).json({ error: 'Link is required' });
    }

    try {
        const context = createProviderContext();
        const controller = new AbortController();

        const streams = await getStream({
            link,
            type,
            signal: controller.signal,
            providerContext: context,
        });

        if (!streams || streams.length === 0) {
            return res.status(404).json({ error: 'No streams found' });
        }

        const streamUrl = streams[0].url;
        console.log('Extracted Stream URL:', streamUrl);

        // Use the full URL with token - don't strip query parameters
        // Tokens are required for CDN access (e.g., cdn.gigabytes.live)
        const cleanUrl = streamUrl;
        console.log('Using Stream URL:', cleanUrl);

        // Check if it's a ZIP file
        const isZip = cleanUrl.toLowerCase().includes('.zip');
        let zipFile = '';

        if (isZip) {
            console.log('📦 ZIP Archive detected, listing files...');
            const zipHelperScript = path.resolve(process.cwd(), '../src/python/zip_helper.py');

            const listProcess = spawnSync('python', [zipHelperScript, 'list', '--url', cleanUrl], {
                encoding: 'utf-8'
            });

            if (listProcess.error) {
                throw new Error(`Failed to list ZIP contents: ${listProcess.error.message}`);
            }

            try {
                const videoFiles = JSON.parse(listProcess.stdout);
                if (videoFiles.length === 0) {
                    throw new Error('No video files found in ZIP archive');
                }

                zipFile = videoFiles[0];
                console.log(`Selected file from ZIP: ${zipFile}`);
            } catch (parseError) {
                throw new Error('Failed to parse ZIP file list');
            }
        }

        // Dynamic Port Allocation handling
        const proxyScript = path.resolve(process.cwd(), '../src/python/stream_proxy.py');
        // Start from port 8000, the python script will automatically increment if busy
        const basePort = 8000;
        const spawnArgs: string[] = [proxyScript, '--url', cleanUrl, '--port', basePort.toString()];

        if (isZip && zipFile) {
            spawnArgs.push('--zip-file', zipFile);
        }

        console.log('Starting proxy with args:', spawnArgs);
        // Detached: false ensures the python process is NOT independent, but we want it to persist?
        // Actually, for multi-user, we want it to persist BUT be managed by idle timeout.
        const pythonProcess = spawn('python', spawnArgs);

        let proxyPort = 0;
        let isReady = false;

        // Promise to wait for the "bound" event
        const startupPromise = new Promise<void>((resolve, reject) => {
            const timeout = setTimeout(() => {
                reject(new Error('Proxy startup timed out (60s)'));
            }, 60000);

            pythonProcess.stdout.on('data', (data) => {
                const lines = data.toString().split('\n');
                for (const line of lines) {
                    console.log('[Proxy Stdout]:', line);
                    try {
                        if (line.trim().startsWith('{')) {
                            const event = JSON.parse(line.trim());
                            if (event.event === 'bound') {
                                proxyPort = event.port;
                                console.log(`✅ Proxy bound to dynamic port: ${proxyPort}`);
                                clearTimeout(timeout);
                                isReady = true;
                                resolve();
                            }
                        }
                    } catch (e) {
                        // Ignore non-JSON lines
                    }
                }
            });

            pythonProcess.stderr.on('data', (data) => {
                console.error('[Proxy Stderr]:', data.toString());
            });

            pythonProcess.on('error', (err) => {
                clearTimeout(timeout);
                reject(err);
            });

            pythonProcess.on('exit', (code) => {
                if (!isReady) {
                    clearTimeout(timeout);
                    reject(new Error(`Proxy exited early with code ${code}`));
                }
            });
        });

        await startupPromise;

        // Unref to allow the Node.js process to not hang waiting for this child
        // (Though in a serverless function, this might be tricky, but for a long-running server it's fine)
        pythonProcess.unref();

        if (!proxyPort) {
            throw new Error('Failed to capture proxy port');
        }

        if (!isReady) {
            throw new Error('Proxy failed to start within 60 seconds');
        }



        res.status(200).json({
            streamUrl,
            proxyUrl: `http://localhost:${proxyPort}/hls/stream.m3u8`,
            duration: await getExactDuration(cleanUrl),
            headers: {}
        });

    } catch (error: any) {
        console.error('Stream API Error:', error);

        // Check if it's a "file unavailable" error from our validation
        if (error.message && error.message.includes('no longer available')) {
            return res.status(404).json({
                error: 'Video Unavailable',
                message: error.message
            });
        }

        // Generic error
        res.status(500).json({ error: error.message || 'Internal Server Error' });
    }
}

async function getExactDuration(url: string): Promise<number | undefined> {
    try {
        console.log('🎬 Probing for exact duration:', url.substring(0, 60) + '...');
        const ffprobe = spawnSync('ffprobe', [
            '-v', 'error',
            '-show_entries', 'format=duration',
            '-of', 'default=noprint_wrappers=1:nokey=1',
            url
        ], { encoding: 'utf-8', timeout: 15000 });

        if (ffprobe.error) {
            console.error('ffprobe error:', ffprobe.error.message);
            return undefined;
        }

        const durationStr = ffprobe.stdout.trim();
        if (durationStr) {
            const duration = parseFloat(durationStr);
            if (!isNaN(duration) && duration > 0) {
                console.log(`✅ Exact duration detected: ${duration}s`);
                return duration;
            }
        }
        return undefined;
    } catch (e) {
        console.error('Failed to get exact duration:', e);
        return undefined;
    }
}
