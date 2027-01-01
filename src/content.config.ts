import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const posts = defineCollection({
  loader: glob({ pattern: "*.{md,mdx}", base: "./src/content/posts" }),
  schema: z.object({
    title: z.string().transform((t) => t.replaceAll(" - ", " – ")),
    date: z.coerce.date(),
    description: z.string().optional(),
    /** The cover is generated from the title. Any text here is used instead, to get another one or to keep it when the title changes. */
    cover: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
