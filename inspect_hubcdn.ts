import axios from 'axios';
import * as cheerio from 'cheerio';

(async () => {
    const link = 'https://hubcdn.fans/file/oRMsyJtSPWfTmQgPlbbc8D6gm';

    console.log("Fetching page:", link);

    const headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Referer": "https://google.com",
    };

    try {
        const response = await axios.get(link, { headers });
        const html = response.data;

        console.log("\n=== PAGE CONTENT (first 2000 chars) ===");
        console.log(html.substring(0, 2000));

        const $ = cheerio.load(html);

        console.log("\n=== LOOKING FOR VIDEO ELEMENTS ===");
        console.log("Video tags:", $('video').length);
        console.log("Source tags:", $('source').length);
        console.log("Download links:", $('a:contains("Download")').length);

        console.log("\n=== ALL LINKS ===");
        $('a').each((i, elem) => {
            const href = $(elem).attr('href');
            const text = $(elem).text().trim();
            if (href && (href.includes('.mkv') || href.includes('.mp4') || href.includes('cdn') || href.includes('download'))) {
                console.log(`Link ${i}: ${text} -> ${href}`);
            }
        });

        console.log("\n=== SCRIPTS ===");
        $('script').each((i, elem) => {
            const content = $(elem).html() || '';
            if (content.includes('.mkv') || content.includes('.mp4') || content.includes('file:') || content.includes('source')) {
                console.log(`\nScript ${i} (relevant part):`);
                console.log(content.substring(0, 500));
            }
        });

    } catch (error: any) {
        console.error("Error:", error.message);
    }
})();
