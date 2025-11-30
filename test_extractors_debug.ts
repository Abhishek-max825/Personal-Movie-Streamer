import { createProviderContext } from './provider-context';

(async () => {
    console.log("=== Testing Multi-Source Extractors ===\n");

    const ctx = createProviderContext();
    const { tryAllSources } = ctx.extractors;

    // Test with a known IMDB ID (Avengers: Endgame)
    const testImdbId = "tt4154796"; // With tt prefix
    const testType = "movie";

    console.log(`Testing with IMDB ID: ${testImdbId}`);
    console.log(`Type: ${testType}\n`);

    try {
        const streams = await tryAllSources(
            testImdbId,
            testType as "movie" | "series",
            undefined,
            undefined,
            new AbortController().signal
        );

        console.log("\n=== RESULTS ===");
        console.log(`Total streams returned: ${streams.length}`);

        if (streams.length > 0) {
            streams.forEach((stream, index) => {
                console.log(`\nStream ${index + 1}:`);
                console.log(`  Quality: ${stream.quality}`);
                console.log(`  URL: ${stream.url}`);
                console.log(`  Type: ${stream.type}`);
            });
        } else {
            console.log("❌ No streams found!");
        }
    } catch (error: any) {
        console.error("❌ Error:", error.message);
        console.error(error.stack);
    }
})();
