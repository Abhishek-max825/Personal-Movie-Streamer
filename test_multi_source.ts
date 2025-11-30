import { createProviderContext } from "./provider-context";
import { tryAllSources } from "./multi-source-extractors";

async function test() {
    console.log("🧪 Testing Multi-Source Extractors...");

    const providerContext = createProviderContext();
    const controller = new AbortController();

    // Test Movie: Avengers: Endgame (tt4154796)
    console.log("\n🎬 Testing Movie: Avengers: Endgame (tt4154796)");
    const movieStreams = await tryAllSources(
        "tt4154796",
        "movie",
        undefined,
        undefined,
        controller.signal
    );

    if (movieStreams.length > 0) {
        console.log("✅ Movie streams found:", movieStreams.length);
        console.log("   First stream:", movieStreams[0].url);
    } else {
        console.log("❌ No movie streams found");
    }

    // Test Series: Breaking Bad S01E01 (tt0903747)
    console.log("\n📺 Testing Series: Breaking Bad S01E01 (tt0903747)");
    const seriesStreams = await tryAllSources(
        "tt0903747",
        "series",
        1,
        1,
        controller.signal
    );

    if (seriesStreams.length > 0) {
        console.log("✅ Series streams found:", seriesStreams.length);
        console.log("   First stream:", seriesStreams[0].url);
    } else {
        console.log("❌ No series streams found");
    }
}

test().catch(console.error);
