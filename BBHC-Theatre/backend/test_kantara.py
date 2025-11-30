"""
Test streaming flow for Kantara
"""
import subprocess
import json
import sys
import os

os.chdir('../../')  # Go to root directory

print("=" * 60)
print("TESTING: Kantara Movie Streaming")
print("=" * 60)

# Step 1: Search for Kantara
print("\n🔍 STEP 1: Searching for 'kantara'...")

search_script = """import { createProviderContext } from './provider-context';
import { getSearchPosts } from './posts';

(async () => {
    const ctx = createProviderContext();
    const results = await getSearchPosts({
        searchQuery: 'kantara',
        page: 1,
        providerValue: 'hdhub',
        providerContext: ctx,
        signal: new AbortController().signal
    });
    console.log(JSON.stringify(results, null, 2));
})();
"""

with open('temp_search.ts', 'w', encoding='utf-8') as f:
    f.write(search_script)

result = subprocess.run(
    'npx ts-node temp_search.ts',
    shell=True,
    capture_output=True,
    text=True,
    encoding='utf-8',
    timeout=30
)

try:
    lines = result.stdout.strip().split('\n')
    search_results = json.loads(lines[-1])
    
    if not search_results or len(search_results) == 0:
        print("❌ No results found!")
        sys.exit(1)
    
    # Get first result
    first_result = search_results[0]
    movie_url = first_result.get('link', '')
    movie_title = first_result.get('title', '')
    
    print(f"✅ Found: {movie_title}")
    print(f"   URL: {movie_url}")
    
    # Step 2: Get metadata for this movie
    print(f"\n📄 STEP 2: Getting metadata from {movie_url[:50]}...")
    
    meta_script = f"""import {{ createProviderContext }} from './provider-context';
import {{ getMetaBrowser }} from './meta-browser';

(async () => {{
    const ctx = createProviderContext();
    const meta = await getMetaBrowser({{ link: '{movie_url}', providerContext: ctx }});
    console.log(JSON.stringify(meta, null, 2));
}})();
"""
    
    with open('temp_meta.ts', 'w', encoding='utf-8') as f:
        f.write(meta_script)
    
    result2 = subprocess.run(
        'npx ts-node temp_meta.ts',
        shell=True,
        capture_output=True,
        text=True,
        encoding='utf-8',
        timeout=60
    )
    
    lines2 = result2.stdout.strip().split('\n')
    meta = json.loads(lines2[-1])
    
    imdb_id = meta.get('imdbId', '')
    
    print(f"   Title: {meta.get('title', 'N/A')}")
    print(f"   IMDB ID: {imdb_id if imdb_id else '❌ NOT FOUND'}")
    print(f"   Links found: {len(meta.get('linkList', []))}")
    
    if not imdb_id:
        print("\n" + "=" * 60)
        print("⚠️  PROBLEM IDENTIFIED:")
        print("=" * 60)
        print("This movie page does NOT have an IMDB ID!")
        print("Without IMDB ID:")
        print("  ❌ Multi-source extractors cannot be used")
        print("  ❌ Falls back to HDHub CDN scraping")
        print("  ❌ HDHub CDN has CORS restrictions")
        print("  ❌ Streaming fails with CORS error")
        print("\n💡 SOLUTION:")
        print("Search for a different movie that has IMDB links,")
        print("or try a more popular international movie like:")
        print("  - Avengers Endgame")
        print("  - Inception")
        print("  - The Dark Knight")
        sys.exit(1)
    
    # Step 3: Test multi-source extractors
    print(f"\n🎬 STEP 3: Testing multi-source extractors with IMDB: {imdb_id}")
    
    extract_script = f"""import {{ createProviderContext }} from './provider-context';

(async () => {{
    const ctx = createProviderContext();
    const streams = await ctx.extractors.tryAllSources(
        '{imdb_id}',
        'movie',
        undefined,
        undefined,
        new AbortController().signal
    );
    console.log('STREAMS:', JSON.stringify(streams, null, 2));
}})();
"""
    
    with open('temp_extract.ts', 'w', encoding='utf-8') as f:
        f.write(extract_script)
    
    result3 = subprocess.run(
        'npx ts-node temp_extract.ts',
        shell=True,
        capture_output=True,
        text=True,
        encoding='utf-8',
        timeout=30
    )
    
    print(result3.stdout)
    
    # Clean up
    for f in ['temp_search.ts', 'temp_meta.ts', 'temp_extract.ts']:
        try:
            os.remove(f)
        except:
            pass
    
    print("\n✅ If you see embed URLs above (vidsrc.to, multiembed.mov, etc.)")
    print("   then multi-source streaming SHOULD work for this movie!")
    
except Exception as e:
    print(f"\n❌ Error: {e}")
    import traceback
    traceback.print_exc()
