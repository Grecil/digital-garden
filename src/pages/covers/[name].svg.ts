import type { APIRoute } from "astro";
import { missing } from "../../lib/art";
import { cover } from "../../lib/cover";
import { getPosts } from "../../lib/posts";

// A wide one for phones, one for beside the title, a small one for lists and a band for the end of a post.
const sizes: Record<"wide" | "plate" | "small" | "band", [w: number, h: number, pitch: number]> = { wide: [720, 240, 6], plate: [384, 336, 6], small: [72, 48, 3], band: [480, 144, 6] };

export const getStaticPaths = async () => {
  const posts = (await getPosts()).flatMap(({ id, data }) => Object.entries(sizes).map(([size, box]) => ({ params: { name: `${id}-${size}` }, props: { svg: cover(data.cover ?? data.title, ...box) } })));
  const page = (name: string, svg: string) => ({ params: { name: `page-${name}` }, props: { svg } });
  return [
    ...posts,
    page("writing-wide", cover("Writing", ...sizes.wide)),
    page("writing-plate", cover("Writing", ...sizes.plate)),
    page("404-wide", missing(720, 240, 288, 24)),
    page("404-plate", missing(384, 336, 168, 72)),
  ];
};
export const GET: APIRoute = ({ props: { svg } }) => new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
