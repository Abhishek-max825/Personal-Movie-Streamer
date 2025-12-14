import { getMeta } from './meta';
import axios from 'axios';
import * as cheerio from 'cheerio';

// Mock the parseDuration function from frontend/src/pages/player.tsx to test it matches
const parseDuration = (str: string | undefined): number | undefined => {
    if (!str) return undefined;
    try {
        console.log(`Parsing duration string: "${str}"`);
        const hoursMatch = str.match(/(\d+)\s*h/i);
        const minsMatch = str.match(/(\d+)\s*m/i);

        let totalSeconds = 0;
        if (hoursMatch) totalSeconds += parseInt(hoursMatch[1]) * 3600;
        if (minsMatch) totalSeconds += parseInt(minsMatch[1]) * 60;

        return totalSeconds > 0 ? totalSeconds : undefined;
    } catch (e) {
        console.error("Error parsing duration", e);
        return undefined;
    }
};

async function test() {
    const url = "https://hdhub4u.rehab/stranger-things-season-1-hindi-dual-audio-web-dl/";
    console.log(`Fetching metadata for: ${url}`);

    // Mock Provider Context
    const providerContext = {
        axios: axios,
        cheerio: cheerio
    };

    try {
        const { axios: ax, cheerio: ch } = providerContext;
        const res = await ax.get(url, { headers: { "User-Agent": "Mozilla/5.0" } });
        const $ = ch.load(res.data) as any;
        const text = $.root().text();

        console.log("Searching for 'RunTime' or 'min' in text...");
        const runtimeMatch = text.match(/RunTime.*?\n/i) || text.match(/RunTime.*?\s/i);
        console.log("Regex match for RunTime:", runtimeMatch ? runtimeMatch[0] : "None");

        const minMatch = text.match(/\d+\s*(min|h)/g);
        console.log("Regex match for 'min/h':", minMatch ? minMatch.slice(0, 5) : "None");

        // Check finding by selector
        const selectorMatch = $('strong:contains("RunTime")').parent().text();
        console.log("Selector match:", selectorMatch);

        console.log("Calling getMeta to verify fallback logic...");
        const meta = await getMeta({
            link: url,
            providerContext: providerContext as any
        });
        console.log("Meta Result:", JSON.stringify(meta, null, 2));

        if (meta.duration) {
            console.log(`Extracted Duration: "${meta.duration}"`);
            const seconds = parseDuration(meta.duration);
            console.log(`Parsed Seconds: ${seconds}`);
        } else {
            console.log("No duration extracted!");
        }

    } catch (error) {
        console.error("Test failed:", error);
    }
}

test();
