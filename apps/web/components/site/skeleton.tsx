/** the shape of a page while it loads: pencil strokes where the title and
    rows will be. it draws slowly unless motion is reduced */
export function Skeleton({ rows = 4 }: { rows?: number }) {
	return (
		<div aria-busy="true" aria-live="polite" className="wrap cols page-head">
			<div className="area-side">
				<div className="skeleton">
					<span className="skeleton-bar short" />
				</div>
			</div>
			<div className="area-body">
				<p className="sr-only">loading</p>
				<div className="skeleton">
					<span className="skeleton-bar title" />
					<span className="skeleton-bar wide" />
					{Array.from({ length: rows }, (_, index) => (
						<span
							className={
								index % 2 === 0 ? "skeleton-bar mid" : "skeleton-bar wide"
							}
							// biome-ignore lint/suspicious/noArrayIndexKey: placeholder bars have no identity
							key={index}
						/>
					))}
				</div>
			</div>
		</div>
	);
}
