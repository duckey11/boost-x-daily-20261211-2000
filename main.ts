// Entry for make.fun's "Boost make.fun's newest posts on X" bounty.
//
// The four quote posts that boost the pool posts live in POSTS.json at the
// repository root. This program copies that file, byte for byte, into the
// output directory the harness names, so the grader reads exactly the list
// committed here. Nothing is fetched, generated, or timestamped: two runs
// over the same commit produce identical output.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const botDir = process.env.MAKEFUN_BOT_DIR
  ? resolve(process.env.MAKEFUN_BOT_DIR)
  : dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR
  ? resolve(process.env.MAKEFUN_OUTPUT_DIR)
  : "/output";

// Keep the raw bytes: re-serializing would risk drifting from the committed file.
const source = readFileSync(join(botDir, "POSTS.json"));

// Fail loudly on a malformed list instead of handing the grader garbage.
const parsed: unknown = JSON.parse(source.toString("utf8"));
const posts =
  parsed !== null && typeof parsed === "object" && "posts" in parsed
    ? (parsed as { posts: unknown }).posts
    : undefined;
if (
  !Array.isArray(posts) ||
  posts.length === 0 ||
  posts.some((post) => typeof post !== "string" || !post.startsWith("https://x.com/"))
) {
  throw new Error("POSTS.json must hold a non-empty posts array of x.com URLs");
}

mkdirSync(outputDir, { recursive: true });
const target = join(outputDir, "POSTS.json");
writeFileSync(target, source);
chmodSync(target, 0o644);

console.log(`wrote ${posts.length} post URLs to ${target}`);
