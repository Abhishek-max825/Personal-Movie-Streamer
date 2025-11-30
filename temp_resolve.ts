import { createProviderContext } from './provider-context';
import { hubcloudExtracter } from './extractors';

(async () => {
    const ctx = createProviderContext();
    console.log("Resolving: https://hubcdn.fans/file/oRMsyJtSPWfTmQgPlbbc8D6gm");
    try {
        const result = await hubcloudExtracter('https://hubcdn.fans/file/oRMsyJtSPWfTmQgPlbbc8D6gm', ctx);
        console.log(JSON.stringify(result));
    } catch (e) {
        console.error(e);
    }
})();
