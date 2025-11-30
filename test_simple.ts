import { createProviderContext } from "./provider-context";
import { tryAllSources } from "./multi-source-extractors";

async function test() {
    console.error("Testing Multi-Source Extractors (Simple)...");

    const controller = new AbortController();

    // Test Movie: Avengers: Endgame (tt4154796)
    console.error("\nTesting Movie: Avengers: Endgame (tt4154796)");
    const movieStreams = await tryAllSources(
        "tt4154796",
        "movie",
        undefined,
        undefined,
        controller.signal
    );

    if (movieStreams.length > 0) {
        console.error("Movie streams found: " + movieStreams.length);
        console.error("First stream: " + movieStreams[0].url);
    } else {
        console.error("No movie streams found");
    }
}

test().catch(console.error);
