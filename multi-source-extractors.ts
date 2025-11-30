import { Stream } from "./types";

/**
 * Multi-source extractors for streaming content
 * These sources use IMDB/TMDB IDs to generate embed URLs
 * They are faster and more reliable than traditional scraping
 */

/**
 * VidSrc Extractor - Most reliable source
 * Uses vidsrc.to API
 */
export async function vidsrcExtractor(
    imdbId: string,
    type: "movie" | "series",
    season?: number,
    episode?: number,
    signal?: AbortSignal
): Promise<Stream[]> {
    try {
        console.log("🎬 [VidSrc] Attempting to extract stream...");

        let embedUrl: string;
        if (type === "movie") {
            embedUrl = `https://vidsrc.to/embed/movie/${imdbId}`;
        } else {
            if (!season || !episode) {
                throw new Error("Season and episode required for series");
            }
            embedUrl = `https://vidsrc.to/embed/tv/${imdbId}/${season}/${episode}`;
        }

        console.log(`   URL: ${embedUrl}`);

        return [
            {
                quality: "auto",
                url: embedUrl,
                type: "hls",
            },
        ];
    } catch (error: any) {
        console.error("❌ [VidSrc] Error:", error.message);
        return [];
    }
}

/**
 * SuperEmbed Extractor - Multi-host support
 * Supports multiple video hosts
 */
export async function superembedExtractor(
    imdbId: string,
    type: "movie" | "series",
    season?: number,
    episode?: number,
    signal?: AbortSignal
): Promise<Stream[]> {
    try {
        console.log("🎬 [SuperEmbed] Attempting to extract stream...");

        let embedUrl: string;
        if (type === "movie") {
            embedUrl = `https://multiembed.mov/?video_id=${imdbId}`;
        } else {
            if (!season || !episode) {
                throw new Error("Season and episode required for series");
            }
            embedUrl = `https://multiembed.mov/?video_id=${imdbId}&s=${season}&e=${episode}`;
        }

        console.log(`   URL: ${embedUrl}`);

        return [
            {
                quality: "auto",
                url: embedUrl,
                type: "hls",
            },
        ];
    } catch (error: any) {
        console.error("❌ [SuperEmbed] Error:", error.message);
        return [];
    }
}

/**
 * VidLink Extractor - Fast alternative
 */
export async function vidlinkExtractor(
    imdbId: string,
    type: "movie" | "series",
    season?: number,
    episode?: number,
    signal?: AbortSignal
): Promise<Stream[]> {
    try {
        console.log("🎬 [VidLink] Attempting to extract stream...");

        let embedUrl: string;
        if (type === "movie") {
            embedUrl = `https://vidlink.pro/movie/${imdbId}`;
        } else {
            if (!season || !episode) {
                throw new Error("Season and episode required for series");
            }
            embedUrl = `https://vidlink.pro/tv/${imdbId}/${season}/${episode}`;
        }

        console.log(`   URL: ${embedUrl}`);

        return [
            {
                quality: "auto",
                url: embedUrl,
                type: "hls",
            },
        ];
    } catch (error: any) {
        console.error("❌ [VidLink] Error:", error.message);
        return [];
    }
}

/**
 * Autoembed Extractor - Good for newer content
 */
export async function autoembedExtractor(
    imdbId: string,
    type: "movie" | "series",
    season?: number,
    episode?: number,
    signal?: AbortSignal
): Promise<Stream[]> {
    try {
        console.log("🎬 [Autoembed] Attempting to extract stream...");

        let embedUrl: string;
        if (type === "movie") {
            embedUrl = `https://player.autoembed.cc/embed/movie/${imdbId}`;
        } else {
            if (!season || !episode) {
                throw new Error("Season and episode required for series");
            }
            embedUrl = `https://player.autoembed.cc/embed/tv/${imdbId}/${season}/${episode}`;
        }

        console.log(`   URL: ${embedUrl}`);

        return [
            {
                quality: "auto",
                url: embedUrl,
                type: "hls",
            },
        ];
    } catch (error: any) {
        console.error("❌ [Autoembed] Error:", error.message);
        return [];
    }
}

