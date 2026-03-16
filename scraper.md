```JavaScript
import { Window } from "happy-dom";
import fetch from "node-fetch";
import type { HeadersInit } from "node-fetch";
import { HttpsProxyAgent } from "https-proxy-agent";
import { Database } from "bun:sqlite"; // Import bun:sqlite

// Configuration
const config = {
  startUrls: ["https://www.examplevideos.com/new/1/"], // Replace with actual target
  baseUrl: "https://www.examplevideos.com", // Replace with actual target
  maxRetries: 3,
  retryDelay: 5000, // 5 seconds
  timeout: 60000, // 60 seconds
  queueFilePath: "./config/queue.json",
  crawledFilePath: "./config/crawled.json",
  // moviesFilePath: "./config/movies.json", // No longer primary storage
  dbFilePath: "./scraped_data.sqlite", // Path for the SQLite database
  proxyFilePath: "./config/proxies.txt",
  userAgentFilePath: "./config/userAgents.txt",
};

// --- Interface for Movie Data (Good Practice) ---
interface MovieData {
  title: string | null;
  videoUrlLow: string | null;
  videoUrlHigh: string | null;
  videoUrlHls: string | null;
  thumbnailUrl: string | null;
  uploaderName: string | null;
  videoQuality: string | null;
  performers: string[]; // Stored as JSON string in DB
  tags: string[]; // Stored as JSON string in DB
  duration: string | null;
  views: string | null;
  comments: string | null;
  sourceUrl: string; // Add the source URL for reference
}

let queue = new Set<string>();
let crawled = new Set<string>();
// let movies = []; // No longer storing all movies in memory

// --- Database Initialization ---
let db: Database;
try {
  db = new Database(config.dbFilePath);
  console.log(`Opened/Created database at ${config.dbFilePath}`);
  // --- Create Table if it doesn't exist ---
  // Storing arrays (performers, tags) as JSON strings
  db.run(`
        CREATE TABLE IF NOT EXISTS movies (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            videoUrlLow TEXT UNIQUE, -- Added UNIQUE constraint to avoid duplicates based on a URL
            videoUrlHigh TEXT,
            videoUrlHls TEXT,
            thumbnailUrl TEXT,
            uploaderName TEXT,
            videoQuality TEXT,
            performers TEXT, -- Will store JSON stringified array
            tags TEXT,       -- Will store JSON stringified array
            duration TEXT,
            views TEXT,
            comments TEXT,
            sourceUrl TEXT UNIQUE, -- Added source URL and UNIQUE constraint
            scrapedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `);
  console.log("Ensured 'movies' table exists.");

  // Optional: Create indexes for faster lookups if needed later
  db.run(`CREATE INDEX IF NOT EXISTS idx_movie_title ON movies(title);`);
  db.run(
    `CREATE INDEX IF NOT EXISTS idx_movie_uploader ON movies(uploaderName);`,
  );
} catch (error) {
  console.error("Failed to initialize database:", error);
  process.exit(1); // Exit if DB can't be initialized
}

// Helper functions
const loadState = async () => {
  try {
    const queueData = await Bun.file(config.queueFilePath).text();
    // Ensure loaded data is an array of strings
    const parsedQueue = JSON.parse(queueData);
    if (
      Array.isArray(parsedQueue) &&
      parsedQueue.every((item) => typeof item === "string")
    ) {
      queue = new Set(parsedQueue);
    } else {
      console.warn("Invalid queue data found, starting fresh.");
      queue = new Set();
    }

    const crawledData = await Bun.file(config.crawledFilePath).text();
    // Ensure loaded data is an array of strings
    const parsedCrawled = JSON.parse(crawledData);
    if (
      Array.isArray(parsedCrawled) &&
      parsedCrawled.every((item) => typeof item === "string")
    ) {
      crawled = new Set(parsedCrawled);
    } else {
      console.warn("Invalid crawled data found, starting fresh.");
      crawled = new Set();
    }
    console.log(
      `Loaded state: ${queue.size} URLs in queue, ${crawled.size} URLs crawled.`,
    );
  } catch (error: any) {
    // If files don't exist or are empty, it's fine, start fresh
    if (error.code !== "ENOENT" && !(error instanceof SyntaxError)) {
      console.warn(`Failed to load state: ${error.message}`);
    } else {
      console.log("State files not found or empty, starting fresh.");
    }
    // Ensure sets are initialized even if loading fails
    queue = queue || new Set();
    crawled = crawled || new Set();
  }
};

const saveState = async () => {
  try {
    await Bun.write(config.queueFilePath, JSON.stringify(Array.from(queue)));
    await Bun.write(
      config.crawledFilePath,
      JSON.stringify(Array.from(crawled)),
    );
  } catch (error: any) {
    console.error(`Failed to save state: ${error.message}`);
  }
};

const clearState = async () => {
  queue = new Set();
  crawled = new Set();
  try {
    await Bun.write(config.queueFilePath, JSON.stringify([]));
    await Bun.write(config.crawledFilePath, JSON.stringify([]));
    console.log("Cleared state files.");
    // Optionally clear the database table too
    // db.run(`DELETE FROM movies;`);
    // console.log("Cleared 'movies' table in database.");
  } catch (error: any) {
    console.error(`Failed to clear state files: ${error.message}`);
  }
};

// Function to load proxies from file
const loadProxies = async (): Promise<string[]> => {
  try {
    const proxyData = await Bun.file(config.proxyFilePath).text();
    const proxies = proxyData
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    console.log(`Loaded ${proxies.length} proxies.`);
    return proxies;
  } catch (error: any) {
    if (error.code === "ENOENT") {
      console.warn(
        `Proxy file not found at ${config.proxyFilePath}. Proceeding without proxies.`,
      );
      return [];
    }
    console.error(`Error loading proxies: ${error.message}`);
    return []; // Return empty array on other errors
  }
};

// Function to load user agents from file
const loadUserAgents = async (): Promise<string[]> => {
  try {
    const userAgentData = await Bun.file(config.userAgentFilePath).text();
    const userAgents = userAgentData
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    console.log(`Loaded ${userAgents.length} user agents.`);
    return userAgents;
  } catch (error: any) {
    if (error.code === "ENOENT") {
      console.warn(
        `User agent file not found at ${config.userAgentFilePath}. Using default fetch agent.`,
      );
      return [];
    }
    console.error(`Error loading user agents: ${error.message}`);
    return []; // Return empty array on other errors
  }
};

// Function to get a random element from an array
const getRandomElement = <T>(array: Array<T>): T | undefined => {
  if (array.length === 0) return undefined;
  return array[Math.floor(Math.random() * array.length)];
};

// Load proxies and user agents
const proxies = await loadProxies();
const userAgents = await loadUserAgents();

// Function to fetch HTML using a random proxy and user agent
const fetchData = async (url: string): Promise<string> => {
  // Select a random proxy and user agent
  const proxy = proxies.length > 0 ? getRandomElement(proxies) : undefined;
  const userAgent =
    userAgents.length > 0 ? getRandomElement(userAgents) : undefined;

  const headers: HeadersInit = {};
  if (userAgent) {
    headers["User-Agent"] = userAgent;
  }

  let agent: HttpsProxyAgent<string> | undefined = undefined;
  if (proxy && Bun.env.PROXY_USERNAME && Bun.env.PROXY_PASSWORD) {
    try {
      const proxyUrl = `http://${Bun.env.PROXY_USERNAME}:${Bun.env.PROXY_PASSWORD}@${proxy}`;
      agent = new HttpsProxyAgent(proxyUrl);
      // console.log(`Using proxy: ${proxy}`); // Optional: for debugging
    } catch (e: any) {
      console.warn(`Failed to create proxy agent for ${proxy}: ${e.message}`);
    }
  } else if (proxy) {
    console.warn(
      `Proxy ${proxy} selected, but PROXY_USERNAME or PROXY_PASSWORD environment variables are not set. Fetching without auth.`,
    );
    try {
      const proxyUrl = `http://${proxy}`; // Attempt without auth
      agent = new HttpsProxyAgent(proxyUrl);
    } catch (e: any) {
      console.warn(
        `Failed to create proxy agent for ${proxy} (no auth): ${e.message}`,
      );
    }
  }

  // Fetch request
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), config.timeout);

  try {
    const response = await fetch(url, {
      method: "GET",
      headers,
      agent, // Use the proxy agent if available
      signal: controller.signal, // Add timeout signal
    });

    clearTimeout(timeoutId); // Clear timeout if fetch completes

    if (!response.ok) {
      throw new Error(
        `HTTP error! status: ${response.status} ${response.statusText} for ${url}`,
      );
    }

    // Return the fetched HTML
    return await response.text();
  } catch (error: any) {
    clearTimeout(timeoutId); // Clear timeout if fetch fails
    // console.error(`Error fetching data from ${url}: ${error.message}`); // Covered by retryOperation logging
    throw error; // Re-throw for retry logic
  }
};

