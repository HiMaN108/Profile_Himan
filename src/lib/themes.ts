/**
 * Color themes for the comic page. Each theme is just a set of CSS variables
 * applied to <html>; every component reads colors from those variables, so
 * switching a theme repaints the whole site instantly.
 *
 * Token meanings:
 *  background / surface / surfaceStrong — page, cards, subtle fills
 *  foreground / muted                   — body text, secondary text
 *  ink                                  — outlines + hard shadows (always dark)
 *  pop / onPop                          — the big highlight fill (stickers, tape) and text on it
 *  accent                               — red-ish text accent (must read on background)
 *  tint1..4                             — soft card fills; text on them is `foreground`
 */
export type Theme = {
  id: string;
  name: string;
  emoji: string;
  vibe: string;
  dark: boolean;
  /**
   * CSS filter that recolors the Rive cat scene (originally orange) toward this
   * theme. The .riv has no color inputs, so we shift its palette as a whole.
   */
  catFilter: string;
  tokens: {
    background: string;
    surface: string;
    surfaceStrong: string;
    foreground: string;
    muted: string;
    ink: string;
    pop: string;
    onPop: string;
    accent: string;
    tint1: string;
    tint2: string;
    tint3: string;
    tint4: string;
    dot: string;
    green: string;
    amber: string;
    cyan: string;
  };
};

export const themes: Theme[] = [
  {
    id: "classic",
    name: "Classic Comic",
    emoji: "💥",
    vibe: "The original — sunny yellow, bold and loud.",
    dark: false,
    catFilter: "none",
    tokens: {
      background: "#fff8e7", surface: "#ffffff", surfaceStrong: "#fff1c4",
      foreground: "#141414", muted: "#4d4840", ink: "#141414",
      pop: "#ffd23f", onPop: "#141414", accent: "#d62839",
      tint1: "#bde0fe", tint2: "#ffc8dd", tint3: "#caffbf", tint4: "#fff6d6",
      dot: "rgba(20,20,20,0.075)", green: "#0f8a55", amber: "#b86a00", cyan: "#1d6fe0",
    },
  },
  {
    id: "sunset",
    name: "Sunset Strip",
    emoji: "🌅",
    vibe: "Warm peach and tangerine, like a Sunday paper.",
    dark: false,
    catFilter: "hue-rotate(-12deg) saturate(1.15)",
    tokens: {
      background: "#fff1e8", surface: "#fffaf6", surfaceStrong: "#ffe0cc",
      foreground: "#2b1a12", muted: "#6b4b3e", ink: "#2b1a12",
      pop: "#ffa94d", onPop: "#2b1a12", accent: "#c92a2a",
      tint1: "#ffd8a8", tint2: "#ffc9c9", tint3: "#fff3bf", tint4: "#ffe8cc",
      dot: "rgba(43,26,18,0.08)", green: "#2b8a3e", amber: "#a14b00", cyan: "#1864ab",
    },
  },
  {
    id: "ocean",
    name: "Ocean Breeze",
    emoji: "🌊",
    vibe: "Cool mint and sea blue. Calm and fresh.",
    dark: false,
    catFilter: "hue-rotate(150deg) saturate(0.85) brightness(1.05)",
    tokens: {
      background: "#ecfbf8", surface: "#ffffff", surfaceStrong: "#d3f5ef",
      foreground: "#0b2530", muted: "#3e5c66", ink: "#0b2530",
      pop: "#63e6d9", onPop: "#0b2530", accent: "#1864ab",
      tint1: "#c5f6fa", tint2: "#d0ebff", tint3: "#d3f9d8", tint4: "#e3fafc",
      dot: "rgba(11,37,48,0.07)", green: "#2b8a3e", amber: "#a14b00", cyan: "#0b7285",
    },
  },
  {
    id: "bubblegum",
    name: "Bubblegum",
    emoji: "🍬",
    vibe: "Pink and lavender. Playful and sweet.",
    dark: false,
    catFilter: "hue-rotate(-50deg) saturate(0.9) brightness(1.08)",
    tokens: {
      background: "#fff0f7", surface: "#ffffff", surfaceStrong: "#ffd6ea",
      foreground: "#2d0f1f", muted: "#6e3d55", ink: "#2d0f1f",
      pop: "#ff9fd2", onPop: "#2d0f1f", accent: "#c2255c",
      tint1: "#e5dbff", tint2: "#ffdeeb", tint3: "#d0ebff", tint4: "#fff0f6",
      dot: "rgba(45,15,31,0.07)", green: "#2b8a3e", amber: "#a14b00", cyan: "#5f3dc4",
    },
  },
  {
    id: "matcha",
    name: "Matcha",
    emoji: "🍵",
    vibe: "Soft greens. Easy on the eyes for long reads.",
    dark: false,
    catFilter: "hue-rotate(55deg) saturate(0.7) brightness(1.02)",
    tokens: {
      background: "#f4f7ea", surface: "#fffff8", surfaceStrong: "#e3edc8",
      foreground: "#1b2a12", muted: "#4c5c3d", ink: "#1b2a12",
      pop: "#b5e48c", onPop: "#1b2a12", accent: "#2b8a3e",
      tint1: "#d8f5a2", tint2: "#fff3bf", tint3: "#e6fcf5", tint4: "#f4fce3",
      dot: "rgba(27,42,18,0.07)", green: "#2b8a3e", amber: "#8a5a00", cyan: "#0b7285",
    },
  },
  {
    id: "newsprint",
    name: "Newsprint",
    emoji: "📰",
    vibe: "Black and white with a dash of red. Minimal, zero distractions.",
    dark: false,
    catFilter: "grayscale(1) sepia(0.15) contrast(1.05)",
    tokens: {
      background: "#f2efe6", surface: "#fbfaf6", surfaceStrong: "#e6e1d3",
      foreground: "#1a1a1a", muted: "#555048", ink: "#1a1a1a",
      pop: "#ffffff", onPop: "#1a1a1a", accent: "#c92a2a",
      tint1: "#ebe7dc", tint2: "#f7f4ec", tint3: "#e6e1d3", tint4: "#fbfaf6",
      dot: "rgba(0,0,0,0.09)", green: "#2b6a3e", amber: "#7a4a00", cyan: "#1a1a1a",
    },
  },
  {
    id: "noir",
    name: "Noir Night",
    emoji: "🌙",
    vibe: "Dark mode for night owls. Yellow pops on charcoal.",
    dark: true,
    catFilter: "saturate(0.75) brightness(0.72)",
    tokens: {
      background: "#25252a", surface: "#33333a", surfaceStrong: "#42424a",
      foreground: "#f4f4f5", muted: "#b9b9c0", ink: "#08080a",
      pop: "#ffd23f", onPop: "#141414", accent: "#ff6b6b",
      tint1: "#233a5e", tint2: "#5a2342", tint3: "#1e4d36", tint4: "#4a3d14",
      dot: "rgba(255,255,255,0.05)", green: "#51cf66", amber: "#ffc078", cyan: "#74c0fc",
    },
  },
  {
    id: "midnight",
    name: "Midnight Neon",
    emoji: "🌌",
    vibe: "Deep navy with neon cyan. A sci-fi comic at 2 AM.",
    dark: true,
    catFilter: "hue-rotate(205deg) saturate(0.9) brightness(0.75)",
    tokens: {
      background: "#121a35", surface: "#1c2650", surfaceStrong: "#27336a",
      foreground: "#eef1ff", muted: "#aab3dd", ink: "#04061a",
      pop: "#7df9ff", onPop: "#04061a", accent: "#ff7eb6",
      tint1: "#28306e", tint2: "#4a1f52", tint3: "#123f52", tint4: "#30295e",
      dot: "rgba(255,255,255,0.05)", green: "#69db7c", amber: "#ffd43b", cyan: "#7df9ff",
    },
  },
];

