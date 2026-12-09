import { SfxControl } from "@/components/sfx";
import { LINKS } from "@/lib/profile";
import { EmailPopover } from "./email-popover";
import { ExternalLink } from "./external-link";

/** what the strip used to keep in its header and its phone menu, set just
    above the colophon: where else to find me (email opens the card), and
    the sound switch */
export function StripTools() {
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
				<SfxControl />
			</div>
		</aside>
	);
}
