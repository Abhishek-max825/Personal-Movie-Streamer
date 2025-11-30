# Movies Streaming

A hybrid Node.js and Python application for streaming movies and series.

## Structure
- `src/node/`: TypeScript application code (scraper, CLI).
- `src/python/`: Python helper scripts (stream proxy, probing).
- `tools/`: Utility scripts.
- `docker/`: Docker configuration.

## Build & Run

### Local
1. Install Node dependencies:
   ```bash
   npm install
   ```
2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Build TypeScript:
   ```bash
   npm run build
   ```
4. Run:
   ```bash
   npm start
   ```

### Docker
```bash
cd docker
docker-compose up --build
```
