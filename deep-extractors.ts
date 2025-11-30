import puppeteer from 'puppeteer';
import { Stream, ProviderContext } from './types';

/**
 * Deep extractor for VidSrc - extracts actual video URL from embed
 */
export async function vidsrcDeepExtract(
    imdbId: string,
    type: 'movie' | 'series',
    season?: number,
    episode?: number,
    signal?: AbortSignal
): Promise<Stream[]> {
    let browser;
    try {
        // Construct VidSrc embed URL
        let embedUrl = `https://vidsrc.to/embed/${type}/${imdbId}`;
        if (type === 'series' && season && episode) {
            embedUrl += `/${season}/${episode}`;
        }

        console.error(`🔍 Deep extracting from: ${embedUrl}`);

        browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });

        const page = await browser.newPage();

        // Array to store captured video URLs
        const videoUrls: { url: string; headers: Record<string, string> }[] = [];

        // Intercept network requests
        await page.setRequestInterception(true);
        page.on('request', (request) => {
            request.continue();
        });

        page.on('response', async (response) => {
            const url = response.url();
            const headers = response.request().headers();

            // Capture video file requests
            if (
                url.includes('.m3u8') ||
                url.includes('.mp4') ||
                url.includes('.mkv') ||
                url.includes('/playlist') ||
                url.includes('/master') ||
                response.headers()['content-type']?.includes('video') ||
                response.headers()['content-type']?.includes('application/vnd.apple.mpegurl')
            ) {
                console.error(`📹 Captured video URL: ${url.substring(0, 100)}...`);
                videoUrls.push({
                    url,
                    headers: headers as Record<string, string>
                });
            }
        });

        // Navigate and wait for video to load
        await page.goto(embedUrl, { waitUntil: 'networkidle2', timeout: 60000 });

        // Wait a bit more for video player to initialize
        await new Promise(resolve => setTimeout(resolve, 5000));

        // Try to click play button if exists
        try {
            await page.click('button[aria-label="Play"]', { timeout: 2000 });
            await new Promise(resolve => setTimeout(resolve, 2000));
        } catch (e) {
            // Play button might not exist or already playing
        }

        await browser.close();

        if (videoUrls.length === 0) {
            console.error('❌ No video URLs captured');
            return [];
        }

        // Return the captured URLs as streams
        const streams: Stream[] = videoUrls.map((capture, index) => ({
            quality: index === 0 ? 'auto' : `${index}`,
            url: capture.url,
            type: capture.url.includes('.m3u8') ? 'hls' : 'mp4',
            headers: capture.headers
        }));

        console.error(`✅ Extracted ${streams.length} stream(s)`);
        return streams;

    } catch (error: any) {
        console.error('❌ Deep extraction error:', error.message);
        if (browser) await browser.close();
        return [];
    }
}

/**
 * Deep extractor for SuperEmbed
 */
export async function superembedDeepExtract(
    imdbId: string,
    type: 'movie' | 'series',
    season?: number,
    episode?: number,
    signal?: AbortSignal
): Promise<Stream[]> {
    let browser;
    try {
        let embedUrl = `https://multiembed.mov/?video_id=${imdbId}&tmdb=1`;
        if (type === 'series' && season && episode) {
            embedUrl += `&s=${season}&e=${episode}`;
        }

        console.error(`🔍 Deep extracting from SuperEmbed: ${embedUrl}`);

        browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });

        const page = await browser.newPage();
        const videoUrls: { url: string; headers: Record<string, string> }[] = [];

        await page.setRequestInterception(true);
        page.on('request', (request) => {
            request.continue();
        });

        page.on('response', async (response) => {
            const url = response.url();
            const headers = response.request().headers();

            if (
                url.includes('.m3u8') ||
                url.includes('.mp4') ||
                url.includes('.mkv') ||
                response.headers()['content-type']?.includes('video') ||
                response.headers()['content-type']?.includes('application/vnd.apple.mpegurl')
            ) {
                console.error(`📹 Captured: ${url.substring(0, 100)}...`);
                videoUrls.push({ url, headers: headers as Record<string, string> });
            }
        });

        await page.goto(embedUrl, { waitUntil: 'networkidle2', timeout: 60000 });
        await new Promise(resolve => setTimeout(resolve, 5000));

        try {
            await page.click('button[aria-label="Play"]', { timeout: 2000 });
            await new Promise(resolve => setTimeout(resolve, 2000));
        } catch (e) { }

        await browser.close();

        if (videoUrls.length === 0) {
            return [];
        }

        return videoUrls.map((capture, index) => ({
            quality: index === 0 ? 'auto' : `${index}`,
            url: capture.url,
            type: capture.url.includes('.m3u8') ? 'hls' : 'mp4',
            headers: capture.headers
        }));

    } catch (error: any) {
        console.error('❌ SuperEmbed extraction error:', error.message);
        if (browser) await browser.close();
        return [];
    }
}

/**
 * Try all deep extractors with fallback
 */
export async function tryAllDeepExtractors(
    imdbId: string,
    type: 'movie' | 'series',
    season?: number,
    episode?: number,
    signal?: AbortSignal
): Promise<Stream[]> {
    const extractors = [
        { name: 'VidSrc', fn: vidsrcDeepExtract },
        { name: 'SuperEmbed', fn: superembedDeepExtract },
    ];

    for (const extractor of extractors) {
        try {
            console.error(`\n🎬 Trying ${extractor.name}...`);
            const streams = await extractor.fn(imdbId, type, season, episode, signal);

            if (streams && streams.length > 0) {
                console.error(`✅ ${extractor.name} succeeded!`);
                return streams;
            }
        } catch (error) {
            console.error(`❌ ${extractor.name} failed`);
        }
    }

    console.error('❌ All deep extractors failed');
    return [];
}
