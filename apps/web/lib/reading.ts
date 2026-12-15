const WORDS_PER_MINUTE = 220;

/** minutes to read, never less than one */
export const readingMinutes = (words: number) =>
	Math.max(1, Math.round(words / WORDS_PER_MINUTE));
