import { Link as RouterLink } from "@tanstack/react-router";
import type { AnchorHTMLAttributes, Ref } from "react";

const EXTERNAL = /^[a-z][a-z\d+.-]*:/i;

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
	href: string;
	ref?: Ref<HTMLAnchorElement>;
};

/** an href-shaped link: the router's for in-app paths (client navigation,
    preload on intent), a plain anchor for anything with a scheme or that
    only moves within the page */
export function Link({ href, ...props }: LinkProps) {
	if (EXTERNAL.test(href) || href.startsWith("#")) {
		return <a href={href} {...props} />;
	}
	const url = new URL(href, "http://x");
	const search = Object.fromEntries(url.searchParams);
	return (
		<RouterLink
			hash={url.hash ? url.hash.slice(1) : undefined}
			preload="intent"
			search={Object.keys(search).length > 0 ? search : undefined}
			to={url.pathname}
			{...props}
		/>
	);
}