// --- Prepare SQLite Insert Statement ---
const insertStmt = db.prepare(`
    INSERT INTO movies (
        title, videoUrlLow, videoUrlHigh, videoUrlHls, thumbnailUrl,
        uploaderName, videoQuality, performers, tags, duration,
        views, comments, sourceUrl
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(sourceUrl) DO NOTHING; -- Ignore if the source URL already exists
`);

const saveMovieToDb = (movie: MovieData) => {
  try {
    const result = insertStmt.run(
      movie.title,
      movie.videoUrlLow,
      movie.videoUrlHigh,
      movie.videoUrlHls,
      movie.thumbnailUrl,
      movie.uploaderName,
      movie.videoQuality,
      JSON.stringify(movie.performers), // Store array as JSON string
      JSON.stringify(movie.tags), // Store array as JSON string
      movie.duration,
      movie.views,
      movie.comments,
      movie.sourceUrl,
    );
    // result.changes > 0 means a row was actually inserted (not ignored by ON CONFLICT)
    return result.changes > 0;
  } catch (error: any) {
    // Handle potential constraint errors or other DB issues
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      console.warn(
        `Movie with source URL ${movie.sourceUrl} or videoUrlLow ${movie.videoUrlLow} already exists. Skipping.`,
      );
      // Mark as crawled even if saving failed due to uniqueness, as we processed it.
      crawled.add(movie.sourceUrl);
      queue.delete(movie.sourceUrl);
    } else {
      console.error(
        `Failed to save movie "${movie.title}" to DB: ${error.message}`,
      );
    }
    return false; // Indicate saving failed or was skipped
  }
};

