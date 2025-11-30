import requests
import time
import sys
import urllib.parse

BASE_URL = "http://localhost:5000"

def test_kantara():
    print("🔍 1. Searching for 'Kantara'...")
    try:
        resp = requests.get(f"{BASE_URL}/api/search?q=kantara")
        resp.raise_for_status()
        results = resp.json().get('results', [])
    except Exception as e:
        print(f"❌ Search failed: {e}")
        return

    if not results:
        print("❌ No results found for 'Kantara'")
        return

    target_movie = results[0]
    print(f"✅ Found: {target_movie['title']} (ID: {target_movie['id']})")

    print("\n🚀 2. Requesting Stream...")
    try:
        resp = requests.post(f"{BASE_URL}/api/stream", json={
            "item_id": target_movie['id'],
            "quality_index": 0
        })
        resp.raise_for_status()
        job_id = resp.json()['job_id']
        print(f"✅ Job started: {job_id}")
    except Exception as e:
        print(f"❌ Stream request failed: {e}")
        return

    print("\n⏳ 3. Waiting for Job Completion...")
    stream_url = None
    for _ in range(30):  # Wait up to 30 seconds
        try:
            resp = requests.get(f"{BASE_URL}/api/job/{job_id}")
            data = resp.json()
            status = data['status']
            print(f"   Status: {status}")
            
            if status == 'completed':
                stream_url = data['result']
                break
            elif status == 'failed':
                print(f"❌ Job failed: {data.get('error')}")
                return
            
            time.sleep(1)
        except Exception as e:
            print(f"⚠️ Error polling job: {e}")
            time.sleep(1)

    if not stream_url:
        print("❌ Timed out waiting for stream URL")
        return

    print(f"\n✅ Stream URL received: {stream_url}")

    # Verify it's a proxied URL
    if "/api/proxy" not in stream_url:
        print("⚠️ WARNING: URL is NOT using the CORS proxy!")
    else:
        print("✅ URL is correctly using the CORS proxy")

    print("\n🧪 4. Testing Proxy Headers...")
    try:
        # If it's a proxy URL, test it
        proxy_resp = requests.head(stream_url)
        print(f"   Status Code: {proxy_resp.status_code}")
        print(f"   CORS Header: {proxy_resp.headers.get('Access-Control-Allow-Origin')}")
        print(f"   Accept-Ranges: {proxy_resp.headers.get('Accept-Ranges')}")
        print(f"   Content-Type: {proxy_resp.headers.get('Content-Type')}")

        if proxy_resp.headers.get('Access-Control-Allow-Origin') == '*' and \
           proxy_resp.status_code < 400:
            print("\n✅ SUCCESS: Stream is ready and CORS compliant!")
        else:
            print("\n❌ FAILURE: Proxy check failed or missing CORS headers")

    except Exception as e:
        print(f"❌ Proxy test failed: {e}")

if __name__ == "__main__":
    test_kantara()
