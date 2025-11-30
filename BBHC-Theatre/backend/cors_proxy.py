from aiohttp import web, ClientSession
import asyncio

# Simple CORS proxy endpoint for CDN URLs
async def proxy_cdn_request(request):
    """Proxy requests to CDN with proper headers to bypass CORS"""
    target_url = request.query.get('url')
    if not target_url:
        return web.json_response({'error': 'No URL provided'}, status=400)
    
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': '*/*',
        'Origin': 'https://hubcdn.fans',
        'Referer': target_url,
    }
    
    try:
        async with ClientSession() as session:
            async with session.get(target_url, headers=headers) as resp:
                content = await resp.read()
                
                response = web.Response(body=content, status=resp.status)
                response.headers['Access-Control-Allow-Origin'] = '*'
                response.headers['Content-Type'] = resp.headers.get('Content-Type', 'application/octet-stream')
                return response
    except Exception as e:
        return web.json_response({'error': str(e)}, status=500)

# Add to main.py router:
# app.router.add_get("/api/proxy", proxy_cdn_request)
