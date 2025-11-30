import axios from "axios";
import * as cheerio from "cheerio";
import { Stream } from "./types";

/**
 * Extracts video streams from hubcloud links
 * This handles the final step of extracting actual video URLs from hubcloud pages
 */
export async function hubcloudExtracter(
    link: string,
    signal: AbortSignal
): Promise<Stream[]> {
    try {
        // console.log("🔍 Extracting from hubcloud:", link);

        const headers = {
            "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
            Referer: "https://google.com",
        };

        const response = await axios.get(link, { headers, signal });
        const html = response.data;
        const $ = cheerio.load(html);

        const streams: Stream[] = [];

        // Try to find video sources in various formats
        // Method 1: Look for direct video tags
        $("video source").each((i, elem) => {
            const src = $(elem).attr("src");
            const type = $(elem).attr("type") || "video/mp4";
            if (src) {
                streams.push({
                    quality: "auto",
                    url: src,
                    type: type,
                });
            }
        });

        // Method 2: Look for quality selection buttons/links
        $('a[href*=".mp4"], a[href*=".m3u8"]').each((i, elem) => {
            const href = $(elem).attr("href");
            const text = $(elem).text().trim();
            const quality = text.match(/(\d+p|HD|SD|4K)/i)?.[0] || "unknown";

            if (href && href.startsWith("http")) {
                streams.push({
                    quality: quality,
                    url: href,
                });
            }
        });

        // Method 3: Search for video URLs in script tags
        $("script").each((i, elem) => {
            const scriptContent = $(elem).html() || "";

            // Look for file: "url" patterns
            const fileMatches = scriptContent.match(/file:\s*["']([^"']+)["']/g);
            if (fileMatches) {
                fileMatches.forEach((match) => {
                    const url = match.match(/["']([^"']+)["']/)?.[1];
                    if (url && (url.includes(".mp4") || url.includes(".m3u8"))) {
                        streams.push({
                            quality: "auto",
                            url: url,
                        });
                    }
                });
            }

            // Look for sources array
            const sourcesMatch = scriptContent.match(
                /sources:\s*\[([^\]]+)\]/
            );
            if (sourcesMatch) {
                const sourcesContent = sourcesMatch[1];
                const urlMatches = sourcesContent.match(/["']([^"']+\.(?:mp4|m3u8))["']/g);
                if (urlMatches) {
                    urlMatches.forEach((match) => {
                        const url = match.replace(/["']/g, "");
                        streams.push({
                            quality: "auto",
                            url: url,
                        });
                    });
                }
            }
        });

        // Method 4: Look for download buttons and follow through multi-level intermediate pages
        const downloadButtons = $('a:contains("Download"), button:contains("Download"), a:contains("Server")');
        // console.log(`🔘 Found ${downloadButtons.length} download button(s)`);

        for (let i = 0; i < downloadButtons.length; i++) {
            const elem = downloadButtons[i];
            const href = $(elem).attr("href");
            const text = $(elem).text();
            const quality = text.match(/(\d+p|HD|SD|4K|10Gbps|FSL)/i)?.[0] || "unknown";

            // console.log(`  Button ${i + 1}: "${text.trim()}" → ${href?.substring(0, 60)}...`);

            if (href && href.includes("http")) {
                // Check if this is an intermediate page (gamerxyt, pixel.hubcdn, etc)
                const isIntermediate = href.includes("gamerxyt.com") ||
                    href.includes("pixel.hubcdn") ||
                    href.includes("pixlor-downloads");

                if (isIntermediate) {
                    // console.log(`  ↳ Fetching intermediate page (level 1)...`);
                    try {
                        // Fetch the first intermediate page (e.g., gamerxyt.com)
                        const page1 = await axios.get(href, { headers, signal });
                        const html1 = page1.data;
                        const $page1 = cheerio.load(html1);

                        // Look for download buttons on this page
                        const level1Buttons = $page1('a:contains("Download"), a:contains("Server"), a:contains("10Gbps")');
                        // console.log(`    Found ${level1Buttons.length} download button(s) on level 1`);

                        if (level1Buttons.length > 0) {
                            const level1Href = $page1(level1Buttons[0]).attr("href");
                            const level1Text = $page1(level1Buttons[0]).text().trim();
                            // console.log(`    Level 1 link: "${level1Text}" → ${level1Href?.substring(0, 60)}...`);

                            if (level1Href && level1Href.includes("http")) {
                                // Check if this is ANOTHER intermediate page (pixel.hubcdn.fans)
                                if (level1Href.includes("pixel.hubcdn") || level1Href.includes("pixlor-downloads")) {
                                    // console.log(`    ↳ Fetching intermediate page (level 2)...`);
                                    try {
                                        const page2 = await axios.get(level1Href, { headers, signal });
                                        const html2 = page2.data;
                                        const $page2 = cheerio.load(html2);

                                        // Look for "Download Here" button
                                        const finalButton = $page2('a:contains("Download Here"), a:contains("Download"), a[href*="googleusercontent"]');
                                        // console.log(`      Found ${finalButton.length} download button(s) on level 2`);

                                        if (finalButton.length > 0) {
                                            const finalUrl = $page2(finalButton[0]).attr("href");
                                            if (finalUrl && finalUrl.includes("http")) {
                                                // console.log(`      ✓ FINAL URL: ${finalUrl.substring(0, 80)}...`);
                                                streams.push({
                                                    quality: quality,
                                                    url: finalUrl,
                                                });
                                            } else {
                                                // console.log(`      ⚠️  No valid final URL`);
                                                streams.push({ quality: quality, url: level1Href });
                                            }
                                        } else {
                                            // console.log(`      ⚠️  No Download Here button found`);
                                            streams.push({ quality: quality, url: level1Href });
                                        }
                                    } catch (error: any) {
                                        // console.log(`      ⚠️  Failed level 2:`, error.message);
                                        streams.push({ quality: quality, url: level1Href });
                                    }
                                } else {
                                    // Level 1 link is the final download
                                    // console.log(`    ✓ Level 1 is final download`);
                                    streams.push({ quality: quality, url: level1Href });
                                }
                            } else {
                                // console.log(`    ⚠️  No valid level 1 href`);
                                streams.push({ quality: quality, url: href });
                            }
                        } else {
                            // console.log(`    ⚠️  No buttons on level 1`);
                            streams.push({ quality: quality, url: href });
                        }
                    } catch (error: any) {
                        // console.log(`  ⚠️  Failed level 1:`, error.message);
                        streams.push({ quality: quality, url: href });
                    }
                } else {
                    // Direct link
                    // console.log(`  ✓ Direct link`);
                    streams.push({ quality: quality, url: href });
                }
            }
        }

        if (streams.length === 0) {
            // console.warn("⚠️  No streams found, returning raw link");
            streams.push({
                quality: "direct",
                url: link,
            });
        }

        // Remove duplicates
        const uniqueStreams = streams.filter(
            (stream, index, self) =>
                index === self.findIndex((s) => s.url === stream.url)
        );

        // console.log(`✅ Found ${uniqueStreams.length} stream(s)`);
        return uniqueStreams;
    } catch (error: any) {
        console.error("❌ Hubcloud extraction error:", error.message);
        return [];
    }
}
