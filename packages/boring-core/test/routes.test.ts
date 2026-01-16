import assert from "node:assert";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildRouteManifest, matchRoute } from "../src/routeManifest.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PAGES_DIR = path.join(
  __dirname,
  "..",
  "..",
  "..",
  "examples",
  "basic",
  "pages"
);

const manifest = buildRouteManifest(PAGES_DIR);

const rootMatch = matchRoute(manifest, "/");
assert.ok(rootMatch, "Expected root route to match");
assert.strictEqual(rootMatch?.route.routePath, "/");

const aboutMatch = matchRoute(manifest, "/about");
assert.ok(aboutMatch, "Expected /about to match");
assert.strictEqual(aboutMatch?.route.routePath, "/about");

const postMatch = matchRoute(manifest, "/post/123");
assert.ok(postMatch, "Expected /post/123 to match");
assert.strictEqual(postMatch?.route.routePath, "/post/:id");
assert.strictEqual(postMatch?.params.id, "123");

console.log("boring-core route tests passed");
