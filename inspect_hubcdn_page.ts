import axios from 'axios';
import * as fs from 'fs';

(async () => {
    try {
        const link = 'https://hubcdn.fans/file/oRMsyJtSPWfTmQgPlbbc8D6gm';
        console.log(`Fetching ${link}...`);
        const res = await axios.get(link, {
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
                "Referer": "https://hdhub4u.rehab/"
            }
        });
        fs.writeFileSync('hubcdn_dump.html', res.data);
        console.log("✅ Saved to hubcdn_dump.html");
    } catch (e) {
        console.error("❌ Error:", e);
    }
})();
