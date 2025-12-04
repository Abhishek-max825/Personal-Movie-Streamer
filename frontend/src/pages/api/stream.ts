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

        // Use fixed port and poll health endpoint
        const proxyPort = 8000;

        // Kill any existing process on port 8000 to prevent conflicts
        try {
            console.log(`Killing process on port ${proxyPort}...`);
            // Windows-specific command to find and kill process on port
            const findCommand = `netstat -ano | findstr :${proxyPort}`;
            const { execSync } = require('child_process');

            try {
                const output = execSync(findCommand).toString();
                const lines = output.split('\n');
                for (const line of lines) {
                    if (line.includes('LISTENING')) {
                        const parts = line.trim().split(/\s+/);
                        const pid = parts[parts.length - 1];
                        if (pid) {
                            console.log(`Killing PID ${pid} on port ${proxyPort}`);
                            execSync(`taskkill /PID ${pid} /F`);
                        }
                    }
                }
            } catch (e) {
                // Ignore error if no process found
            }
        } catch (killError) {
            console.error('Error killing process:', killError);
        }

        const proxyScript = path.resolve(process.cwd(), '../src/python/stream_proxy.py');
        const spawnArgs: string[] = [proxyScript, '--url', cleanUrl, '--port', proxyPort.toString()];

        if (isZip && zipFile) {
            spawnArgs.push('--zip-file', zipFile);
        }

        console.log('Starting proxy with args:', spawnArgs);
        const pythonProcess = spawn('python', spawnArgs);

        pythonProcess.stdout.on('data', (data) => {
            console.log('[Proxy Stdout]:', data.toString());
        });

        pythonProcess.stderr.on('data', (data) => {
            console.error('[Proxy Stderr]:', data.toString());
        });

        pythonProcess.on('error', (err) => {
            console.error('[Proxy Spawn Error]:', err);
        });

        // Poll health endpoint
        const healthUrl = `http://localhost:${proxyPort}/health`;
        let isReady = false;
        const maxAttempts = 60;

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            await new Promise(resolve => setTimeout(resolve, 1000));

            try {
                const response = await fetch(healthUrl);
                if (response.ok) {
                    const data = await response.json();
                    console.log(`[Proxy] Health check passed:`, data);
                    isReady = true;
                    break;
                }
            } catch (error) {
                if (attempt % 5 === 0) {
                    console.log(`[Proxy] Still waiting... (${attempt}s)`);
                }
            }
        }

        if (!isReady) {
            throw new Error('Proxy failed to start within 60 seconds');
        }

        pythonProcess.unref();

        res.status(200).json({
            streamUrl,
            proxyUrl: `http://localhost:${proxyPort}/hls/stream.m3u8`,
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
