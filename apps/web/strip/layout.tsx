import { DrawOn } from "@/components/site/draw-on";
import { SoundEffects } from "@/components/strip/sfx";
import { Shell } from "./components/shell";

/* strip, the sideways layout of the home. the index route (src/routes/
   index.tsx) serves it at / for a visitor who chose it, with its own
   stylesheet in place of the classic one; its links to the rest of the
   site are plain anchors, so the two never share a document */

export function StripLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return (
		<>
			<noscript>
				<style>
					{
						".progressive-full{opacity:1!important}.progressive-preview{display:none}"
					}
				</style>
			</noscript>
			<SoundEffects theme="strip">
				<Shell>{children}</Shell>
			</SoundEffects>
			{/* the same markers as the classic layout, drawn on as they arrive */}
			<DrawOn />
		</>
	);
}
