import Image from "next/image";
import { withBase } from "@/lib/base";
import { ARCHIVED, EXPERIMENTS } from "@/lib/experiments";

const NEW_TAB = <span className="sr-only"> (opens in a new tab)</span>;

export default function Lab() {
	return (
		<div className="wrap lab">
			<header className="cols lab-head">
				<div className="lab-head-side">
					<span className="mark a-pencil">experiments</span>
				</div>
				<div className="lab-head-body">
					<h1 className="lab-title">
						the <span className="lab-swipe">lab</span>
					</h1>
					<p className="lede">
						experiments in how this portfolio could feel. each one borrows the
						bones of a site i like. one is live; the rest are archived. none of
						them are the site yet.
					</p>
				</div>
			</header>

			<section aria-labelledby="lab-live" className="cols area">
				<div className="area-side">
					<div className="area-side-in">
						<h2 className="mark a-work" id="lab-live">
							live
						</h2>
						<p className="note">
							opens on a desktop, with a mouse or trackpad.
						</p>
					</div>
				</div>
				<div className="area-body">
					<ol className="rows lab-rows">
						{EXPERIMENTS.map((experiment, index) => (
							<li
								className={`lab-live a-${experiment.ink}`}
								key={experiment.slug}
							>
								<div className="row row-lead">
									<span className="when">
										{String(index + 1).padStart(2, "0")}
									</span>
									<span className="main">
										<a className="lab-open" href={withBase(experiment.href)}>
											<span className="name">
												<span className="ln">{experiment.title}</span>
											</span>
											<span className="desc">{experiment.summary}</span>
										</a>
										<span className="lab-after">
											after{" "}
											<a
												className="ln"
												href={experiment.after.href}
												rel="noopener noreferrer"
												target="_blank"
											>
												{experiment.after.label}
												{NEW_TAB}
											</a>
										</span>
									</span>
									<span aria-hidden="true" className="side plate lab-cover">
										<Image
											alt=""
											height={300}
											src={withBase(experiment.image)}
											width={240}
										/>
									</span>
								</div>
							</li>
						))}
					</ol>
				</div>
			</section>

			<section aria-labelledby="lab-archived" className="cols area">
				<div className="area-side">
					<div className="area-side-in">
						<h2 className="mark a-pencil" id="lab-archived">
							archived
						</h2>
						<p className="note">tried, set aside, kept for the record.</p>
					</div>
				</div>
				<div className="area-body">
					<ul className="rows rows-compact">
						{ARCHIVED.map((experiment) => (
							<li className="a-pencil" key={experiment.slug}>
								<div className="row">
									<span className="when">not live</span>
									<span className="main">
										<h3 className="name lab-name">{experiment.title}</h3>
										<span className="desc">{experiment.summary}</span>
									</span>
									<span className="side mono">
										after{" "}
										<a
											className="ln"
											href={experiment.after.href}
											rel="noopener noreferrer"
											target="_blank"
										>
											{experiment.after.label}
											{NEW_TAB}
										</a>
									</span>
								</div>
							</li>
						))}
					</ul>
				</div>
			</section>
		</div>
	);
}
