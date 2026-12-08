/* the header and footer every page of both apps wears. presentational:
   each app passes its own link component and its own controls (web: next
   link, the mode toggle, the phone menu; the lab: plain anchors). the
   classes live in base.css */

import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";
import type { NavItem } from "./nav";

type LinkComponent = ElementType<
	ComponentPropsWithoutRef<"a"> & { href: string }
>;

/** four days in a 2x2, each a different green: the brand mark */
export function Mark() {
	return (
		<span aria-hidden="true" className="sj-mark">
			<span className="sj-sq" data-level="4" />
			<span className="sj-sq" data-level="2" />
			<span className="sj-sq" data-level="3" />
			<span className="sj-sq" data-level="1" />
		</span>
	);
}

export interface SiteHeaderProps {
	/** controls on the right: the mode toggle, the phone menu button */
	actions?: ReactNode;
	brand: NavItem;
	/** the path of the page, to mark its nav item */
	current?: string;
	items: NavItem[];
	linkAs?: LinkComponent;
	/** called with the item a visitor follows, e.g. for analytics */
	onNavigate?: (item: NavItem) => void;
	/** resolves an item's href, e.g. against the main site from the lab */
	resolve?: (href: string) => string;
}

const isCurrent = (current: string | undefined, href: string) =>
	current !== undefined &&
	(current === href || (href !== "/" && current.startsWith(`${href}/`)));

export function SiteHeader({
	actions,
	brand,
	current,
	items,
	linkAs: Link = "a",
	onNavigate,
	resolve = (href) => href,
}: SiteHeaderProps) {
	return (
		<header className="sj-header" data-site-header="">
			<div className="sj-frame sj-header-row">
				<Link
					aria-label={`${brand.label}, home`}
					className="sj-brand"
					data-site-brand=""
					href={resolve(brand.href)}
				>
					<Mark />
					{brand.label}
				</Link>
				<nav aria-label="main">
					<ul className="sj-nav">
						{items.map((item) => (
							<li key={item.href}>
								<Link
									aria-current={
										isCurrent(current, item.href) ? "page" : undefined
									}
									className="sj-nav-link"
									href={resolve(item.href)}
									onClick={onNavigate ? () => onNavigate(item) : undefined}
								>
									{item.label}
								</Link>
							</li>
						))}
					</ul>
				</nav>
				{actions ? <div className="sj-actions">{actions}</div> : null}
			</div>
		</header>
	);
}

export interface SiteFooterProps {
	brand: NavItem;
	/** levels 0 to 4 for the last days, oldest first; the strip above */
	days?: number[];
	/** the right side of the bottom row: links, the vault lock */
	end?: ReactNode;
	linkAs?: LinkComponent;
	/** the middle of the bottom row: place, clock */
	middle?: ReactNode;
	resolve?: (href: string) => string;
}

export function SiteFooter({
	brand,
	days,
	end,
	linkAs: Link = "a",
	middle,
	resolve = (href) => href,
}: SiteFooterProps) {
	return (
		<footer className="sj-footer sj-frame" data-site-footer="">
			{days && days.length > 0 ? (
				<>
					<div aria-hidden="true" className="sj-days">
						{days.map((level, index) => (
							<span
								className="sj-sq"
								data-level={level}
								// biome-ignore lint/suspicious/noArrayIndexKey: a day's place in the strip is its identity
								key={index}
							/>
						))}
					</div>
					<div className="sj-footer-cap">
						<p className="sj-footer-voice">one green square at a time.</p>
					</div>
				</>
			) : null}
			<div className="sj-footer-row">
				<Link className="sj-brand" href={resolve(brand.href)}>
					<Mark />
					stormej
				</Link>
				{middle}
				{end}
			</div>
		</footer>
	);
}