/**
 * 2Embed Extractor - Stable fallback
 */
export async function embed2Extractor(
    imdbId: string,
    type: "movie" | "series",
    season?: number,
    episode?: number,
    signal?: AbortSignal
): Promise<Stream[]> {
    try {
        console.log("🎬 [2Embed] Attempting to extract stream...");

        let embedUrl: string;
        if (type === "movie") {
            embedUrl = `https://www.2embed.cc/embed/${imdbId}`;
        } else {
            if (!season || !episode) {
                throw new Error("Season and episode required for series");
            }
            embedUrl = `https://www.2embed.cc/embedtv/${imdbId}&s=${season}&e=${episode}`;
        }

        console.log(`   URL: ${embedUrl}`);

        return [
            {
                quality: "auto",
                url: embedUrl,
                type: "hls",
            },
        ];
    } catch (error: any) {
        console.error("❌ [2Embed] Error:", error.message);
        return [];
    }
}

/**
 * Try all sources with automatic fallback
 * Returns the first successful stream
 */
export async function tryAllSources(
    imdbId: string,
    type: "movie" | "series",
    season?: number,
    episode?: number,
    signal?: AbortSignal
): Promise<Stream[]> {
    if (!imdbId) {
        console.warn("⚠️  No IMDB ID provided, cannot use modern sources");
        return [];
    }

    console.log("\n🔄 Trying all streaming sources...");
    console.log(`   IMDB ID: ${imdbId}`);
    console.log(`   Type: ${type}`);
    if (type === "series") {
        console.log(`   Season: ${season}, Episode: ${episode}`);
    }

    // Define source priority (best to worst)
    const sources = [
        { name: "VidSrc", extractor: vidsrcExtractor },
        { name: "SuperEmbed", extractor: superembedExtractor },
        { name: "VidLink", extractor: vidlinkExtractor },
        { name: "Autoembed", extractor: autoembedExtractor },
        { name: "2Embed", extractor: embed2Extractor },
    ];

    const allStreams: Stream[] = [];

    // Try each source
    for (const source of sources) {
        try {
            const streams = await source.extractor(
                imdbId,
                type,
                season,
                episode,
                signal
            );

            if (streams && streams.length > 0) {
                console.log(`✅ [${source.name}] Success! Found ${streams.length} stream(s)`);
                allStreams.push(...streams);
            } else {
                console.log(`⚠️  [${source.name}] No streams found`);
            }
        } catch (error: any) {
            console.error(`❌ [${source.name}] Failed:`, error.message);
        }
    }

    if (allStreams.length > 0) {
        console.log(`\n✅ Total streams found: ${allStreams.length}`);
    } else {
        console.log("\n⚠️  No streams found from any modern source");
    }

    return allStreams;
}

/**
 * Extract IMDB ID from various formats
 */
export function extractImdbId(text: string): string | null {
    // Match patterns like tt1234567
    const match = text.match(/tt\d{7,8}/i);
    return match ? match[0] : null;
}

/**
 * Parse season and episode from title
 * Matches patterns like: S01E05, Season 1 Episode 5, 1x5, etc.
 */
export function parseSeasonEpisode(title: string): {
    season: number | null;
    episode: number | null;
} {
    // Try S01E05 format
    let match = title.match(/S(\d+)E(\d+)/i);
    if (match) {
        return {
            season: parseInt(match[1], 10),
            episode: parseInt(match[2], 10),
        };
    }

    // Try Season 1 Episode 5 format
    match = title.match(/Season\s+(\d+)\s+Episode\s+(\d+)/i);
    if (match) {
        return {
            season: parseInt(match[1], 10),
            episode: parseInt(match[2], 10),
        };
    }

    // Try 1x5 format
    match = title.match(/(\d+)x(\d+)/);
    if (match) {
        return {
            season: parseInt(match[1], 10),
            episode: parseInt(match[2], 10),
        };
    }

    return { season: null, episode: null };
}
