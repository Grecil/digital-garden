# grecil.in

My blog and home page. It is built with [Astro](https://astro.build) and [Bun](https://bun.sh).

## Run it

```sh
bun install
bun run dev      # http://localhost:4321, drafts included
bun run build    # writes the site to dist/
bun run preview  # serves dist/
bun run check    # checks the types
```

The build warns that some `/art/*.svg` files didn't resolve. That is expected, because the same build draws them a moment later.

Posts are cached. After changing a Markdown plugin or `src/lib/rehype-article.ts`, delete `.astro/data-store.json` and `node_modules/.astro`, then start again.

## Write a post

Add a Markdown file to `src/content/posts/`. Its file name becomes the address, so `my-post.md` is published at `/writing/my-post/`.

```md
---
title: My post
date: 2026-01-31
---

The text starts here.
```

These lines are optional:

- `description` is the summary shown by search engines and link previews. Without it, they show the start of the first paragraph.
- `cover` changes the drawing at the top. It is generated from the title, so every post gets its own and you never have to make one. If you don't like it, write any word here and the drawing is made from that instead. If you change the title later, put the old one here to keep the drawing.
- `draft: true` keeps the post out of the published site.

Posts can use tables, footnotes, task lists, highlighted code, LaTeX between `$` signs, Mermaid in a `mermaid` code block, and GitHub alerts such as `> [!NOTE]`. For components, name the file `.mdx`, and restart `bun run dev` if a new one shows an error. A line such as `accTitle: How a query runs` inside a diagram names it for screen readers. `src/content/posts/kitchen-sink.md` is a draft with one of everything.

Keep pictures next to the post and write `![What it shows](./picture.png)`. The build makes them smaller for you. A line in italics right below a picture becomes its caption.

## Change it

- `src/pages/index.astro` has the introduction, links, contest ratings and projects.
- `src/styles/global.css` has the colours, fonts and layout, and `article.css` has the look of a post.
- `src/lib/cover.ts` generates the cover of each post, and `src/lib/art.ts` draws every other halftone. Both run during the build.
