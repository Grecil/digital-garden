import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import satori from "satori";
import sharp from "sharp";
import { CREAM, INK } from "./halftone";

const font = async (name: string, weight: 500 | 600, file: string) => ({ name, weight, data: await readFile(createRequire(import.meta.url).resolve(file)) });
const fonts = Promise.all([
  font("sans", 600, "@fontsource/host-grotesk/files/host-grotesk-latin-600-normal.woff"),
  font("mono", 500, "@fontsource/sometype-mono/files/sometype-mono-latin-500-normal.woff"),
  // for the letters the first one lacks: signs like ≤ and capitals like Σ, then small letters like π
  font("signs", 600, "katex/dist/fonts/KaTeX_Main-Bold.woff"),
  font("greek", 600, "katex/dist/fonts/KaTeX_Math-BoldItalic.woff"),
]);
const el = (style: object, children?: unknown) => ({ type: "div", props: { style: { display: "flex", ...style }, children } });

/** The 1200 by 630 picture shown when a page is shared: text on the page grid, over some halftone art. Nothing, if the title is in a script these fonts do not have. */
export async function card({ title, note, size, width, art, left }: { title: string; note: string; size: number; width: number; art: string; left: number }) {
  let unknown = false;
  const text = await satori(
    el({ width: 1200, height: 630, padding: 72, boxSizing: "border-box", flexDirection: "column", justifyContent: "flex-end", color: INK, fontFamily: "sans, signs, greek" }, [
      el({ width, fontSize: size, lineHeight: 1.08, letterSpacing: "-0.035em", textWrap: "balance", wordBreak: "break-word" }, title),
      el({ marginTop: 36, fontFamily: "mono", fontSize: 28 }, note),
    ]) as never,
    { width: 1200, height: 630, fonts: await fonts, loadAdditionalAsset: async () => { unknown = true; return []; } },
  );
  if (unknown) return;
  let grid = "";
  for (let i = 0; i <= 1200; i += 30) grid += `M${i}.5 0V630M0 ${i}.5H1200`;
  const page = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><path fill="${CREAM}" d="M0 0h1200v630H0z"/><path stroke="#F5E1C6" d="${grid}"/></svg>`;
  return sharp(Buffer.from(page)).composite([{ input: Buffer.from(art), left, top: 0 }, { input: Buffer.from(text) }]).png({ palette: true }).toBuffer();
}
