import { getCollection, type CollectionEntry } from "astro:content";

/** Newest first. Drafts show up while you write and are left out of the build. */
export const getPosts = async () =>
  (await getCollection("posts", (p) => import.meta.env.DEV || !p.data.draft)).sort((a, b) => +b.data.date - +a.data.date || a.data.title.localeCompare(b.data.title));

export const formatDate = (d: Date, month: "short" | "long" = "short") => d.toLocaleDateString("en-GB", { day: "numeric", month, year: "numeric", timeZone: "UTC" }).replace("Sept ", "Sep "); // three letters, like the others

/** What search engines and link previews show: the post's own description, or how its first paragraph starts. */
export const describe = ({ data, body = "" }: CollectionEntry<"posts">) => {
  if (data.description) return data.description;
  const first = body.split(/\r?\n\s*\r?\n/).find((block) => /^\s*[\p{L}\p{N}"“'*_[(]/u.test(block) && !/^\s*(import|export|\d+\.|\* )/.test(block));
  const text = first?.replace(/\[\^[^\]]*\]/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`~$]/g, "").replace(/\s+/g, " ").trim();
  return text && text.length > 160 ? `${text.slice(0, 160).replace(/[\s,.;:]*\s\S*$/, "")}…` : text;
};
