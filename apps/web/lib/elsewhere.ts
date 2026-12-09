import { github, instagram, linkedin, xDotCom } from "./constants/links";

/** where else ekaksh is, and the handle used there */
export const ELSEWHERE = [
	{ handle: "ekakshjanweja", href: github, label: "github" },
	{ handle: "stormej.studio", href: instagram, label: "instagram" },
	{ handle: "ekaksh_janweja", href: xDotCom, label: "x" },
	{ handle: "ekakshjanweja", href: linkedin, label: "linkedin" },
] as const;
