import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";

export default defineCloudflareConfig({
  incrementalCache: r2IncrementalCache,

  // Serves a cached page before the Next server loads, which is most of the CPU
  // cost of a cold start, on a plan that allows 10 ms. Must be turned off if
  // Partial Prerendering is used. Do not downgrade the adapter with this on:
  // 1.20.2 answered form posts from the cache and sent whole pages for link
  // prefetches.
  enableCacheInterception: true,
});
