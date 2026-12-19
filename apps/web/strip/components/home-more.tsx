"use client";

import { StripArea } from "./area";
import { ProjectTabs } from "./project-tabs";
import { SpotifyPanel } from "./spotify";

/* the middle of the home strip: a glance at the numbers and the teams, the
   builds, the reels, the latest notes. each is small until you reach for it */

/** the projects, early on the strip, right after the hello */
export function HomeBuilds() {
	return (
		<StripArea
			area="projects"
			aria-labelledby="builds-title"
			className="s-builds"
			label="projects"
		>
			<h2 className="area-title" id="builds-title">
				side projects, shipped
			</h2>
			<div className="s-builds-body">
				<ProjectTabs />
			</div>
		</StripArea>
	);
}

export function HomeMore() {
	return <SpotifyPanel />;
}
