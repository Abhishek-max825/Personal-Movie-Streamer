import { extractSeries } from "./extraction";
import { Info, Link, ProviderContext } from "./types";

const hdbHeaders = {
  Cookie: "xla=s4t",
  Referer: "https://google.com",
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
};
export const getMeta = async function ({
  link,
  providerContext,
}: {
  link: string;
  providerContext: ProviderContext;
}): Promise<Info> {
  try {
    const { axios, cheerio } = providerContext;
    const url = link;
    const res = await axios.get(url, { headers: hdbHeaders });
    const data = res.data;
    const $ = cheerio.load(data);
    const container = $(".page-body");
    const imdbId =
      container
        .find('a[href*="imdb.com/title/tt"]:not([href*="imdb.com/title/tt/"])')
        .attr("href")
        ?.split("/")[4] || "";
    let title = $("h1.page-title .material-text").text().trim();
    if (!title) {
      title = container.find(".entry-title").text().trim();
    }
    if (!title) {
      title = container.find("h1").first().text().trim();
    }
    if (!title) {
      title = container.find("h2").first().text().trim();
    }
    // Fallback to page title if still empty, cleaning up common suffixes
    if (!title) {
      title = $("title").text().replace("– HDHub4u", "").replace("Official", "").trim();
    }

    console.log(`🔎 Debug: Detected Title: "${title}"`);

    // Check both title and URL for series indicators
    let isSeries = title.toLocaleLowerCase().includes("season") ||
      link.toLocaleLowerCase().includes("season") ||
      link.toLocaleLowerCase().includes("series") ||
      title.toLocaleLowerCase().includes("series");

    let extractedSeasons: any[] = [];

    // Fallback: If not detected as series by title/URL, try scanning content
    if (!isSeries) {
      console.log("🕵️‍♀️ Initial check failed, scanning content for episodes...");
      extractedSeasons = extractSeries(container.html() || data);
      if (extractedSeasons.length > 0) {
        console.log(`✅ Content scan found ${extractedSeasons.length} seasons.`);
        isSeries = true;
      }
    }

    const type = isSeries ? "series" : "movie";

    console.log(`🔎 Debug: Determined Type: "${type}"`);

    // Synopsis Extraction Strategy
    let synopsis = $('meta[property="og:description"]').attr("content") ||
      $('meta[name="description"]').attr("content") ||
      "";

    if (!synopsis) {
      synopsis = container
        .find('strong:contains("DESCRIPTION"), strong:contains("SYNOPSIS"), strong:contains("PLOT")')
        .parent()
        .text()
        .replace(/DESCRIPTION:|SYNOPSIS:|PLOT:/i, "")
        .trim();
    }

    // Fallback: Check if description is in a paragraph following a specific header
    if (!synopsis) {
      synopsis = container.find("h3:contains('Storyline')").next("p").text().trim();
    }

    // Clean up
    synopsis = synopsis.trim();
    const image = container.find('img[decoding="async"]').attr("src") || "";
    // Extract Runtime with multiple strategies
    let duration = container
      .find('strong:contains("RunTime")')
      .parent()
      .text()
      .replace("RunTime:", "")
      .replace("Runtime:", "") // Handle case variance
      .trim();

    // Fallback: Regex on full text if selector failed
    if (!duration) {
      const text = container.text();
      const match = text.match(/RunTime:\s*(.*?)(?:\n|$)/i);
      if (match && match[1]) {
        duration = match[1].trim();
      }
    }

    // Default fallbacks if no duration found
    if (!duration) {
      if (type === "series") duration = "45 min"; // Reasonable default for episodes
      else duration = "2h"; // Reasonable default for movies
    }

    // Series Handling
    if (type === "series") {
      console.log("📺 Detected Series content, using season extractor...");
      // Use container html to avoid sidebar/footer links
      // Reuse extracted seasons if we already found them during detection
      const seasons = extractedSeasons.length > 0 ? extractedSeasons : extractSeries(container.html() || data);

      const links: Link[] = [];

      seasons.forEach(season => {
        const seasonLinks: Link["directLinks"] = season.episodes.map((ep: any) => ({
          title: ep.title,
          link: ep.link,
          type: "series"
        }));

        if (seasonLinks.length > 0) {
          links.push({
            title: season.title,
            directLinks: seasonLinks
          });
        }
      });

      return {
        title,
        synopsis,
        image,
        imdbId,
        type,
        linkList: links,
        seasons,
        duration
      };
    }

    // Movie Handling (Legacy/Existing Logic)
    // Links
    const links: Link[] = [];
    const directLink: Link["directLinks"] = [];

    // direct link type
    $('strong:contains("EPiSODE")').map((i: number, element: any) => {
      const epTitle = $(element).parent().parent().text();
      const episodesLink =
        $(element)
          .parent()
          .parent()
          .parent()
          .next()
          .next()
          .find("a")
          .attr("href") ||
        $(element).parent().parent().parent().next().find("a").attr("href");

      if (episodesLink && episodesLink) {
        directLink.push({
          title: epTitle,
          link: episodesLink,
        });
      }
    });

    if (directLink.length === 0) {
      container.find('a:contains("EPiSODE")').map((i: number, element: any) => {
        const epTitle = $(element).text();
        const episodesLink = $(element).attr("href");
        if (episodesLink) {
          directLink.push({
            title: epTitle.toLocaleUpperCase(),
            link: episodesLink,
          });
        }
      });
    }
    if (directLink.length > 0) {
      links.push({
        title: title,
        directLinks: directLink,
      });
    }
    if (directLink.length === 0) {
      container
        .find(
          'a:contains("480"),a:contains("720"),a:contains("1080"),a:contains("2160"),a:contains("4K")'
        )
        .map((i: number, element: any) => {
          const quality =
            $(element)
              .text()
              .match(/\b(480p|720p|1080p|2160p)\b/i)?.[0] || "";
          const movieLinks = $(element).attr("href");
          const title = $(element).text();
          if (movieLinks) {
            links.push({
              directLinks: [
                { link: movieLinks, title: "Movie", type: "movie" },
              ],
              quality: quality,
              title: title,
            });
          }
        });
    }

    // console.log('drive meta', title, synopsis, image, imdbId, type, links);
    return {
      title,
      synopsis,
      image,
      imdbId,
      type,
      linkList: links,
      duration
    };
  } catch (err) {
    console.error(err);
    return {
      title: "",
      synopsis: "",
      image: "",
      imdbId: "",
      type: "movie",
      linkList: [],
    };
  }
};
