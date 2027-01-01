import { defineConfig } from "astro/config";
import { rehypeHeadingIds, unified } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import remarkMath from "remark-math";
import { remarkAlert } from "remark-github-blockquote-alert";
import rehypeKatex from "rehype-katex";
import { rehypeArticle, rehypeTitleBreaks } from "./src/lib/rehype-article";
import { codeTheme } from "./src/lib/code-theme";

export default defineConfig({
  site: "https://grecil.in",
  // addresses from the old digital garden
  redirects: {
    "/Learnings/Competitive-Programming/1794C---Scoring-Subsequences": "/writing/scoring-subsequences/",
    "/Learnings/Competitive-Programming/Binary-Search-Brilliance-(Editorial)": "/writing/binary-search-brilliance-editorial/",
    "/Learnings/Competitive-Programming/Binary-Search-Brilliance-(Seminar)": "/writing/binary-search-brilliance-seminar/",
    "/Learnings/Competitive-Programming/Ternary-Mask-Dynamic-Programming": "/writing/ternary-mask-dynamic-programming/",
    "/Learnings/Competitive-Programming/Using-Complex-Numbers-for-Grid-Movement-Problems": "/writing/complex-numbers-for-grid-movement/",
  },
  devToolbar: { enabled: false },
  trailingSlash: "always",
  integrations: [mdx(), sitemap()],
  markdown: {
    // unified, because remark and rehype have a plugin for nearly everything
    processor: unified({
      remarkPlugins: [remarkMath, remarkAlert],
      // the ids need the final heading levels, but not the no-break spaces
      rehypePlugins: [rehypeKatex, rehypeArticle, rehypeHeadingIds, rehypeTitleBreaks],
      remarkRehype: { footnoteLabel: "Notes", footnoteLabelProperties: {} },
    }),
    syntaxHighlight: { type: "shiki", excludeLangs: ["mermaid"] },
    // no-break spaces come along when code is pasted from a chat or a web page, and they break it for whoever copies it
    shikiConfig: { theme: codeTheme, transformers: [{
      preprocess: (code) => code.replace(/\u00a0/g, " "),
      pre: (pre) => { Object.assign(pre.properties, { role: "group", ariaLabel: "Code" }); }, // a keyboard can stop here to scroll it
    }] },
  },
});
