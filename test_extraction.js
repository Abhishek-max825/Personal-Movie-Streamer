const axios = require('axios');
const cheerio = require('cheerio');

async function testExtraction() {
    const url = 'https://hubcdn.fans/file/oRMsyJtSPWfTmQgPlbbc8D6gm';

    console.log('Fetching URL:', url);
    const response = await axios.get(url, {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
            'Referer': 'https://hdhub4u.rehab/'
        }
    });

    console.log('Content-Type:', response.headers['content-type']);
    console.log('HTML Length:', response.data.length);

    const $ = cheerio.load(response.data);

    // Check Method 3 from extractors.ts - looking in script tags
    const scripts = $('script');
    console.log(`\nFound ${scripts.length} script tags`);

    scripts.each((i, elem) => {
        const scriptContent = $(elem).html() || '';

        // Look for file: "url" patterns
        const fileMatches = scriptContent.match(/file:\s*["']([^"']+)["']/g);
        if (fileMatches) {
            console.log(`\nScript ${i}: Found file matches:`, fileMatches.slice(0, 3));
            fileMatches.forEach((match) => {
                const extractedUrl = match.match(/["']([^'"]+)["']/)?.[1];
                if (extractedUrl) {
                    console.log('  Extracted URL:', extractedUrl);
                }
            });
        }

        // Look for sources array
        const sourcesMatch = scriptContent.match(/sources:\s*\[([^\]]+)\]/);
        if (sourcesMatch) {
            console.log(`\nScript ${i}: Found sources array`);
            console.log('  Content:', sourcesMatch[1].substring(0, 200));
        }
    });
}

testExtraction().catch(console.error);
