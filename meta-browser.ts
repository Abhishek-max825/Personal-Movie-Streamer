import puppeteer from 'puppeteer';
import { Info, Link, ProviderContext } from "./types";

const hdbHeaders = {
    Cookie: "xla=s4t",
    Referer: "https://google.com",
    "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
};

export const getMetaBrowser = async function ({
    link,
    providerContext,
}: {
    link: string;
    providerContext: ProviderContext;
}): Promise<Info> {
    let browser;
    try {
        console.error('🌐 Launching browser for:', link);

        browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });

        const page = await browser.newPage();

        // Set headers
        await page.setExtraHTTPHeaders(hdbHeaders);

        // Navigate to page
        await page.goto(link, { waitUntil: 'domcontentloaded', timeout: 60000 });

        console.error('📄 Page loaded, extracting data...');

        // ... (rest of extraction logic) ...

        // Extract data using page.evaluate
        const data: any = await page.evaluate(() => {
            // @ts-ignore - running in browser context
            const h1 = document.querySelector('h1');
            const title = h1 ? h1.textContent?.trim() || '' : '';

            const type = title.toLowerCase().includes('season') ? 'series' : 'movie';

            // @ts-ignore
            const imdbLink = document.querySelector('a[href*="imdb.com/title/tt"]');
            const imdbId = imdbLink ?
                (imdbLink.getAttribute('href') || '').split('/')[4] || '' : '';

            // @ts-ignore
            const img = document.querySelector('img[decoding="async"]');
            const image = img ? img.getAttribute('src') || '' : '';

            // @ts-ignore
            const synopsisElement = Array.from(document.querySelectorAll('strong'))
                .find((el: any) => el.textContent?.includes('DESCRIPTION'));
            const synopsis = synopsisElement ?
                ((synopsisElement as any).parentElement?.textContent || '').replace('DESCRIPTION:', '').trim() : '';

            // @ts-ignore
            const allLinks = Array.from(document.querySelectorAll('a[href]'));
            const downloadLinks: Array<{ title: string, link: string }> = [];

            for (const linkEl of allLinks) {
                const href = (linkEl as any).getAttribute('href') || '';
                const text = (linkEl as any).textContent?.trim() || '';

                if (href.includes('hubcloud') || href.includes('hubdrive') ||
                    href.includes('hub-cloud') || href.includes('hub-drive') ||
                    (text.match(/\d{3,4}p/) && !href.includes('hdhub4u.guide'))) {
                    downloadLinks.push({
                        title: text || 'Download',
                        link: href
                    });
                }
            }

            return {
                title,
                type,
                imdbId,
                image,
                synopsis,
                downloadLinks
            };
        });

        console.error(`✅ Extracted ${data.downloadLinks.length} download links`);

        const linkList: Link[] = [];

        if (data.downloadLinks.length > 0) {
            linkList.push({
                title: data.type === 'series' ? 'Episodes' : 'Download',
                directLinks: data.downloadLinks
            });
        }

        await browser.close();

        // Fallback: If no IMDB ID found, try to find it via API
        let finalImdbId = data.imdbId;
        if (!finalImdbId && data.title) {
            finalImdbId = await findImdbId(data.title);
        }

        return {
            title: data.title,
            synopsis: data.synopsis,
            image: data.image,
            imdbId: finalImdbId,
            type: data.type,
            linkList
        };

    } catch (error: any) {
        console.error('❌ Browser extraction error:', error.message);
        if (browser) await browser.close();

        // Try to extract title from URL as last resort
        let extractedTitle = '';
        try {
            const urlParts = link.split('/');
            // Get the last part that isn't empty
            const slug = urlParts[urlParts.length - 1] || urlParts[urlParts.length - 2];
            if (slug) {
                extractedTitle = slug.replace(/-/g, ' ');
            }
        } catch (e) { }

        let fallbackImdbId = '';
        if (extractedTitle) {
            console.error(`⚠️ Attempting fallback with title from URL: ${extractedTitle}`);
            fallbackImdbId = await findImdbId(extractedTitle);
        }

        return {
            title: extractedTitle,
            synopsis: '',
            image: '',
            imdbId: fallbackImdbId,
            type: 'movie',
            linkList: []
        };
    }
};

async function findImdbId(query: string): Promise<string> {
    try {
        // Clean query: remove special chars, take first 3 words
        const cleanQuery = query.replace(/[^a-zA-Z0-9 ]/g, ' ').split(' ').slice(0, 3).join(' ');
        console.error(`🔍 Searching IMDB for: ${cleanQuery}`);

        const url = `https://v3.sg.media-imdb.com/suggestion/x/${encodeURIComponent(cleanQuery)}.json`;

        // We need axios or fetch. Since this runs in node (puppeteer wrapper), we can use fetch if node 18+ or axios if installed.
        // The project has axios.
        const axios = require('axios');
        const response = await axios.get(url);

        if (response.data && response.data.d && response.data.d.length > 0) {
            const firstMatch = response.data.d.find((item: any) => item.id && item.id.startsWith('tt'));
            if (firstMatch) {
                console.error(`✅ Found IMDB ID via API: ${firstMatch.id} (${firstMatch.l})`);
                return firstMatch.id;
            }
        }
        return '';
    } catch (error) {
        console.error('⚠️ IMDB lookup failed:', error);
        return '';
    }
}
