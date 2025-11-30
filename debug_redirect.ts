import axios from 'axios';

(async () => {
    const link = 'https://hubcdn.fans/file/oRMsyJtSPWfTmQgPlbbc8D6gm';

    const headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Referer": "https://google.com",
    };

    const response = await axios.get(link, { headers });
    const html = response.data;

    const reurlMatch = html.match(/var\s+reurl\s*=\s*"([^"]+)"/);
    if (reurlMatch) {
        const encodedUrl = reurlMatch[1];
        console.log("Encoded URL:", encodedUrl.substring(0, 200));

        const decodedUrl = Buffer.from(encodedUrl, 'base64').toString('utf-8');
        console.log("\nDecoded URL:", decodedUrl);

        console.log("\nFollowing redirect...");
        const redirectResponse = await axios.get(decodedUrl, {
            headers,
            maxRedirects: 10,
            validateStatus: () => true
        });

        console.log("\nRedirect status:", redirectResponse.status);
        console.log("Redirect HTML (first 1000 chars):");
        console.log(redirectResponse.data.substring(0, 1000));
    }
})();