const scrapeMoviePage = async (url: string): Promise<MovieData | null> => {
  try {
    const html = await fetchData(url);
    const window = new Window();
    window.SyntaxError = SyntaxError;
    // window.happyDOM.settings.disableJavaScriptEvaluation = true; // Optional: might speed up if JS isn't needed for data
    // window.happyDOM.settings.disableCSSFileLoading = true;
    // window.happyDOM.settings.disableImageLoading = true;
    window.document.write(html); // Use happy-dom to parse

    // Helper function to safely extract text content
    const getText = (selector: string): string | null =>
      window.document.querySelector(selector)?.textContent?.trim() || null;
    // Helper function to safely extract attribute
    const getAttr = (selector: string, attribute: string): string | null =>
      window.document.querySelector(selector)?.getAttribute(attribute) || null;
    // Helper function to match text content within a script/element
    const matchText = (selector: string, regex: RegExp): string | null => {
      const content = window.document.querySelector(selector)?.textContent;
      return content?.match(regex)?.[1] || null;
    };

    const movie: MovieData = {
      title: window.document.title.split("-")[0].trim() || null, // More robust title extraction needed if pattern varies
      videoUrlLow: matchText(
        "#video-player-bg",
        /html5player\.setVideoUrlLow\('([^']+)'\);/,
      ),
      videoUrlHigh: matchText(
        "#video-player-bg",
        /html5player\.setVideoUrlHigh\('([^']+)'\);/,
      ),
      videoUrlHls: matchText(
        "#video-player-bg",
        /html5player\.setVideoHLS\('([^']+)'\);/,
      ),
      thumbnailUrl: matchText(
        "#video-player-bg",
        /html5player\.setThumbUrl169\('([^']+)'\);/,
      ),
      uploaderName: matchText(
        "#video-player-bg",
        /html5player\.setUploaderName\('([^']+)'\);/,
      ),
      videoQuality: getText(".video-hd-mark"),
      performers: Array.from(
        window.document.querySelectorAll(".video-metadata > ul li.model a"), // Target the 'a' tag directly
      )
        .map((a) => a.getAttribute("href")?.split("/")[4] || "unknown") // Extract part of the href
        .filter((p) => p !== "unknown"), // Filter out cases where href was missing or malformed
      tags: Array.from(window.document.querySelectorAll(".is-keyword"))
        .map((el) => el?.textContent?.trim() || "")
        .filter(Boolean), // Remove empty strings
      duration: getText(".duration"),
      views: getText("#v-views .mobile-hide"),
      comments: getText(".comments .badge"),
      sourceUrl: url, // Include the source URL
    };

    // Add related performer URLs to the queue
    // const performersUrls = Array.from(
    //   window.document.querySelectorAll(".video-metadata > ul li.model a"),
    // ).map((a) => a.getAttribute("href"));

    // performersUrls.forEach((pUrl) => {
    //   if (pUrl && !pUrl.startsWith("http")) {
    //     // Ensure it's a relative URL
    //     const fullUrl = `${config.baseUrl}${pUrl}`;
    //     if (!crawled.has(fullUrl)) {
    //       queue.add(fullUrl);
    //     }
    //   } else if (pUrl) {
    //     // Handle absolute URLs if necessary, maybe check if they are within baseUrl scope
    //     if (pUrl.startsWith(config.baseUrl) && !crawled.has(pUrl)) {
    //       queue.add(pUrl);
    //     }
    //   }
    // });

    // Clean up window to free memory
    window.close();

    return movie;
  } catch (error: any) {
    console.warn(`Error while scraping movie page ${url}: ${error.message}`);
    // Don't add to crawled here, let retry handle it
    return null;
  }
};

