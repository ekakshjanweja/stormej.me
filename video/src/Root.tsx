import { Composition } from "remotion";
import { STORMEJ } from "./stormej/video";

// Every video in the project. Add one line per video folder.
const VIDEOS = [STORMEJ];

export const Root = () => (
	<>
		{VIDEOS.map((v) => (
			<Composition key={v.id} {...v} />
		))}
	</>
);
