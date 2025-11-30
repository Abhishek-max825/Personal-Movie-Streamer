import requests
import time
import json

BASE_URL = "http://localhost:5000"

def test_stream_job():
    print("🚀 Starting Backend Stream Job Test...")
    
    # 1. Search to get the correct ID (optional, but good for verification)
    print("🔍 Searching for 'Kantara'...")
    search_res = requests.get(f"{BASE_URL}/api/search?q=Kantara")
    if search_res.status_code != 200:
        print(f"❌ Search failed: {search_res.status_code}")
        return

    results = search_res.json()
    print(f"DEBUG: Search response type: {type(results)}")
    print(f"DEBUG: Search response: {results}")

    # Force hardcoded values for now to debug stream job
    print("⚠️ Using hardcoded values to proceed with stream test...")
    movie = {
        "title": "Kantara: A Legend Chapter-1 (2022) DS4K Hindi WebRip Full Movie",
        "link": "https://hdhub4u.rehab/kantara-chapter-1-2025-ds4k-hindi-webrip-full-movie/",
        "id": "tt26439764"
    }
    
    # 2. Start Stream Job
    # The backend expects 'item_id' which is passed to getMetaBrowser as 'link'.
    # So we should pass the HDHub URL as item_id.
    target_id = movie['link'] 
    print(f"🎬 Requesting stream for item_id: {target_id}...")
    
    stream_req = {
        "item_id": target_id,
        "quality_index": 0
    }
    
    job_res = requests.post(f"{BASE_URL}/api/stream", json=stream_req)
    if job_res.status_code != 200:
        print(f"❌ Failed to start job: {job_res.text}")
        return
        
    job_data = job_res.json()
    job_id = job_data['job_id']
    print(f"✅ Job started with ID: {job_id}")
    
    # 3. Poll Job Status
    print("⏳ Polling job status...")
    for i in range(60):
        status_res = requests.get(f"{BASE_URL}/api/job/{job_id}")
        if status_res.status_code != 200:
            print(f"❌ Failed to get job status: {status_res.status_code}")
            break
            
        status_data = status_res.json()
        status = status_data['status']
        print(f"   Attempt {i+1}: {status}")
        
        if status == 'done':
            print(f"🎉 Job DONE! Stream URL: {status_data.get('stream_url')}")
            break
        elif status == 'failed':
            print(f"❌ Job FAILED! Error: {status_data.get('error')}")
            # Also print the full response for debugging
            print(f"   Full Response: {json.dumps(status_data, indent=2)}")
            break
            
        time.sleep(1)

if __name__ == "__main__":
    test_stream_job()
