import Link from "next/link";
import type { CSSProperties } from "react";
import { Plate, PlateClip, PlateImage } from "@/components/site/plate";
import type { WallEntry, WallTile } from "@/lib/wall";
import { LumenRemote } from "./lumen-remote";

const sum = (tiles: WallTile[]) =>
	tiles.reduce((total, tile) => total + tile.aspect, 0);

/* the live remote and line drawings sit on paper in the light theme, so the
   wall isn't a run of black slabs (see .plate-live, .plate-drawing) */
function plateClass(tile: WallTile) {
	if (tile.kind === "live") {
		return "plate-live";
	}
	if (tile.kind === "image" && tile.drawing) {
		return "plate-drawing";
	}
}

function Tile({ entry, tile }: { entry: WallEntry; tile: WallTile }) {
	const style = { "--a": tile.aspect } as CSSProperties;
	let media: React.ReactNode;
	let status: string | null = null;
	if (tile.kind === "live") {
		media = <LumenRemote />;
		status = "try it";
	} else if (tile.kind === "video") {
		media = <PlateClip label={tile.alt} poster={tile.poster} src={tile.src} />;
		status = "film";
	} else {
		media = <PlateImage alt={tile.alt} src={tile.src} />;
	}
	return (
		<li data-wide-only={tile.wideOnly ? "" : undefined} style={style}>
			<figure className="wall-tile">
				<div className="wall-mat">
					<Plate className={plateClass(tile)}>{media}</Plate>
				</div>
				<figcaption>
					<span className="tile-path">
						{entry.name} / {tile.caption}
					</span>
					{status ? <span className="live">{status}</span> : null}
				</figcaption>
			</figure>
		</li>
	);
}

function Entry({ entry }: { entry: WallEntry }) {
	const style = {
		"--n": entry.tiles.length,
		"--sum": sum(entry.tiles),
	} as CSSProperties;
	return (
		<li className={`wall-entry a-${entry.area}`} style={style}>
			<div className="wall-text">
				<h3 className="wall-name">
					<Link href={entry.href}>
						<span className="ln">{entry.name}</span>
					</Link>
				</h3>
				<span className="tags">
					<span className="tag">{entry.kind}</span>
					{entry.when ? (
						<span className="tag tag-quiet">{entry.when}</span>
					) : null}
				</span>
				<p className="wall-desc">{entry.desc}</p>
			</div>
			<ul className="wall-strip">
				{entry.tiles.map((tile) => (
					<Tile entry={entry} key={tile.caption} tile={tile} />
				))}
			</ul>
		</li>
	);
}

/** the work as pictures: every entry's text sits over its own screens,
    each mounted on a mat that carries the entry's ink, so the pairing reads
    without a pointer; pointing at an entry (or tabbing into it) lights its
    tiles and quiets the rest */
export function Wall({ rows }: { rows: WallEntry[][] }) {
	return (
		<ul className="wall">
			{rows.map((row) => (
				<li key={row.map((entry) => entry.slug).join("+")}>
					<ul className="wall-row">
						{row.map((entry) => (
							<Entry entry={entry} key={entry.slug} />
						))}
					</ul>
				</li>
			))}
		</ul>
	);
}
