"""
Quick test to debug streaming issues
"""
import subprocess
import json
import sys

# Test URL - replace with actual movie URL you're trying
test_url = input("Enter the movie URL you're trying to stream: ")

print(f"\n🔍 Testing stream extraction for: {test_url}\n")

# Step 1: Get metadata
print("=" * 60)
print("STEP 1: Extracting Metadata")
print("=" * 60)

meta_script = f"""import {{ createProviderContext }} from './provider-context';
import {{ getMetaBrowser }} from './meta-browser';

(async () => {{
    const ctx = createProviderContext();
    const meta = await getMetaBrowser({{ link: '{test_url}', providerContext: ctx }});
    console.log(JSON.stringify(meta, null, 2));
}})();
"""

with open('../../temp_meta_debug.ts', 'w', encoding='utf-8') as f:
    f.write(meta_script)

result = subprocess.run(
    'cd ../.. && npx ts-node temp_meta_debug.ts',
    shell=True,
    capture_output=True,
    text=True,
    encoding='utf-8'
)

print("STDOUT:")
print(result.stdout)
if result.stderr:
    print("\nSTDERR:")
    print(result.stderr)

try:
    lines = result.stdout.strip().split('\n')
    meta = json.loads(lines[-1])
    
    print("\n" + "=" * 60)
    print("METADATA EXTRACTED:")
    print("=" * 60)
    print(f"Title: {meta.get('title', 'N/A')}")
    print(f"IMDB ID: {meta.get('imdbId', 'NOT FOUND')}")
    print(f"Type: {meta.get('type', 'N/A')}")
    print(f"Link list count: {len(meta.get('linkList', []))}")
    
    imdb_id = meta.get('imdbId')
    
    if not imdb_id:
        print("\n❌ NO IMDB ID FOUND - This is the problem!")
        print("   Multi-source extractors need IMDB ID to work.")
        print("   Will fall back to HDHub scraping (which has CORS issues)")
        sys.exit(1)
    
    # Step 2: Test multi-source extraction
    print("\n" + "=" * 60)
    print(f"STEP 2: Testing Multi-Source Extractors with IMDB ID: {imdb_id}")
    print("=" * 60)
    
    test_script = f"""import {{ createProviderContext }} from './provider-context';

(async () => {{
    const ctx = createProviderContext();
    const streams = await ctx.extractors.tryAllSources(
        '{imdb_id}',
        'movie',
        undefined,
        undefined,
        new AbortController().signal
    );
    console.log('\\nRESULT:', JSON.stringify(streams, null, 2));
}})();
"""
    
    with open('../../temp_extract_debug.ts', 'w', encoding='utf-8') as f:
        f.write(test_script)
    
    result2 = subprocess.run(
        'cd ../.. && npx ts-node temp_extract_debug.ts',
        shell=True,
        capture_output=True,
        text=True,
        encoding='utf-8'
    )
    
    print(result2.stdout)
    
    print("\n✅ Check output above - you should see embed URLs from VidSrc, SuperEmbed, etc.")
    
except Exception as e:
    print(f"\n❌ Error: {e}")
