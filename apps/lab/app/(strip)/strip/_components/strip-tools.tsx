"use client";

import { usePathname } from "next/navigation";
import { LINKS } from "@/lib/profile";
import { EmailPopover } from "./email-popover";
import { ExternalLink } from "./external-link";
import { ThemePicker } from "./theme-picker";

/** what the strip used to keep in its header and its phone menu, set just
    above the colophon on the home: where else to find me (email opens the
    card) and the style picker, in the page's flow. the sound switch is in
    the header, as on stormej.me. a
    lost page ends on the colophon alone */
export function StripTools() {
	const pathname = usePathname();
	if (pathname !== "/strip") {
		return null;
	}
	return (
		<aside aria-label="elsewhere" className="wrap cols s-tools">
			<p className="s-tools-label">elsewhere</p>
			<div className="s-tools-row">
				<p className="s-tools-links">
					<ExternalLink className="ln a-pencil" href={LINKS.github}>
						github
					</ExternalLink>
					<ExternalLink className="ln a-pencil" href={LINKS.linkedin}>
						linkedin
					</ExternalLink>
					<ExternalLink className="ln a-pencil" href={LINKS.instagram}>
						instagram
					</ExternalLink>
					<EmailPopover className="ln a-pencil" />
				</p>
				<ThemePicker />
			</div>
		</aside>
	);
}