export const DEFAULT_THEME = "classic";
export const THEME_STORAGE_KEY = "hm_theme";
export const THEME_EVENT = "theme-change";

/** Map a theme's tokens to the CSS variables the stylesheet uses. */
export function cssVars(t: Theme): Record<string, string> {
  const k = t.tokens;
  return {
    "--background": k.background,
    "--surface": k.surface,
    "--surface-strong": k.surfaceStrong,
    "--foreground": k.foreground,
    "--muted": k.muted,
    "--ink": k.ink,
    "--yellow": k.pop,
    "--on-yellow": k.onPop,
    "--valorant-red": k.accent,
    "--tint-1": k.tint1,
    "--tint-2": k.tint2,
    "--tint-3": k.tint3,
    "--tint-4": k.tint4,
    "--dot": k.dot,
    "--green": k.green,
    "--amber": k.amber,
    "--cyan": k.cyan,
    "--cat-filter": t.catFilter,
  };
}

export function applyTheme(id: string) {
  const t = themes.find((x) => x.id === id) ?? themes[0];
  const root = document.documentElement;
  for (const [name, value] of Object.entries(cssVars(t))) root.style.setProperty(name, value);
  root.style.colorScheme = t.dark ? "dark" : "light";
  root.dataset.theme = t.id;
  return t;
}

/**
 * Inline <head> script: applies the saved theme before first paint so there's
 * no flash of the default colors. New visitors whose OS is in dark mode start
 * on Noir. `?theme=<id>` in the URL previews a theme without saving it.
 */
export const themeBootScript = `(function(){try{
var T=${JSON.stringify(Object.fromEntries(themes.map((t) => [t.id, { v: cssVars(t), d: t.dark }])))};
var id=new URLSearchParams(location.search).get("theme");
if(!T[id])id=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
if(!T[id])id=matchMedia("(prefers-color-scheme: dark)").matches?"noir":${JSON.stringify(DEFAULT_THEME)};
var r=document.documentElement,t=T[id];
for(var k in t.v)r.style.setProperty(k,t.v[k]);
r.style.colorScheme=t.d?"dark":"light";r.dataset.theme=id;
}catch(e){}})();`;
