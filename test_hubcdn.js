const https = require('https');

const url = 'https://hubcdn.fans/file/oRMsyJtSPWfTmQgPlbbc8D6gm';

const options = {
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': 'https://hdhub4u.rehab/',
        'Accept': '*/*'
    }
};

// First, do a HEAD request to check headers
const urlObj = new URL(url);
const headOptions = {
    ...options,
    method: 'HEAD',
    hostname: urlObj.hostname,
    path: urlObj.pathname + urlObj.search
};

console.log('Testing URL:', url);
console.log('='.repeat(80));

https.request(headOptions, (res) => {
    console.log('HEAD Response:');
    console.log('Status Code:', res.statusCode);
    console.log('Headers:', JSON.stringify(res.headers, null, 2));
    console.log('='.repeat(80));

    // Now do a GET request to check content
    https.get(url, options, (getRes) => {
        let data = '';
        let byteCount = 0;

        console.log('GET Response:');
        console.log('Status Code:', getRes.statusCode);
        console.log('Content-Type:', getRes.headers['content-type']);
        console.log('Content-Length:', getRes.headers['content-length']);
        console.log('='.repeat(80));

        getRes.on('data', (chunk) => {
            byteCount += chunk.length;
            if (data.length < 1000) {  // Only collect first 1000 bytes
                data += chunk.toString();
            }

            // Stop after collecting enough data
            if (byteCount > 2000) {
                getRes.destroy();
            }
        });

        getRes.on('end', () => {
            console.log('Received bytes:', byteCount);
            console.log('First 500 characters:');
            console.log(data.substring(0, 500));
            console.log('='.repeat(80));

            // Check if it looks like HTML
            if (data.trim().startsWith('<') || data.includes('<!DOCTYPE') || data.includes('<html')) {
                console.log('❌ ERROR: This appears to be HTML, not a video file!');
            } else if (data.includes('ftyp') || data.includes('moov')) {
                console.log('✅ This appears to be a video file (MP4 header detected)');
            } else {
                console.log('⚠️  Unknown content type');
                console.log('First 20 bytes (hex):', Buffer.from(data.substring(0, 20)).toString('hex'));
            }
        });

        getRes.on('error', (err) => {
            console.error('GET Error:', err.message);
        });
    });
}).end();
