"use client";

import { useEffect } from "react";
import { feedback } from "@/lib/feedback";

const PRIMARY = ".btn-solid";

/** a primary button pressed answers with a tick on a device that has them.
    one listener for the site, so every primary button gets it */
export function PressFeedback() {
	useEffect(() => {
		const onClick = (event: MouseEvent) => {
			if (event.target instanceof Element && event.target.closest(PRIMARY)) {
				feedback("press");
			}
		};
		document.addEventListener("click", onClick);
		return () => document.removeEventListener("click", onClick);
	}, []);
	return null;
}
