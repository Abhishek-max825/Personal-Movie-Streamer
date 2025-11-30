
import sys
import os

# Add current directory to path
sys.path.append(os.getcwd())

try:
    from stream_proxy import HTML_TEMPLATE
    print("Loaded HTML_TEMPLATE")
    formatted = HTML_TEMPLATE.format(source_url="http://test", playlist_url="/hls/test.m3u8")
    print("Format successful!")
except Exception as e:
    print(f"Format failed: {e}")
    # Try to find the position
    import traceback
    traceback.print_exc()
