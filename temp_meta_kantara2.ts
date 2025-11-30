import { createProviderContext } from './provider-context';
import { getMetaBrowser } from './meta-browser';

(async () => {
    const ctx = createProviderContext();
    const meta = await getMetaBrowser({ link: 'https://hdhub4u.rehab/kantara-chapter-1-2025-ds4k-hindi-webrip-full-movie/', providerContext: ctx });
    console.log(JSON.stringify(meta));
})();
