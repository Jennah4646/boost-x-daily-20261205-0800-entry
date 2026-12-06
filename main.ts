// Entry program for the make.fun boost-posts bounty (Node 22, standard
// library only, no network). It reads POSTS.json from the repository root,
// validates that it names 1-4 X post addresses, all from one account and
// all different, then writes it unchanged to the output directory and
// exits 0. The posts themselves carry the score: the house reads
// POSTS.json from the repository and each post's reposts, quotes and
// likes from X. Nothing this program writes is scored.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch (err) {
  console.error(`POSTS.json is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}

if (typeof parsed !== 'object' || parsed === null || !Array.isArray((parsed as { posts?: unknown }).posts)) {
  console.error('POSTS.json must be an object with a "posts" array.');
  process.exit(1);
}

const posts = (parsed as { posts: unknown }).posts;
if (posts.length < 1 || posts.length > 4) {
  console.error(`POSTS.json must name 1 to 4 posts, got ${posts.length}.`);
  process.exit(1);
}

const handles = new Set<string>();
for (const p of posts) {
  if (typeof p !== 'string' || !/^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/.test(p)) {
    console.error(`Not an X post address: ${String(p)}`);
    process.exit(1);
  }
  handles.add(p.split('/')[3]);
}
if (handles.size !== 1) {
  console.error('All posts must come from one X account.');
  process.exit(1);
}
if (new Set(posts).size !== posts.length) {
  console.error('Each post address must appear only once.');
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, 'POSTS.json'), raw);
console.log(`Wrote ${posts.length} post(s) from ${[...handles][0]} to ${join(OUTPUT_DIR, 'POSTS.json')}.`);
