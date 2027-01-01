import type { ThemeRegistrationRaw } from "shiki";

const color = (name: string, scope: string[], fontStyle?: string) => ({ scope, settings: { foreground: `var(--${name})`, fontStyle } });
const settings = [
  { settings: { foreground: "var(--ink)", background: "var(--tint)" } },
  color("code-keyword", ["keyword", "storage", "constant.language", "variable.language", "support.type.built-in", "entity.name.tag", "punctuation.definition.directive", "meta.preprocessor keyword", "markup.inserted"]),
  color("ink", ["keyword.operator", "storage.modifier.reference", "storage.modifier.pointer", "keyword.operator.word.placeholder"]),
  color("code-keyword", ["keyword.operator.logical.python", "keyword.operator.new", "keyword.operator.expression", "keyword.operator.word"]),
  color("code-string", ["string", "constant.character", "markup.deleted"]),
  color("code-number", ["constant.numeric", "constant.other", "storage.type.number", "storage.type.imaginary.number", "keyword.other.unit", "keyword.other.suffix"]),
  color("code-comment", ["comment", "punctuation.definition.comment"], "italic"),
  // names are bold where they are defined, and plain where they are used
  color("ink", ["entity.name.function", "entity.name.type.class", "entity.name.type.struct", "entity.name.type.interface", "entity.name.type.alias", "entity.name.class"], "bold"),
  color("ink", ["entity.name.function.call", "entity.name.function.member", "entity.name.function.support", "entity.name.function.decorator", "meta.function-call entity.name.function", "meta.function.call entity.name.function", "new.expr entity.name.function"], ""),
];

/** Shiki's colours as CSS variables from global.css, so code follows the light and dark themes. */
export const codeTheme: ThemeRegistrationRaw = { name: "site", type: "light", settings, colors: { "editor.foreground": "var(--ink)", "editor.background": "var(--tint)" } } as ThemeRegistrationRaw;
