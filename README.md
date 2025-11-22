# HDHub Stream Tester

Interactive CLI tool to test movie and series scraping functionality from HDHub.

## Features

- 🔍 Search for movies and series by name
- 📺 Support for both movies and series
- 🎬 Quality selection for downloads
- 📂 Season and episode navigation for series
- 🔗 Direct download link extraction
- 🎨 Colorful terminal interface

## Installation

```bash
npm install
```

## Usage

Run the interactive test script:

```bash
npm test
# or
npm run dev
```

## Flow

### For Movies:
1. Enter search query
2. Select from search results
3. Choose video quality (480p, 720p, 1080p, etc.)
4. Get download link

### For Series:
1. Enter search query
2. Select from search results
3. Choose season
4. Select episode
5. Choose video quality
6. Get download link

## Files

- `test-scraper.ts` - Main interactive CLI script
- `posts.ts` - Search and catalog fetching
- `meta.ts` - Metadata extraction
- `stream.ts` - Stream link extraction
- `extractors.ts` - Video URL extractors
- `provider-context.ts` - Configuration and context
- `types.ts` - TypeScript type definitions
- `catalog.ts` - Category and genre definitions

## Example

```bash
$ npm test

🎬 HDHub Movie/Series Stream Tester
============================================================

🔍 Step 1: Search for Movies/Series
Enter movie or series name: Avengers

✅ Found 10 result(s)

[1] Avengers: Endgame (2019)
    Link: https://hdhub4u.boats/avengers-endgame-2019/
...

Select a number (1-10): 1

📺 Selected: Avengers: Endgame (2019)
...
```

## Notes

- This script makes real HTTP requests to HDHub
- Some requests may take time due to anti-bot timers
- The script handles redirects and obfuscation automatically
- Press Ctrl+C to cancel at any time

## Dependencies

- **axios**: HTTP client
- **cheerio**: HTML parsing
- **readline-sync**: Interactive prompts
- **ts-node**: TypeScript execution
- **typescript**: TypeScript compiler
