const axios = require('axios');
const fs = require('fs');

async function saveHTML() {
    const url = 'https://hubcdn.fans/file/oRMsyJtSPWfTmQgPlbbc8D6gm';

    console.log('Fetching URL:', url);
    const response = await axios.get(url, {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
            'Referer': 'https://hdhub4u.rehab/'
        }
    });

    console.log('Content-Type:', response.headers['content-type']);
    console.log('HTML Length:', response.data.length);

    fs.writeFileSync('hubcdn_response.html', response.data);
    console.log('Saved to hubcdn_response.html');
}

saveHTML().catch(console.error);
