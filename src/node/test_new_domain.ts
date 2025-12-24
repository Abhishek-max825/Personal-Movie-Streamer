import { createProviderContext } from "./provider-context";
import { getSearchPosts } from "./posts";
import { getMeta } from "./meta";

async function main() {
    const context = createProviderContext();
    const query = "Kantara"; // Known available movie
    console.log(`🔍 Searching for '${query}' on new domain...`);

    try {
        // 1. Search
        const searchResults = await getSearchPosts({
            searchQuery: query,
            page: 1,
            signal: new AbortController().signal,
            providerValue: "hdhub",
            providerContext: context
        });

        console.log(`\n📋 Found ${searchResults.length} results:`);
        if (searchResults.length === 0) {
            console.error("❌ No results found. Domain might be blocking or query is invalid.");
            return;
        }

        searchResults.forEach((p, i) => console.log(`  ${i + 1}. ${p.title} (${p.link})`));

        // 2. Fetch Meta for first result
        const targetPost = searchResults[0];
        console.log(`\n📄 Fetching metadata for 1st result: ${targetPost.title}...`);

        const meta = await getMeta({
            link: targetPost.link,
            providerContext: context
        });

        console.log(`\n✅ Metadata Fetched:`);
        console.log(`  Title: ${meta.title}`);
        console.log(`  Type: ${meta.type}`);
        console.log(`  Duration: ${meta.duration}`);

        if (meta.linkList.length > 0) {
            console.log(`  🔗 Found ${meta.linkList.length} quality options/links`);
            meta.linkList.forEach(l => {
                const q = l.quality || 'unknown';
                const count = l.directLinks?.length || 0;
                console.log(`     - [${q}] ${l.title} (${count} links)`);
                if (count > 0) {
                    console.log(`       Example: ${l.directLinks[0].link.substring(0, 60)}...`);
                }
            });
        } else {
            console.log("  ⚠️  No links found in metadata.");
        }

    } catch (error: any) {
        console.error("\n❌ Test Failed:", error.message);
        if (error.response) {
            console.error("   Status:", error.response.status);
            // console.error("   Data:", error.response.data);
        }
    }
}

main();
