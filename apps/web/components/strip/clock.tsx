"use client";

import { useEffect, useState } from "react";

const TICK_MS = 20_000;

const format = (date: Date) =>
	new Intl.DateTimeFormat("en-GB", {
		hour: "2-digit",
		minute: "2-digit",
		timeZone: "Asia/Kolkata",
	}).format(date);

/** new delhi time, hours and minutes. the server can't know the minute the
    page is read, so it renders just "ist" and the browser fills it in */
export function Clock({ className = "clock" }: { className?: string }) {
	const [time, setTime] = useState<string | null>(null);

	useEffect(() => {
		const tick = () => setTime(format(new Date()));
		tick();
		const id = setInterval(tick, TICK_MS);
		return () => clearInterval(id);
	}, []);

	return (
		<time className={className} suppressHydrationWarning>
			{time ? `${time} ist` : "ist"}
		</time>
	);
}
