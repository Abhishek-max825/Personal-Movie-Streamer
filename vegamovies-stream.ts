import { ProviderContext } from "./types";

export async function getVegaMoviesStream({
    link,
    signal,
    providerContext,
}: {
    link: string;
    type: string;
    signal: AbortSignal;
    providerContext: ProviderContext;
}) {
    const { axios, cheerio, commonHeaders: headers } = providerContext;

    console.log(`🎬 Getting VegaMovies stream for: ${link}`);

    try {
        // 1. Fetch the movie page
        const res = await axios.get(link, { headers, signal });
        const $ = cheerio.load(res.data);

        // 2. Extract download links
        // Look for fast-dl.lol links (G-Direct)
        const fastDlLinks: { quality: string; url: string }[] = [];

        $('a[href*="fast-dl.lol"]').each((_, el) => {
            const url = $(el).attr('href');
            const text = $(el).text() || $(el).parent().text();

            if (url) {
                let quality = "Unknown";
                if (text.includes("1080p")) quality = "1080p";
                else if (text.includes("720p")) quality = "720p";
                else if (text.includes("480p")) quality = "480p";

                fastDlLinks.push({ quality, url });
            }
        });

        console.log(`🔗 Found ${fastDlLinks.length} fast-dl links:`, JSON.stringify(fastDlLinks));

        if (fastDlLinks.length === 0) {
            // Fallback to vgmlinks.lol if no fast-dl links
            $('a[href*="vgmlinks.lol"]').each((_, el) => {
                const url = $(el).attr('href');
                const text = $(el).text() || $(el).parent().text();

                if (url) {
                    let quality = "Unknown";
                    if (text.includes("1080p")) quality = "1080p";
                    else if (text.includes("720p")) quality = "720p";
                    else if (text.includes("480p")) quality = "480p";

                    fastDlLinks.push({ quality, url });
                }
            });
            console.log(`🔗 Found ${fastDlLinks.length} vgmlinks (fallback):`, JSON.stringify(fastDlLinks));
        }

        if (fastDlLinks.length === 0) {
            throw new Error("No download links found on VegaMovies page");
        }

        // 3. Select best quality (prefer 1080p, then 720p)
        const selectedLink =
            fastDlLinks.find(l => l.quality === "1080p") ||
            fastDlLinks.find(l => l.quality === "720p") ||
            fastDlLinks[0];

        console.log(`👉 Selected link: ${selectedLink.quality} - ${selectedLink.url}`);

        // 4. Resolve the final stream URL
        const streamUrl = await resolveRedirects(selectedLink.url, axios, headers, signal, cheerio);

        return [{
            server: "VegaMovies " + selectedLink.quality,
            link: streamUrl,
            type: "mkv", // Usually MKV
            url: streamUrl
        }];

    } catch (error: any) {
        console.error("❌ VegaMovies extraction failed:", error.message);
        throw error;
    }
}

async function resolveRedirects(url: string, axios: any, headers: any, signal: AbortSignal, cheerio: any): Promise<string> {
    try {
        console.log(`🔄 Resolving URL: ${url}`);
        const response = await axios.get(url, {
            headers,
            signal,
            maxRedirects: 0, // Don't follow automatically so we can check headers
            validateStatus: (status: number) => status >= 200 && status < 400
        });

        // If it's a redirect
        if (response.status >= 300 && response.status < 400 && response.headers.location) {
            const redirectUrl = response.headers.location;
            console.log(`   ↳ Redirects to: ${redirectUrl}`);
            return resolveRedirects(redirectUrl, axios, headers, signal, cheerio);
        }

        // If it's a page (fast-dl often shows a "Click to download" page first)
        if (url.includes("fast-dl.lol") || url.includes("vgmlinks.lol")) {
            const $ = cheerio.load(response.data);
            const downloadBtn = $('a.btn-success').attr('href') || $('a:contains("Download")').attr('href');
            if (downloadBtn) {
                console.log(`   ↳ Found download button: ${downloadBtn}`);
                return downloadBtn;
            }
        }

        return url;
    } catch (error: any) {
        // If axios fails on redirect (e.g. protocol change), it might throw
        if (error.response && error.response.headers && error.response.headers.location) {
            return resolveRedirects(error.response.headers.location, axios, headers, signal, cheerio);
        }
        console.log(`   ⚠️ Resolution stopped at ${url}: ${error.message}`);
        return url;
    }
}
