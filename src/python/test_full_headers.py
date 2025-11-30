import urllib.request
import urllib.error

url = "https://pub-58c37aacc5ca4f78ba86b47195edec29.r2.dev/Mahavatar.Narsimha.2025.720p.HEVC.Hindi.WEB-DL.5.1.ESub.x265-HDHub4u.Ms.mkv?token=1763921566"

headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Referer": "https://hdhub4u.guide/",
    "Accept": "*/*",
    "Connection": "keep-alive",
    "Sec-Fetch-Dest": "video",
    "Sec-Fetch-Mode": "no-cors",
    "Sec-Fetch-Site": "cross-site",
    "Pragma": "no-cache",
    "Cache-Control": "no-cache",
}

print(f"Testing with full headers...")
req = urllib.request.Request(url, headers=headers, method="HEAD")
try:
    with urllib.request.urlopen(req) as response:
        print(f"Success! Status: {response.status}")
except urllib.error.HTTPError as e:
    print(f"Failed: {e.code} {e.reason}")
except Exception as e:
    print(f"Error: {e}")
