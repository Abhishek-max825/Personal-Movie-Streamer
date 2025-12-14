import axios from 'axios';
import * as fs from 'fs';

const url = "https://hdhub4u.rehab/stranger-things-season-1-hindi-webrip-all-episodes/";

async function fetch() {
    console.log("Fetching " + url);
    const headers = {
        "Cookie": "xla=s4t",
        "Referer": "https://google.com",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0"
    };
    try {
        const res = await axios.get(url, { headers });
        fs.writeFileSync("debug_page.html", res.data);
        console.log("Saved to debug_page.html");
    } catch (e) {
        console.error(e);
    }
}

fetch();
