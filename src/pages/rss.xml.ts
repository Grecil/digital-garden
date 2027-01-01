import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { describe, getPosts } from "../lib/posts";

export const GET: APIRoute = async ({ site }) =>
  rss({
    title: "Grecil",
    description: "Competitive programming and the things I learn while building software.",
    site: site!,
    items: (await getPosts()).map((post) => ({ title: post.data.title, pubDate: post.data.date, description: describe(post), link: `/writing/${post.id}/` })),
    customData: "<language>en</language>",
  });
