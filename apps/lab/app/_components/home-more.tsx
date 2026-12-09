"use client";

import { PORTRAITS } from "@/lib/profile";
import { INTRO_CARD } from "./about-cards";
import { StripArea } from "./area";
import { type FacePhoto, Faces, type Spot } from "./faces";
import { ProjectTabs } from "./project-tabs";
import { SpotifyPanel } from "./spotify";

/* the middle of the home strip: a glance at the numbers and the teams, the
   builds, the reels, the latest notes. each is small until you reach for it */

/* one more face. stacked it sits in the margin under the mark; sideways it
   lands in the open space of the panel. reached for, it says hello */
const BUILDS_FACES: FacePhoto[] = [{ ...PORTRAITS.elevator, card: INTRO_CARD }];
const BUILDS_SPOTS: Spot[] = [
	{ bottom: "14%", left: "4%", size: 4.5, tilt: -6 },
	{ bottom: "24%", left: "8%", size: 4, tilt: 5 },
];

/** the projects, early on the strip, right after the hello */
export function HomeBuilds() {
	return (
		<StripArea
			area="projects"
			aria-labelledby="builds-title"
			className="s-builds"
			label="projects"
			side={
				<Faces
					className="faces-home"
					photos={BUILDS_FACES}
					spots={BUILDS_SPOTS}
				/>
			}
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
