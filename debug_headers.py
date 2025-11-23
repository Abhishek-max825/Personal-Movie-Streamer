import urllib.request
import urllib.error

url = "https://pub-58c37aacc5ca4f78ba86b47195edec29.r2.dev/Mahavatar.Narsimha.2025.720p.HEVC.Hindi.WEB-DL.5.1.ESub.x265-HDHub4u.Ms.mkv?token=1763921566"

user_agent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"

test_cases = [
    {"name": "No Headers", "headers": {}},
    {"name": "User-Agent Only", "headers": {"User-Agent": user_agent}},
    {"name": "Referer Only", "headers": {"Referer": "https://hdhub4u.guide/"}},
    {"name": "UA + Referer", "headers": {"User-Agent": user_agent, "Referer": "https://hdhub4u.guide/"}},
    {"name": "UA + Empty Referer", "headers": {"User-Agent": user_agent, "Referer": ""}},
]

print(f"Testing URL: {url}")

for test in test_cases:
    print(f"\n--- Testing: {test['name']} ---")
    req = urllib.request.Request(url, headers=test['headers'], method="HEAD")
    try:
        with urllib.request.urlopen(req) as response:
            print(f"Success! Status: {response.status}")
            print(f"Headers: {response.headers}")
    except urllib.error.HTTPError as e:
        print(f"Failed: {e.code} {e.reason}")
    except Exception as e:
        print(f"Error: {e}")
