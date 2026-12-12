import { getSearchIndex } from "@/catalog";

// Built once at build time and served as a static file.
export const dynamic = "force-static";

/** Serves the lightweight tool index that the search palette and "Your tools" load on demand. */
export const GET = () => Response.json(getSearchIndex());
