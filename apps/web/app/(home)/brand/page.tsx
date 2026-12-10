import type { Metadata } from "next";
import { Swatch } from "@/components/brand/swatch";
import { PageHead, PageSection } from "@/components/site/page-head";
import { VideoPlayer } from "@/components/video-player";
import { BRAND_FILES, BRAND_FILM, MARK_GRID, MARK_PATH } from "@/lib/brand";

const description =
	"the stormej mark, its type and colours, a short film, and the files.";

export const metadata: Metadata = {
	alternates: { canonical: "/brand" },
	description,
	openGraph: {
		description,
		title: "brand | stormej",
		type: "website",
		url: "https://www.stormej.me/brand",
	},
	title: "brand",
	twitter: { description, title: "brand | stormej" },
};

/** the sizes the mark is checked at, from favicon to app icon */
const SIZES = [16, 24, 32, 48, 64, 96] as const;

/** grid lines every 4 units, a heavier one every 12 */
const LINES = Array.from({ length: MARK_GRID / 4 + 1 }, (_, i) => i * 4);

const NEUTRALS = [
	{ label: "paper", token: "paper" },
	{ label: "paper 2", token: "paper-2" },
	{ label: "rules", token: "rule" },
	{ label: "quiet ink", token: "ink-3" },
	{ label: "ink", token: "ink" },
] as const;

const TABS = [
	{ label: "sky", note: "work", token: "ink-work" },
	{ label: "lilac", note: "projects", token: "ink-projects" },
	{ label: "lime", note: "blog", token: "ink-blog" },
	{ label: "sun", note: "trove", token: "ink-trove" },
	{ label: "tangerine", note: "about", token: "ink-about" },
] as const;

const TAB_AREAS = ["work", "projects", "blog", "trove", "about"] as const;

function Mark({ size }: { size?: number }) {
	return (
		<svg
			aria-hidden="true"
			className="brand-svg"
			height={size}
			viewBox="4 2 40 44"
			width={size ? (size * 40) / 44 : undefined}
		>
			<path d={MARK_PATH} fill="currentColor" />
		</svg>
	);
}

/** the mark on its 48 unit grid, the two halves' edges marked */
function Construction() {
	return (
		<svg
			aria-label="the mark on its 48 unit grid: a 40 unit tile, cut by the bolt, the right half slipped 4 units down"
			className="brand-grid"
			role="img"
			viewBox={`-2 -2 ${MARK_GRID + 4} ${MARK_GRID + 4}`}
		>
			{LINES.map((at) => (
				<g className={at % 12 === 0 ? "grid-major" : "grid-minor"} key={at}>
					<line x1={at} x2={at} y1={0} y2={MARK_GRID} />
					<line x1={0} x2={MARK_GRID} y1={at} y2={at} />
				</g>
			))}
			<path className="grid-mark" d={MARK_PATH} />
			<rect className="grid-guide" height={40} rx={10} width={40} x={4} y={2} />
			<rect className="grid-guide" height={40} rx={10} width={40} x={4} y={6} />
		</svg>
	);
}

export default function Brand() {
	return (
		<>
			<PageHead
				area="pencil"
				label="brand"
				lede="an app icon struck in two. the gap is the bolt, the storm in stormej, and the halves have slipped."
				note="direction 1 of 6"
				title="the split tile"
			/>

			<PageSection area="pencil" label="the mark" wide>
				<div className="brand-stage">
					<figure className="brand-board">
						<Construction />
						<figcaption className="note">
							48 unit grid · 40 unit tile · 10 unit corner · 4 unit slip
						</figcaption>
					</figure>
					<div className="brand-side">
						<ul aria-label="the mark at small sizes" className="brand-sizes">
							{SIZES.map((size) => (
								<li key={size}>
									<Mark size={size} />
									<span className="note">{size}</span>
								</li>
							))}
						</ul>
						<dl className="ledger">
							<div>
								<dt>stroke at 16px</dt>
								<dd>4.4px, no counters to fill in</dd>
							</div>
							<div>
								<dt>lives in</dt>
								<dd>the favicon, the header, the app icon</dd>
							</div>
						</dl>
					</div>
				</div>
			</PageSection>

			<PageSection area="pencil" label="the lockup" wide>
				<div className="brand-lockups">
					<div className="brand-tile brand-tile-paper">
						<span className="brand-lockup">
							<Mark />
							<span className="wordmark">stormej</span>
						</span>
					</div>
					<div className="brand-tile brand-tile-plate">
						<span className="brand-lockup">
							<Mark />
							<span className="wordmark">stormej</span>
						</span>
					</div>
				</div>
				<ul
					aria-label="the mark on the five tab colours"
					className="brand-icons"
				>
					{TAB_AREAS.map((area) => (
						<li className={`brand-icon a-${area}`} key={area}>
							<Mark />
						</li>
					))}
				</ul>
				<p className="note">
					the wordmark is stormej sans medium, set live as the header sets it.
					on a tab colour the mark takes the dark text ink.
				</p>
			</PageSection>

			<PageSection area="pencil" label="type" wide>
				<ul className="brand-faces">
					<li>
						<p className="brand-face-name note">erode · statements</p>
						<p className="brand-face brand-face-display">
							from flutter intern to founding engineer
						</p>
					</li>
					<li>
						<p className="brand-face-name note">stormej sans · reading</p>
						<p className="brand-face brand-face-body">
							i take products from idea to production. the site's own face:
							inter tight, refitted to measured widths and spacing, open font
							licence.
						</p>
					</li>
					<li>
						<p className="brand-face-name note">fragment mono · labels</p>
						<p className="brand-face brand-face-mono">
							work · projects · blog · trove · about
						</p>
					</li>
				</ul>
			</PageSection>

			<PageSection area="pencil" label="colour" wide>
				<ul aria-label="paper and ink" className="brand-swatches">
					{NEUTRALS.map((swatch) => (
						<Swatch key={swatch.token} {...swatch} />
					))}
				</ul>
				<ul aria-label="the five tab colours" className="brand-swatches">
					{TABS.map((swatch) => (
						<Swatch key={swatch.token} {...swatch} />
					))}
				</ul>
				<p className="note">
					one paper and one ink, and five marker colours, one per tab. the
					colours are fills and strokes behind dark text, never text.
				</p>
			</PageSection>

			<PageSection area="pencil" label="the film" wide>
				<div className="brand-film">
					<VideoPlayer
						aspect="5 / 4"
						poster={BRAND_FILM.poster}
						src={BRAND_FILM.src}
						title="stormej"
					/>
				</div>
				<p className="note">
					20 seconds: a light the stock app can't find, the app i wrote that
					can, and the mark landing at the end. made in remotion, with music
					made in code.
				</p>
			</PageSection>

			<PageSection area="pencil" label="files" wide>
				<dl className="ledger">
					{BRAND_FILES.map(({ files, label }) => (
						<div key={label}>
							<dt>{label}</dt>
							<dd className="brand-files">
								{files.map((file) => (
									<a className="ln" download href={file.href} key={file.href}>
										{file.label}
									</a>
								))}
							</dd>
						</div>
					))}
				</dl>
			</PageSection>
		</>
	);
}
