import { createProviderContext } from "./provider-context";
import { getMeta } from "./meta";
import { extractSeries } from "./extractraction";
import * as fs from "fs";

async function main() {
    const context = createProviderContext();
    const query = "Money Heist";
    console.log(`🔍 Searching for '${query}' (Series)...`);

    // Mocking the search and find part to skip to the URL we know
    const targetLink = "https://hdhub4u.rehab/money-heist-berlin-season-1-hindi-webrip-all-episodes/";

    console.log(`🔗 Link: ${targetLink}`);
    console.log("📄 Fetching metadata...");

    const meta = await getMeta({
        link: targetLink,
        providerContext: context,
    });

    console.log("\n📋 Metadata Result:");
    console.log(`Title: ${meta.title}`);
    console.log(`Type: ${meta.type}`);

    if (meta.seasons) {
        console.log(`\n📺 Seasons Found: ${meta.seasons.length}`);
        meta.seasons.forEach(s => {
            console.log(`\n  ${s.title} (${s.episodes.length} episodes)`);
            if (s.episodes.length > 0) {
                const ep = s.episodes[0];
                console.log(`    - First: ${ep.title} -> ${ep.link}`);
            }
            const ep2 = s.episodes.find(e => e.title.includes("Episode 2") || e.title.includes("Episode 02"));
            if (ep2) {
                console.log(`    - Ep 2: ${ep2.title} -> ${ep2.link}`);
            }
        });
    } else {
        console.log("❌ No seasons found (or not detected as series).");
    }
}

main().catch(console.error);
