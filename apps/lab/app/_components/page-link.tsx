"use client";

import type { ComponentProps } from "react";
import { ExternalLink } from "./external-link";
import { StripLink } from "./strip-link";

type PageLinkProps = Omit<ComponentProps<"a">, "href" | "ref"> & {
	href: string;
	/** the word the curtain shows, for pages inside the strip */
	label: string;
};

const STRIP_ROUTE = /^\/strip(?:[/?#]|$)/;

/** a link to one of the strip's pages, wherever it lives: strip's own
    routes through the curtain (next/link adds the lab's basePath), the
    main site's same-origin paths as a plain anchor in the same tab, and
    anything else in a new one */
export function PageLink({ href, label, ...rest }: PageLinkProps) {
	if (STRIP_ROUTE.test(href)) {
		return <StripLink href={href} label={label} {...rest} />;
	}
	if (href.startsWith("/")) {
		return <a href={href} {...rest} />;
	}
	return <ExternalLink href={href} {...rest} />;
}
