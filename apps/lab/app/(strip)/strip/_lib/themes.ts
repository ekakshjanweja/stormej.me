/* the strip's two settings, chosen apart: an ink (one of stormej.me's seven
   area markers, which the strip's swipes, glows and cursor are made of) and
   a type style (erode for the big words, or schibsted grotesk). light and
   dark are the site's own (lib/theme.ts). the inks and faces themselves
   live in packages/design/tokens.css, themes.css and type.css; these are
   their names, in the order the picker lists them */

export const INKS = [
	{ id: "work", name: "work" },
	{ id: "projects", name: "projects" },
	{ id: "blog", name: "blog" },
	{ id: "publication", name: "publication" },
	{ id: "trove", name: "trove" },
	{ id: "watch", name: "watch" },
	{ id: "about", name: "about" },
] as const;

export const TYPES = [
	{ id: "serif", name: "erode" },
	{ id: "grotesk", name: "schibsted" },
] as const;

export type InkId = (typeof INKS)[number]["id"];
export type TypeId = (typeof TYPES)[number]["id"];

export const INK_KEY = "strip:ink";
export const TYPE_KEY = "strip:type";

export const isInk = (value: unknown): value is InkId =>
	INKS.some((ink) => ink.id === value);

export const isType = (value: unknown): value is TypeId =>
	TYPES.some((type) => type.id === value);

/* until someone chooses, every visit opens in the work ink, set in erode */
export const DEFAULT_INK: InkId = "work";
export const DEFAULT_TYPE: TypeId = "serif";

const INK_IDS = JSON.stringify(INKS.map((ink) => ink.id));
const TYPE_IDS = JSON.stringify(TYPES.map((type) => type.id));

/* runs before first paint (inline in the layout), so the page never flashes
   one look and then another. ?ink=blog or ?type=grotesk in the url picks
   one too, and sticks. a saved choice that's no longer offered falls back to
   the default, which is set first so blocked storage still gets it */
export const LOOK_GATE = `var d=document.documentElement;d.dataset.ink="${DEFAULT_INK}";d.dataset.type="${DEFAULT_TYPE}";try{var u=new URLSearchParams(location.search),s=localStorage,ik=${INK_IDS},ty=${TYPE_IDS},q=u.get("ink"),r=u.get("type");if(q&&ik.indexOf(q)>-1){s.setItem("${INK_KEY}",q)}if(r&&ty.indexOf(r)>-1){s.setItem("${TYPE_KEY}",r)}var t=s.getItem("${INK_KEY}"),y=s.getItem("${TYPE_KEY}");if(t&&ik.indexOf(t)>-1){d.dataset.ink=t}if(y&&ty.indexOf(y)>-1){d.dataset.type=y}}catch(e){}`;
