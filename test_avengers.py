"""
Test streaming flow for Avengers Endgame
"""
import subprocess
import json
import sys
import os

print("=" * 60)
print("TESTING: Avengers Endgame Streaming")
print("=" * 60)

# Step 1: Search for Avengers Endgame
print("\n🔍 STEP 1: Searching for 'Avengers Endgame'...")

search_script = """import { createProviderContext } from './provider-context';
import { getSearchPosts } from './posts';

(async () => {
    const ctx = createProviderContext();
    const results = await getSearchPosts({
        searchQuery: 'Avengers Endgame',
        page: 1,
        providerValue: 'hdhub',
        providerContext: ctx,
        signal: new AbortController().signal
    });
    console.log(JSON.stringify(results));
})();
"""

with open('temp_search_avengers.ts', 'w', encoding='utf-8') as f:
    f.write(search_script)

result = subprocess.run(
    'npx ts-node temp_search_avengers.ts',
    shell=True,
    capture_output=True,
    text=True,
    encoding='utf-8',
    timeout=60
)

try:
    # Parse the last line of output which should be the JSON
    lines = result.stdout.strip().split('\n')
    # Find the last line that looks like JSON
    json_line = ""
    for line in reversed(lines):
        if line.strip().startswith('[') or line.strip().startswith('{'):
            json_line = line
            break
            
    if not json_line:
        print("❌ No JSON output found from search!")
        print("STDOUT:", result.stdout)
        sys.exit(1)

    try:
        search_results = json.loads(json_line)
    except json.JSONDecodeError as e:
        print(f"❌ JSON Decode Error: {e}")
        print(f"Attempted to parse: {json_line}")
        sys.exit(1)
    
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
    console.log(JSON.stringify(meta));
}})();
"""
    
    with open('temp_meta_avengers.ts', 'w', encoding='utf-8') as f:
        f.write(meta_script)
    
    result2 = subprocess.run(
        'npx ts-node temp_meta_avengers.ts',
        shell=True,
        capture_output=True,
        text=True,
        encoding='utf-8',
        timeout=90
    )
    
    lines2 = result2.stdout.strip().split('\n')
    json_line2 = ""
    for line in reversed(lines2):
        if line.strip().startswith('{'):
            json_line2 = line
            break
            
    if not json_line2:
        print("❌ No JSON output found from metadata extraction!")
        print("STDOUT:", result2.stdout)
        print("STDERR:", result2.stderr)
        sys.exit(1)
        
    meta = json.loads(json_line2)
    
    imdb_id = meta.get('imdbId', '')
    
    print(f"   Title: {meta.get('title', 'N/A')}")
    print(f"   IMDB ID: {imdb_id if imdb_id else '❌ NOT FOUND'}")
    
    if not imdb_id:
        print("\n❌ NO IMDB ID FOUND!")
        print("STDERR from metadata extraction:")
        print(result2.stderr)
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
    console.log(JSON.stringify(streams));
}})();
"""
    
    with open('temp_extract_avengers.ts', 'w', encoding='utf-8') as f:
        f.write(extract_script)
    
    result3 = subprocess.run(
        'npx ts-node temp_extract_avengers.ts',
        shell=True,
        capture_output=True,
        text=True,
        encoding='utf-8',
        timeout=60
    )
    
    print("\nExtraction Output:")
    print(result3.stdout)
    
    # Clean up
    for f in ['temp_search_avengers.ts', 'temp_meta_avengers.ts', 'temp_extract_avengers.ts']:
        try:
            os.remove(f)
        except:
            pass
            
except Exception as e:
    print(f"\n❌ Error: {e}")
    import traceback
    traceback.print_exc()
