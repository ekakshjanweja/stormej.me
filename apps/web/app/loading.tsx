/* while a page's data loads: four days filling in turn, the site's one
   loading state (packages/design .sj-loader) */
export default function Loading() {
	return (
		<div aria-live="polite" className="sj-state" role="status">
			<span aria-hidden="true" className="sj-loader">
				<span className="sj-sq" />
				<span className="sj-sq" />
				<span className="sj-sq" />
				<span className="sj-sq" />
			</span>
			<span className="sj-meta">loading the green squares</span>
		</div>
	);
}
