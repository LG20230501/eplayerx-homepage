import { Hono } from "hono";
import { cors } from "hono/cors";
import tmdbApp, { tmdbCacheMiddleware } from "../src/tmdb/index.js";
import tvdbApp, { tvdbCacheMiddleware } from "../src/tvdb/index.js";
import ratingsApp, { ratingsCacheMiddleware } from "../src/ratings/index.js";
import homeApp from "../src/home/index.js";

// Minimal entry for Vercel: mounts only the data modules EplayerX needs
// (TMDB proxy, TVDB, ratings, home). The full src/index.ts also mounts
// Blocks/Crawler/Admin, whose .tsx imports Vercel's Node type-stripping
// runtime cannot resolve (ERR_MODULE_NOT_FOUND). Those modules are not
// needed for the EplayerX TMDB API proxy.
//
// Export the fetch-style handler (named `fetch`): Vercel's Node serverless
// runtime ignores a default export that returns a Response, so the
// hono/vercel `handle()` adapter hangs here. `app.fetch` reads
// TMDB_API_TOKEN from process.env, which Vercel provides.
const app = new Hono();

const publicCors = cors({
	origin: "*",
	allowHeaders: ["Content-Type", "Authorization"],
	allowMethods: ["GET", "HEAD", "POST", "OPTIONS"],
	maxAge: 86400,
});

app.use("/tmdb/*", publicCors);
app.use("/tmdb/*", tmdbCacheMiddleware);
app.use("/tvdb/*", publicCors);
app.use("/tvdb/*", tvdbCacheMiddleware);
app.use("/ratings", publicCors);
app.use("/ratings", ratingsCacheMiddleware);
app.use("/home/*", publicCors);

app.get("/", (c) => c.text("EplayerX TMDB API proxy is running."));

app.route("/tmdb", tmdbApp);
app.route("/tvdb", tvdbApp);
app.route("/ratings", ratingsApp);
app.route("/home", homeApp);

export const fetch = (request: Request) => app.fetch(request);
