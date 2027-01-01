import type { APIRoute } from "astro";
import { art } from "../../lib/art";
import { card } from "../../lib/card";
import { cover } from "../../lib/cover";
import { getPosts } from "../../lib/posts";

// longer titles are set smaller, so they stay on the card
const fit = (title: string) => (title.length > 100 ? 48 : title.length > 60 ? 56 : title.length > 34 ? 68 : 80);

export const getStaticPaths = async () => [{ params: { name: "home" }, props: {} }, ...(await getPosts()).map((post) => ({ params: { name: post.id }, props: { post } }))];
export const GET: APIRoute = async ({ props: { post } }) => {
  const png =
    (post && (await card({ title: post.data.title, note: "grecil.in", size: fit(post.data.title), width: 620, art: cover(post.data.cover ?? post.data.title, 420, 630, 7.5), left: 780 }))) ||
    (await card({ title: "Grecil", note: "grecil.in", size: 200, width: 900, art: art["card"](), left: 0 }));
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
