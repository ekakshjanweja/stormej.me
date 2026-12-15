/* checks the haptic helper (lib/feedback.ts) in each environment it can
   meet. haptics can only be felt on a real phone; this proves the helper
   asks for the right pattern, and stays still where it should.
   bun apps/web/scripts/check-feedback.ts, exits 1 on a failure */
import assert from "node:assert/strict";
import { type Action, HAPTICS, hapticWith } from "../lib/feedback";

const recorder = () => {
	const calls: unknown[] = [];
	return {
		calls,
		ios: () => {
			calls.push("ios");
		},
		vibrate: (pattern: number | number[]) => {
			calls.push(pattern);
			return true;
		},
	};
};

const checks: [string, () => void][] = [
	[
		"vibrates with the action's pattern where the api exists",
		() => {
			const r = recorder();
			assert.equal(
				hapticWith("copy", { reducedMotion: false, vibrate: r.vibrate }),
				true
			);
			assert.deepEqual(r.calls, [[10, 60, 14]]);
		},
	],
	[
		"keeps every tick between 8 and 15 ms",
		() => {
			for (const pattern of Object.values(HAPTICS)) {
				const pulses = Array.isArray(pattern)
					? pattern.filter((_, index) => index % 2 === 0)
					: [pattern];
				for (const pulse of pulses) {
					assert.ok(pulse >= 8 && pulse <= 15, `${pulse} ms`);
				}
			}
		},
	],
	[
		"does nothing with reduced motion",
		() => {
			const r = recorder();
			const asked = hapticWith("tab", {
				iosTick: r.ios,
				reducedMotion: true,
				vibrate: r.vibrate,
			});
			assert.equal(asked, false);
			assert.deepEqual(r.calls, []);
		},
	],
	[
		"does nothing where neither api exists",
		() => {
			assert.equal(hapticWith("dark", { reducedMotion: false }), false);
		},
	],
	[
		"does nothing for an action without a tick (a keyboard jump)",
		() => {
			const r = recorder();
			const action: Action = "jump";
			assert.equal(
				hapticWith(action, { reducedMotion: false, vibrate: r.vibrate }),
				false
			);
			assert.deepEqual(r.calls, []);
		},
	],
	[
		"ticks the ios switch when there is no vibration api",
		() => {
			const r = recorder();
			assert.equal(
				hapticWith("switch", { iosTick: r.ios, reducedMotion: false }),
				true
			);
			assert.deepEqual(r.calls, ["ios"]);
		},
	],
];

let failed = 0;
for (const [name, check] of checks) {
	try {
		check();
		console.log(`ok    ${name}`);
	} catch (error) {
		failed += 1;
		console.log(`FAIL  ${name}: ${String(error)}`);
	}
}
console.log(`${checks.length - failed} of ${checks.length} passed`);
process.exit(failed > 0 ? 1 : 0);
