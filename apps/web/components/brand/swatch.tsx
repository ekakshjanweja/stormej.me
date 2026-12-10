"use client";

import { type CSSProperties, useEffect, useState } from "react";

/** a colour chip and its value, read from the live token so a palette
    published from the vault shows here as it does everywhere else */
export function Swatch({
	label,
	note,
	token,
}: {
	label: string;
	note?: string;
	/** the custom property, without the leading dashes */
	token: string;
}) {
	const [value, setValue] = useState("");

	useEffect(() => {
		const read = () =>
			setValue(
				getComputedStyle(document.documentElement)
					.getPropertyValue(`--${token}`)
					.trim()
			);
		read();
		// the theme switch swaps the .dark class on <html>
		const watch = new MutationObserver(read);
		watch.observe(document.documentElement, {
			attributeFilter: ["class", "style"],
			attributes: true,
		});
		return () => watch.disconnect();
	}, [token]);

	return (
		<li className="brand-swatch">
			<span
				aria-hidden="true"
				className="brand-swatch-chip"
				style={{ "--swatch": `var(--${token})` } as CSSProperties}
			/>
			<span className="brand-swatch-name">{label}</span>
			<span className="brand-swatch-value">{value || `--${token}`}</span>
			{note ? <span className="brand-swatch-note">{note}</span> : null}
		</li>
	);
}
