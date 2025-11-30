"""
Check Kantara links on HDHub
"""
import subprocess
import json
import sys
import os

print("=" * 60)
print("CHECKING: Kantara Links")
print("=" * 60)

# Step 1: Search for Kantara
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

with open('temp_check_kantara.ts', 'w', encoding='utf-8') as f:
    f.write(search_script)

result = subprocess.run(
    'npx ts-node temp_check_kantara.ts',
    shell=True,
    capture_output=True,
    text=True,
    encoding='utf-8',
    timeout=60
)

try:
    lines = result.stdout.strip().split('\n')
    json_line = ""
    for line in reversed(lines):
        if line.strip().startswith('[') or line.strip().startswith('{'):
            json_line = line
            break
            
    if not json_line:
        print("❌ No JSON output found from search!")
        sys.exit(1)

    search_results = json.loads(json_line)
    
    if not search_results:
        print("❌ No results found!")
        sys.exit(1)
    
    first_result = search_results[0]
    movie_url = first_result.get('link', '')
    print(f"✅ Found: {first_result.get('title')}")
    print(f"   URL: {movie_url}")
    
    # Step 2: Get metadata
    meta_script = f"""import {{ createProviderContext }} from './provider-context';
import {{ getMetaBrowser }} from './meta-browser';

(async () => {{
    const ctx = createProviderContext();
    const meta = await getMetaBrowser({{ link: '{movie_url}', providerContext: ctx }});
    console.log(JSON.stringify(meta));
}})();
"""
    
    with open('temp_meta_kantara.ts', 'w', encoding='utf-8') as f:
        f.write(meta_script)
    
    result2 = subprocess.run(
        'npx ts-node temp_meta_kantara.ts',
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
        print("❌ No JSON output found from metadata!")
        print("STDERR:", result2.stderr)
        sys.exit(1)
        
    meta = json.loads(json_line2)
    print(f"\nFound {len(meta.get('linkList', []))} link groups.")
    
    for group in meta.get('linkList', []):
        print(f"\nGroup: {group.get('title')}")
        for link in group.get('directLinks', []):
            print(f"  - {link.get('title')}: {link.get('link')}")

except Exception as e:
    print(f"Error: {e}")
