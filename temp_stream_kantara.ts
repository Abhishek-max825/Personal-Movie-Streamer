import { createProviderContext } from './provider-context';
import { getStream } from './stream';

(async () => {
    const ctx = createProviderContext();
    const streams = await getStream({
        link: 'https://hubcdn.fans/file/oRMsyJtSPWfTmQgPlbbc8D6gm',
        type: 'movie',
        signal: new AbortController().signal,
        providerContext: ctx,
        imdbId: 'tt26439764'
    });
    console.log(JSON.stringify(streams));
})();
