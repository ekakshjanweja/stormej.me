/* checks the pre-paint tint gate in both apps (statement 15): it reads
   stormej.tint from storage and sets data-tint on <html> before the first
   paint, leaves warm (no attribute) for anything else, survives blocked
   storage, and is inlined in every root layout.

   bun scripts/check-tint.ts, exits 1 on a failure */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DARK_GATE } from "../apps/lab/lib/theme";
import { TINT_GATE } from "../apps/web/lib/tint";

const ROOT = join(import.meta.dir, "..");

interface Run {
	attrs: Record<string, string>;
	dark: boolean;
}

/** runs a gate against a fake document and storage */
function run(gate: string, stored: Record<string, string> | "blocked"): Run {
	const attrs: Record<string, string> = {};
	let dark = false;
	const document = {
		documentElement: {
			classList: {
				add: () => undefined,
				toggle: (_name: string, on: boolean) => {
					dark = on;
				},
			},
			setAttribute: (name: string, value: string) => {
				attrs[name] = value;
			},
		},
	};
	const localStorage = {
		getItem: (key: string) => {
			if (stored === "blocked") {
				throw new Error("storage blocked");
			}
			return stored[key] ?? null;
		},
	};
	const matchMedia = () => ({ matches: false });
	new Function("document", "localStorage", "matchMedia", gate)(
		document,
		localStorage,
		matchMedia
	);
	return { attrs, dark };
}

const cases: [
	string,
	Record<string, string> | "blocked",
	string | undefined,
][] = [
	["a saved cool", { "stormej.tint": "cool" }, "cool"],
	["a saved neutral", { "stormej.tint": "neutral" }, "neutral"],
	["a saved warm", { "stormej.tint": "warm" }, "warm"],
	["nothing saved", {}, undefined],
	["a stale value", { "stormej.tint": "sage" }, undefined],
	["blocked storage", "blocked", undefined],
];

let failed = 0;
const report = (ok: boolean, name: string) => {
	failed += ok ? 0 : 1;
	console.log(`${ok ? "ok  " : "FAIL"}  ${name}`);
};

for (const [app, gate] of [
	["web", TINT_GATE],
	["lab", DARK_GATE],
] as const) {
	for (const [name, stored, want] of cases) {
		let got: string | undefined;
		try {
			got = run(gate, stored).attrs["data-tint"];
		} catch (error) {
			report(false, `${app}: ${name} threw ${String(error)}`);
			continue;
		}
		report(
			got === want,
			`${app}: ${name} -> data-tint ${got ?? "unset (warm)"}`
		);
	}
}
/* the lab's gate also still sets light and dark */
report(
	run(DARK_GATE, { "stormej.theme": "dark", "stormej.tint": "cool" }).dark,
	"lab: the same gate still sets dark"
);

/* inlined, so it runs before the first paint, in every root layout */
for (const [file, name] of [
	["apps/web/app/layout.tsx", "TINT_GATE"],
	["apps/lab/app/(home)/layout.tsx", "DARK_GATE"],
	["apps/lab/app/(strip)/layout.tsx", "DARK_GATE"],
	["apps/lab/app/global-not-found.tsx", "DARK_GATE"],
] as const) {
	const source = readFileSync(join(ROOT, file), "utf8");
	/* alone, or first in a combined inline script */
	const inlined = new RegExp(
		`dangerouslySetInnerHTML=\\{\\{\\s*__html:\\s*\\\`?\\$?\\{?${name}\\b`
	);
	report(inlined.test(source), `${file} inlines ${name}`);
}

console.log(`${failed === 0 ? "all passed" : `${failed} failed`}`);
process.exit(failed > 0 ? 1 : 0);
