import type { ReactNode } from "react";
import { LabFooter } from "./lab-footer";
import { LabHeader } from "./lab-header";
import { LabThumbs } from "./lab-thumbs";

/** the main site's frame around a lab page: skip link, page-edge tabs,
    header, the page, colophon (apps/web/app/layout.tsx) */
export function LabChrome({ children }: { children: ReactNode }) {
	return (
		<>
			<a className="skip" href="#main-content">
				skip to content
			</a>
			<div className="site">
				<LabHeader />
				{/* fixed to the page edge; after the header in tab order */}
				<LabThumbs />
				<main className="site-main" id="main-content" tabIndex={-1}>
					{children}
				</main>
				<LabFooter />
			</div>
		</>
	);
}
