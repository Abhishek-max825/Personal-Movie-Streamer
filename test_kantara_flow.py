"""
Test complete flow for Kantara with HDHub priority
"""
import subprocess
import json
import sys

print("=" * 60)
print("TESTING: Kantara Complete Flow (HDHub Priority)")
print("=" * 60)

# Step 1: Search
print("\n🔍 STEP 1: Searching for Kantara...")
search_script = """import { createProviderContext } from './provider-context';
import { getSearchPosts } from './posts';

(async () => {
    const ctx = createProviderContext();
    const results = await getSearchPosts({
        searchQuery: 'Kantara',
        page: 1,
        providerValue: 'hdhub',
        providerContext: ctx,
        signal: new AbortController().signal
    });
    console.log(JSON.stringify(results));
})();
"""

with open('temp_test_kantara.ts', 'w', encoding='utf-8') as f:
    f.write(search_script)

result = subprocess.run(
    'npx ts-node temp_test_kantara.ts',
    shell=True,
    capture_output=True,
    text=True,
    encoding='utf-8',
    timeout=60
)

try:
    lines = result.stdout.strip().split('\n')
    json_line = [l for l in reversed(lines) if l.strip().startswith('[')][0]
    search_results = json.loads(json_line)
    
    movie_url = search_results[0]['link']
    print(f"✅ Found: {search_results[0]['title']}")
    print(f"   URL: {movie_url}")
    
    # Step 2: Get metadata
    print(f"\n📄 STEP 2: Getting metadata...")
    meta_script = f"""import {{ createProviderContext }} from './provider-context';
import {{ getMetaBrowser }} from './meta-browser';

(async () => {{
    const ctx = createProviderContext();
    const meta = await getMetaBrowser({{ link: '{movie_url}', providerContext: ctx }});
    console.log(JSON.stringify(meta));
}})();
"""
    
    with open('temp_meta_kantara2.ts', 'w', encoding='utf-8') as f:
        f.write(meta_script)
    
    result2 = subprocess.run(
        'npx ts-node temp_meta_kantara2.ts',
        shell=True,
        capture_output=True,
        text=True,
        encoding='utf-8',
        timeout=90
    )
    
    lines2 = result2.stdout.strip().split('\n')
    json_line2 = [l for l in reversed(lines2) if l.strip().startswith('{')][0]
    meta = json.loads(json_line2)
    
    print(f"   IMDB ID: {meta.get('imdbId', 'N/A')}")
    print(f"   Links: {len(meta.get('linkList', []))} groups")
    
    if not meta.get('linkList'):
        print("❌ No links found!")
        sys.exit(1)
    
    # Get first direct link
    first_link = meta['linkList'][0]['directLinks'][0]
    print(f"\n🔗 First link: {first_link['title']}")
    print(f"   URL: {first_link['link']}")
    
    # Step 3: Extract stream
    print(f"\n🎬 STEP 3: Extracting stream from HDHub link...")
    stream_script = f"""import {{ createProviderContext }} from './provider-context';
import {{ getStream }} from './stream';

(async () => {{
    const ctx = createProviderContext();
    const streams = await getStream({{
        link: '{first_link['link']}',
        type: 'movie',
        signal: new AbortController().signal,
        providerContext: ctx,
        imdbId: '{meta.get('imdbId', '')}'
    }});
    console.log(JSON.stringify(streams));
}})();
"""
    
    with open('temp_stream_kantara.ts', 'w', encoding='utf-8') as f:
        f.write(stream_script)
    
    result3 = subprocess.run(
        'npx ts-node temp_stream_kantara.ts',
        shell=True,
        capture_output=True,
        text=True,
        encoding='utf-8',
        timeout=120
    )
    
    print("\n📹 Stream extraction output:")
    print(result3.stderr)
    
    lines3 = result3.stdout.strip().split('\n')
    json_line3 = [l for l in reversed(lines3) if l.strip().startswith('[')][0]
    streams = json.loads(json_line3)
    
    if streams:
        print(f"\n✅ SUCCESS! Got {len(streams)} stream(s)")
        for i, stream in enumerate(streams):
            print(f"\nStream {i+1}:")
            print(f"  Quality: {stream.get('quality')}")
            print(f"  Type: {stream.get('type')}")
            print(f"  URL: {stream.get('url')[:100]}...")
    else:
        print("\n❌ No streams extracted")
        
except Exception as e:
    print(f"\n❌ Error: {e}")
    import traceback
    traceback.print_exc()
