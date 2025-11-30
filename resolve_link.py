"""
Resolve HDHub Link
"""
import subprocess
import json
import sys
import os

print("=" * 60)
print("RESOLVING: HDHub Link")
print("=" * 60)

link_to_resolve = "https://hubcdn.fans/file/oRMsyJtSPWfTmQgPlbbc8D6gm"

resolve_script = f"""import {{ createProviderContext }} from './provider-context';
import {{ hubcloudExtracter }} from './extractors';

(async () => {{
    const ctx = createProviderContext();
    console.log("Resolving: {link_to_resolve}");
    try {{
        const result = await hubcloudExtracter('{link_to_resolve}', ctx);
        console.log(JSON.stringify(result));
    }} catch (e) {{
        console.error(e);
    }}
}})();
"""

with open('temp_resolve.ts', 'w', encoding='utf-8') as f:
    f.write(resolve_script)

result = subprocess.run(
    'npx ts-node temp_resolve.ts',
    shell=True,
    capture_output=True,
    text=True,
    encoding='utf-8',
    timeout=60
)

print(result.stdout)
print(result.stderr)
