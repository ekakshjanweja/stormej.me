"use client";

import { useEffect } from "react";
import { trackPublicationsListViewed } from "@/lib/analytics";

/** reports that the publications list was opened */
export function PublicationsViewed() {
	useEffect(() => {
		trackPublicationsListViewed();
	}, []);
	return null;
}
