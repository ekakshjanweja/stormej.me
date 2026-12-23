import { Image } from "@/components/site/image";
import type { WorkLogoAsset } from "@/lib/types/types";

/** a team's own mark, so the list has something of theirs in it at rest */
export function TeamMark({ logo }: { logo?: WorkLogoAsset }) {
	if (!logo) {
		return null;
	}
	const image = (src: string, className?: string) => (
		<Image alt="" className={className} height={96} src={src} width={96} />
	);
	return (
		<span aria-hidden="true" className="team-mark">
			{typeof logo === "string" ? (
				image(logo)
			) : (
				<>
					{image(logo.light, "only-light")}
					{image(logo.dark, "only-dark")}
				</>
			)}
		</span>
	);
}
