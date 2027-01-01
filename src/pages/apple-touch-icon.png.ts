import { readFile } from "node:fs/promises";
import type { APIRoute } from "astro";
import sharp from "sharp";

export const GET: APIRoute = async () => new Response(new Uint8Array(await sharp(await readFile("public/favicon.svg"), { density: 405 }).resize(180).png().toBuffer()), { headers: { "Content-Type": "image/png" } });
