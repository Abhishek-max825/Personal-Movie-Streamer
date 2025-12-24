export const cleanTitle = (rawTitle: string): string => {
    return rawTitle
        .replace(/\s*(\(\d{4}\)|\[.*?\]|\d{3,4}p|WEB-DL|Dual Audio|HEVC|x264|10Bit|HDTC|BluRay|ESub).*$/i, '') // Remove technical jargon
        .replace(/season\s*\d+/i, '') // Remove Season info if present in title for card display (optional, but cleaner)
        .replace(/\./g, ' ') // Replace dots with spaces
        .trim();
};
