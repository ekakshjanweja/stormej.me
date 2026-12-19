// Every frame of the stormej video as a beat. The music (audio/cues.mjs) reads the same anchors. Ranges are
// [from, to): from inclusive, to exclusive.

export const FPS = 60;
export const BPM = 120;
export const BEAT = (FPS * 60) / BPM; // 30 frames
export const b = (beats: number) => Math.round(beats * BEAT);

export const FRAMES = b(40);
/** The beat drops here: the story's turn, the cut from their app to mine. */
export const DROP = b(12);
/** The end card lands here, on the tonic. */
export const END = b(32);

export const SCENES = {
	end: [END, FRAMES],
	hook: [0, DROP],
	lumen: [DROP, b(24)],
	site: [b(24), END],
} as const;

/** Hard cuts on purpose, for the jump and energy checks. */
export const CUTS = [SCENES.lumen[0], SCENES.site[0], SCENES.end[0]];

export const CAPTIONS = {
	// Set before frame 0, so the first frame anyone sees paused is a whole line.
	bought: { from: -40, text: "I bought a great little light", to: b(2.8) },
	built: { from: b(12.4), text: "So I built my own", to: b(15.2) },
	// Over the drags, while the bytes that carry them cross to the light.
	how: {
		from: b(15.8),
		text: "I reverse engineered the bluetooth",
		to: b(23.2),
	},
	job: { from: b(24.3), text: "This is what I do", to: b(27.6) },
	// Arrives with the first "No lights found", as one beat.
	lost: { from: b(3.2), text: "Its own app could not find it", to: b(11) },
	next: { from: b(28.2), text: "Your idea could be next", to: b(31.2) },
} as const;

// Hook: the app that shipped with the light searches, fails, is asked again and fails again, while the light
// comes closer and closer.
/** The gap between phone and light is measured. */
export const MEASURE = [b(1), b(2.2)] as const;
export const FAIL_1 = b(3);
export const RETRY = b(6);
/** The light shuffles closer while the app searches again: 12 cm to 3. */
export const SCOOT = [b(6.6), b(8.4)] as const;
export const FAIL_2 = b(9);
/** Refused again, it leans against the phone: 3 cm to none. */
export const LEAN = [b(9.8), b(11.2)] as const;

// Lumen: the light is found as the scene lands, then driven from the phone.
export const FOUND = b(12.5);
export const HUE = [b(14.8), b(17.4)] as const;
export const BRIGHT = [b(18.6), b(20.6)] as const;
export const SWEEP = [b(21.8), b(23.2)] as const;

// Site: the hero holds, the page scrolls to the projects, and the pointer takes the empty row at the end of them.
export const SCROLL = [b(26.4), b(28.6)] as const;
export const OPEN = b(31.4);

// End: the tile is struck on the cut, the name sets, the domain types, the opening returns changed.
export const MARK_AT = END;
export const WORD_AT = END + 6;
export const TYPE = END + b(1.5);
export const RETURN = END + b(3.5);

export const STILLS = [
	b(2),
	b(4),
	b(8),
	b(11.4),
	b(13.6),
	b(16.5),
	b(20.4),
	b(23),
	b(25.4),
	b(30),
	b(33),
	b(38),
];
export const THUMBNAIL = b(23) - 2;