const scrapePage = async (url: string) => {
  try {
    const html = await fetchData(url);
    const window = new Window();
    window.SyntaxError = SyntaxError;
    // window.happyDOM.settings.disableJavaScriptEvaluation = true;
    // window.happyDOM.settings.disableCSSFileLoading = true;
    // window.happyDOM.settings.disableImageLoading = true;
    window.document.write(html);

    // Find movie links
    const movieLinks = Array.from(
      window.document.querySelectorAll(".thumb-block .thumb a"), // Adjust selector based on actual site structure
    ).map((a) => a.getAttribute("href") || "");

    movieLinks.forEach((link) => {
      if (link) {
        const fullUrl = link.startsWith("http")
          ? link
          : `${config.baseUrl}${link}`;
        if (
          fullUrl.startsWith(config.baseUrl) &&
          !crawled.has(fullUrl) &&
          !queue.has(fullUrl)
        ) {
          // Check queue too
          // console.log(`Adding movie link to queue: ${fullUrl}`); // Debug log
          queue.add(fullUrl);
        }
      }
    });

    // Find next page link
    const nextPageLink = window.document
      .querySelector(".pagination ul .next-page") // Adjust selector
      ?.getAttribute("href");

    if (nextPageLink) {
      const fullNextPageUrl = nextPageLink.startsWith("http")
        ? nextPageLink
        : `${config.baseUrl}${nextPageLink}`;
      if (
        fullNextPageUrl.startsWith(config.baseUrl) &&
        !crawled.has(fullNextPageUrl) &&
        !queue.has(fullNextPageUrl)
      ) {
        // Check queue too
        // console.log(`Adding next page to queue: ${fullNextPageUrl}`); // Debug log
        queue.add(fullNextPageUrl);
      }
    }

    // Clean up window
    window.close();

    // Mark this page as crawled *after* successfully processing it
    crawled.add(url);
  } catch (error: any) {
    console.warn(`Error scraping list/category page ${url}: ${error.message}`);
    // Don't add to crawled here, let retry handle it
    throw error; // Re-throw for retry logic
  }
};

// Retry logic remains the same
const retryOperation = async <T>(
  operation: () => Promise<T>, // Explicitly type the operation
  maxRetries: number,
  delay: number,
  url: string, // Pass URL for logging
): Promise<T> => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (error: any) {
      if (i === maxRetries - 1) {
        console.error(
          `Operation for ${url} failed after ${maxRetries} attempts: ${error.message}`,
        );
        throw error; // Throw the final error out
      }
      const waitTime = delay * Math.pow(2, i); // Exponential backoff
      console.warn(
        `Operation for ${url} failed (Attempt ${i + 1}/${maxRetries}). Retrying in ${waitTime / 1000}s... Error: ${error.message}`,
      );
      // console.warn(error.stack); // Optional: log stack trace for more detail
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
  }
  // This part should theoretically not be reached due to the throw in the loop, but satisfies TypeScript
  throw new Error(
    `Operation failed after ${maxRetries} retries for URL: ${url}. This should not happen.`,
  );
};

