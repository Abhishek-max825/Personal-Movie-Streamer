import { createProviderContext } from './provider-context';
import { getStream } from './stream';
import { getSearchPosts } from './posts';

(async () => {
    try {
        console.log("🚀 Starting manual extraction test for Kantara...");
        const ctx = createProviderContext();

        console.log("🔍 Searching for Kantara on HDHub...");

        const results = await getSearchPosts({
            searchQuery: 'Kantara',
            page: 1,
            providerValue: 'hdhub',
            providerContext: ctx,
            signal: new AbortController().signal
        });

        // Handle both array and object response format
        const posts = Array.isArray(results) ? results : ((results as any).posts || []);

        console.log(`Found ${posts.length} results`);

        if (posts.length === 0) {
            console.log("No results found");
            return;
        }

        const firstItem = posts[0];
        console.log(`First item: ${firstItem.title} (${firstItem.link})`);

        console.log(`Testing extraction for: ${firstItem.link}`);

        const streams = await getStream({
            link: firstItem.link,
            type: 'movie',
            signal: new AbortController().signal,
            providerContext: ctx,
            imdbId: ''
        });

        console.log("✅ Extraction result:", JSON.stringify(streams, null, 2));

    } catch (error) {
        console.error("❌ Extraction failed:", error);
    }
})();
