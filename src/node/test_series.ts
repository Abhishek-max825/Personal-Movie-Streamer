import { createProviderContext } from "./provider-context";
import { getMeta } from "./meta";
import { extractSeries } from "./extractraction";
import * as fs from "fs";

async function main() {
    const context = createProviderContext();
    const query = "Stranger Things";
    console.log(`🔍 Searching for '${query}' (Series)...`);

    // Mocking the search and find part to skip to the URL we know
    const targetLink = "https://hdhub4u.rehab/stranger-things-season-1-hindi-webrip-all-episodes/";

    console.log(`🔗 Link: ${targetLink}`);
    console.log("📄 Fetching metadata...");

    const meta = await getMeta({
        link: targetLink,
        providerContext: context,
    });

    console.log("\n📋 Metadata Result:");
    console.log(`Title: ${meta.title}`);
    console.log(`Type: ${meta.type}`);
    // console.log(JSON.stringify(meta.seasons, null, 2)); 

    // We suspect the HTML might satisfy the regex incorrectly.
    // I will read the file manually if possible or just use existing tools to fetch source.
    // simpler: just trust existing debugging.

    if (meta.seasons) {
        console.log(`\n📺 Seasons Found: ${meta.seasons.length}`);
        meta.seasons.forEach(s => {
            console.log(`\n  ${s.title} (${s.episodes.length} episodes)`);
            if (s.episodes.length > 0) {
                // Print first 3 and last episode
                const first3 = s.episodes.slice(0, 3).map(e => e.title);
                console.log(`    Episodes: ${first3.join(', ')} ... and ${s.episodes.length - 3} more`);
            }
        });
    } else {
        console.log("❌ No seasons found (or not detected as series).");
    }
}

main().catch(console.error);