const main = async () => {
  let savedCount = 0;
  let failedDbSaves = 0;
  let processedCount = 0; // Count processed URLs

  // Graceful shutdown handler
  const gracefulShutdown = async (signal: string) => {
    console.log(`\nReceived ${signal}. Shutting down gracefully...`);
    console.log(`Processed ${processedCount} URLs in this session.`);
    console.log(`Saved ${savedCount} new movies to DB in this session.`);
    console.log(`URLs remaining in queue: ${queue.size}`);
    await saveState();
    console.log("Saved current queue and crawled state.");
    if (db) {
      db.close();
      console.log("Database connection closed.");
    }
    process.exit(0);
  };

  process.on("SIGINT", () => gracefulShutdown("SIGINT")); // Ctrl+C
  process.on("SIGTERM", () => gracefulShutdown("SIGTERM")); // Termination signal

  // --- Main Logic ---
  if (process.env.CLEAN === "true") {
    console.log("CLEAN environment variable set to true. Clearing state...");
    await clearState();
    // Decide if CLEAN should also clear the DB table
    // db.run(`DELETE FROM movies;`);
    // console.log("Cleared 'movies' table in database.");
  }

  await loadState();

  if (queue.size === 0 && crawled.size === 0) {
    // Only add startUrls if queue AND crawled are empty
    console.log(
      "Queue and crawled sets are empty. Initializing queue with startUrls.",
    );
    config.startUrls.forEach((startUrl) => queue.add(startUrl));
    await saveState(); // Save initial state
  } else if (queue.size === 0 && crawled.size > 0) {
    console.log(
      "Queue is empty, but crawled URLs exist. Scraping complete or starting from previously finished state.",
    );
  }

  console.log(`Starting crawl with ${queue.size} URLs in queue...`);

  while (queue.size > 0) {
    // Get the next URL from the queue
    const url = queue.values().next().value;
    queue.delete(url); // Remove from queue immediately

    if (crawled.has(url)) {
      // console.log(`Skipping already crawled URL: ${url}`); // Can be noisy
      continue; // Skip if already crawled
    }

    console.log(
      `Processing [${processedCount + 1}] (${queue.size} left): ${url}`,
    );

    try {
      if (url.includes("/video")) {
        // Basic check, refine if needed
        const movie = await retryOperation(
          () => scrapeMoviePage(url),
          config.maxRetries,
          config.retryDelay,
          url,
        );
        if (movie) {
          const saved = saveMovieToDb(movie); // Save to SQLite DB
          if (saved) {
            savedCount++;
            console.log(
              `[${processedCount + 1}] Saved movie: ${movie.title?.substring(0, 50)}... (Total saved: ${savedCount})`,
            );
            // Log periodically
            // if (savedCount % 10 === 0) {
            //     console.log(`Saved ${savedCount} movies to database so far.`);
            // }
          } else {
            failedDbSaves++;
            // Logging is handled within saveMovieToDb for constraint errors etc.
          }
          crawled.add(url); // Mark as crawled after successful processing/saving attempt
        } else {
          console.warn(
            `[${processedCount + 1}] Movie scraping returned null for ${url}. It might be added back to queue if retry logic allows, or marked crawled on final failure.`,
          );
          // If retryOperation threw an error, it won't reach here. If it returned null without error,
          // it implies a scraping logic issue (e.g., page structure changed). Mark as crawled to avoid infinite loops.
          crawled.add(url);
        }
      } else {
        // Assumed to be a list/category/performer page
        await retryOperation(
          () => scrapePage(url),
          config.maxRetries,
          config.retryDelay,
          url,
        );
        // scrapePage adds the URL to crawled internally upon success
        console.log(
          `[${processedCount + 1}] Scraped list/category page: ${url}`,
        );
      }
      processedCount++; // Increment only on success (or final failure after retries handled internally)
    } catch (error: any) {
      // This catch block now primarily catches errors thrown *after* retries failed
      console.error(
        `[${processedCount + 1}] Failed to process ${url} permanently after ${config.maxRetries} retries: ${error.message}`,
      );
      // Mark as crawled even if failed permanently to prevent retrying indefinitely in future runs
      crawled.add(url);
    }

    // Save state periodically or after each URL
    if (processedCount % 5 === 0) {
      // Save state every 5 processed URLs
      await saveState();
    }

    // Optional delay between requests to be polite to the server
    // await new Promise(resolve => setTimeout(resolve, 1000)); // 1 second delay
  }

  // --- End of Crawl ---
  console.log("\n--------------------");
  console.log("Scraping queue finished.");
  console.log(`Processed ${processedCount} URLs in this session.`);
  console.log(`Saved ${savedCount} new movies to DB in this session.`);
  if (failedDbSaves > 0) {
    console.log(
      `Skipped/Failed to save ${failedDbSaves} movies (duplicates or DB errors).`,
    );
  }
  console.log(`Total URLs in crawled set: ${crawled.size}`);
  await saveState(); // Final state save
  db.close(); // Close the database connection
  console.log("Database connection closed.");
  console.log("--------------------");
};

main().catch((error: any) => {
  console.error(`Unhandled error in main execution: ${error.message}`);
  console.error(error.stack);
  // Attempt to save state and close DB on unhandled error
  saveState().finally(() => {
    if (db) {
      db.close();
      console.log("Database connection closed due to error.");
    }
    process.exit(1);
  });
});
```
