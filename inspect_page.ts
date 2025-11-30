import { createProviderContext } from './provider-context';
import { getSearchPosts } from './posts';
import * as fs from 'fs';

(async () => {
    try {
        console.log("🚀 Starting page inspection...");
        const ctx = createProviderContext();

        console.log("🔍 Searching for Kantara...");
        const results = await getSearchPosts({
            searchQuery: 'Kantara',
            page: 1,
            providerValue: 'hdhub',
            providerContext: ctx,
            signal: new AbortController().signal
        });

        const posts = Array.isArray(results) ? results : ((results as any).posts || []);
        if (posts.length === 0) {
            console.log("No results found");
            return;
        }

        const firstItem = posts[0];
        console.log(`Fetching page: ${firstItem.link}`);

        const { axios, commonHeaders } = ctx;
        const res = await axios.get(firstItem.link, { headers: commonHeaders });

        fs.writeFileSync('page_dump.html', res.data);
        console.log("✅ Page saved to page_dump.html");

    } catch (error) {
        console.error("❌ Inspection failed:", error);
    }
})();
