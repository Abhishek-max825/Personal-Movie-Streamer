import { createProviderContext } from './provider-context';
import { getSearchPosts } from './posts';

(async () => {
    const ctx = createProviderContext();
    const results = await getSearchPosts({
        searchQuery: 'Kantara',
        page: 1,
        providerValue: 'hdhub',
        providerContext: ctx,
        signal: new AbortController().signal
    });
    console.log(JSON.stringify(results));
})();
