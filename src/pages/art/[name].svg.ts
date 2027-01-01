import type { APIRoute } from "astro";
import { art } from "../../lib/art";

export const getStaticPaths = () => Object.keys(art).map((name) => ({ params: { name } }));
export const GET: APIRoute = ({ params }) => new Response(art[params.name!](), { headers: { "Content-Type": "image/svg+xml" } });
