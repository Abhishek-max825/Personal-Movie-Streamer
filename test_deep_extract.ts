import { tryAllDeepExtractors } from './deep-extractors';

(async () => {
    console.log("=" + "=".repeat(59));
    console.log("TESTING: Deep Extraction for Kantara");
    console.log("=" + "=".repeat(59));

    const imdbId = 'tt26439764'; // Kantara Chapter 1

    try {
        const streams = await tryAllDeepExtractors(
            imdbId,
            'movie',
            undefined,
            undefined,
            new AbortController().signal
        );

        if (streams.length > 0) {
            console.log(`\n✅ SUCCESS! Extracted ${streams.length} stream(s):\n`);
            streams.forEach((stream, index) => {
                console.log(`Stream ${index + 1}:`);
                console.log(`  Quality: ${stream.quality}`);
                console.log(`  Type: ${stream.type}`);
                console.log(`  URL: ${stream.url.substring(0, 150)}...`);
                if (stream.headers) {
                    console.log(`  Headers: ${Object.keys(stream.headers).join(', ')}`);
                }
                console.log('');
            });
        } else {
            console.log('\n❌ No streams extracted');
        }
    } catch (error) {
        console.error('❌ Error:', error);
    }
})();
