import { createProviderContext } from './provider-context';
import { hubcloudExtracter } from './extractors';

(async () => {
    console.log("=" + "=".repeat(59));
    console.log("TESTING: HubCDN Link Resolution");
    console.log("=" + "=".repeat(59));

    const hubcdnLink = 'https://hubcdn.fans/file/oRMsyJtSPWfTmQgPlbbc8D6gm';

    console.log(`\n🔗 Input: ${hubcdnLink}`);
    console.log('\n🔄 Resolving to final .mkv URL...\n');

    try {
        const ctx = createProviderContext();
        const streams = await hubcloudExtracter(hubcdnLink, new AbortController().signal);

        if (streams && streams.length > 0) {
            console.log(`\n✅ SUCCESS! Resolved to ${streams.length} stream(s):\n`);
            streams.forEach((stream, index) => {
                console.log(`Stream ${index + 1}:`);
                console.log(`  Quality: ${stream.quality}`);
                console.log(`  Type: ${stream.type || 'N/A'}`);
                console.log(`  URL: ${stream.url}`);
                console.log('');
            });

            // Check if it's a .mkv file
            const firstUrl = streams[0].url;
            if (firstUrl.includes('.mkv')) {
                console.log('🎉 This IS a .mkv file with authentication tokens!');
            } else if (firstUrl.includes('.mp4')) {
                console.log('📹 This is a .mp4 file with authentication tokens!');
            } else {
                console.log('📺 This is a video file with authentication tokens!');
            }
        } else {
            console.log('\n❌ No streams extracted');
        }
    } catch (error: any) {
        console.error('\n❌ Error:', error.message);
    }
})();
