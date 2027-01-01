import type { Root, Element } from "hast";

const each = (node: Root | Element, fn: (el: Element, parent: Root | Element) => void) => {
  for (const child of [...node.children]) if (child.type === "element") { fn(child, node); each(child, fn); }
};
const classes = (el: Element) => (Array.isArray(el.properties.className) ? el.properties.className : []);

/** Everything but code and maths, whose characters must stay exactly as written. */
const eachText = (node: Root | Element, fn: (el: Element) => void) => {
  for (const child of [...node.children]) if (child.type === "element" && !["pre", "code", "math"].includes(child.tagName) && !classes(child).includes("katex")) { fn(child); eachText(child, fn); }
};

export const rehypeArticle = () => (tree: Root) => {
  let hasH1 = false;
  each(tree, (el) => { if (el.tagName === "h1") hasH1 = true; });
  // Letters pasted as mathematical italics (𝑛) get the same face as real maths, instead of whatever font the reader has.
  eachText(tree, (el) => {
    el.children = el.children.flatMap((c) => {
      if (c.type !== "text" || !/[\u{1d434}-\u{1d467}]/u.test(c.value)) return [c];
      return c.value.split(/([\u{1d434}-\u{1d467}])/u).filter(Boolean).map((part) => {
        const n = part.codePointAt(0)! - 0x1d434;
        if (n < 0 || n > 51) return { type: "text" as const, value: part };
        const letter = String.fromCharCode(n < 26 ? 65 + n : 71 + n);
        return { type: "element" as const, tagName: "i", properties: { className: /[CEFHIJKMNPTUVWXYZf]/.test(letter) ? ["math", "leans"] : ["math"] }, children: [{ type: "text" as const, value: letter }] };
      });
    });
  });
  // "10^9" becomes a real power. Only after a number, because a^b can also mean XOR.
  eachText(tree, (el) => {
    el.children = el.children.flatMap((c): Element["children"] => c.type !== "text" ? [c] : c.value.split(/(?<=\d)\^(\d+|\p{L})(?![\p{L}\d])/u).map((value, i) =>
      i % 2 ? { type: "element" as const, tagName: "sup", properties: { className: ["power"] }, children: [{ type: "text" as const, value }] } : { type: "text" as const, value }));
  });
  eachText(tree, (el) => {
    // "O(log n)", "n-th", "2-D", "0-indexed" and "base-k" stay in one piece, and "≤" stays with what follows it.
    if (classes(el).includes("keep")) return;
    el.children = el.children.flatMap((c): Element["children"] => c.type !== "text" ? [c] : c.value.replace(/(?<=[≤≥≠≈]) /g, "\u00a0").replace(/(?<=[≤≥≠≈])\u2009/g, "\u202f").split(/((?<![\p{L}\d_-])(?:O\([^()]{1,16}\)|[\p{L}\d_]{1,3}-(?:th|D)|[\p{L}\d]-\p{L}{2,8}|\p{L}{2,6}-[\p{L}\d]{1,2})(?![\p{L}\d-]))/u).map((value, i) =>
      i % 2 ? { type: "element" as const, tagName: "span", properties: { className: ["keep"] }, children: [{ type: "text" as const, value }] } : { type: "text" as const, value }));
  });
  each(tree, (el, parent) => {
    // The page title is the only h1, so a post that uses # for its sections has every heading moved down a level.
    const level = hasH1 && el.properties.id !== "footnote-label" && /^h([1-5])$/.exec(el.tagName);
    if (level) el.tagName = `h${Number(level[1]) + 1}`;
    // Wide tables and equations scroll by themselves. The tabindex lets a keyboard reach them.
    if (el.tagName === "table") {
      const scroll: Element = { type: "element", tagName: "div", properties: { className: ["scroll"], tabIndex: 0, role: "region", ariaLabel: "Table" }, children: [el] };
      parent.children[parent.children.indexOf(el)] = scroll;
    }
    if (classes(el).includes("katex-display")) Object.assign(el.properties, { tabIndex: 0, role: "group", ariaLabel: "Equation" });
    // A picture inside a sentence stays in its line. On its own it is a block.
    if (el.tagName === "img" && parent.children.some((c) => c.type === "text" && c.value.trim())) el.properties.className = [...classes(el), "inline"];
    // Short code stays on one line. Longer code may break, or it would not fit a phone.
    if (el.tagName === "code" && parent.type === "element" && parent.tagName !== "pre" && el.children.length === 1 && el.children[0].type === "text" && el.children[0].value.length <= 20) el.properties.className = [...classes(el), "keep"];
    // A line can break between inline maths and the bracket or comma beside it, or inside "k-th". The wrapper keeps them together.
    if ((classes(el).includes("katex") || classes(el).includes("math")) && !(parent.type === "element" && classes(parent).includes("katex-display"))) {
      const at = parent.children.indexOf(el), before = parent.children[at - 1], next = parent.children[at + 1];
      const start = before?.type === "text" ? /[([]*$/.exec(before.value)![0] : "";
      const end = next?.type === "text" ? /^(?:(?:[,.;:!?)\]—–]+|-\p{L}+)[,.;:!?)]*)?/u.exec(next.value)![0] : "";
      let shown = 0;
      each(el, (part) => { if (!classes(part).includes("katex-mathml") && part.tagName === "span") for (const c of part.children) if (c.type === "text") shown += c.value.trim().length; });
      const long = shown > 16;
      if (!start && !end && long) return;
      if (start && before.type === "text") before.value = before.value.slice(0, -start.length);
      if (end && next.type === "text") next.value = next.value.slice(end.length);
      // a long formula can still break between its parts
      if (long) each(el, (part, whole) => { if (classes(part).includes("base") && part !== whole.children[0]) whole.children.splice(whole.children.indexOf(part), 0, { type: "element", tagName: "wbr", properties: {}, children: [] }); });
      parent.children[at] = { type: "element", tagName: "span", properties: { className: ["keep"] }, children: [{ type: "text", value: start }, el, { type: "text", value: end }] };
    }
  });
};

/** Titles do not break before a dash, after a leading "2)", or inside a problem code like "ABC 398 D". */
export const joinTitle = (text: string) => text.replace(/ (?=[-–—] )|(?<=^\d+[.)]) |(?<=\b[A-Z]{2,4}) (?=\d)|(?<=\d) (?=[A-Z]\b)/g, "\u00a0");
export const rehypeTitleBreaks = () => (tree: Root) => each(tree, (title) => {
  if (/^h[1-6]$/.test(title.tagName)) each({ type: "root", children: [title] }, (el) => { for (const c of el.children) if (c.type === "text") c.value = joinTitle(c.value); });
});
