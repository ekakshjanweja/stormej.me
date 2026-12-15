"use client";

import { type ReactNode, useCallback } from "react";
import { type AnalyticsEvent, track } from "@/lib/analytics";

/** a plain link that reports a click. outside links open in a new tab */
export function TrackedLink({
	children,
	className,
	event,
	href,
	properties,
}: {
	children: ReactNode;
	className?: string;
	event: AnalyticsEvent;
	href: string;
	properties?: Record<string, unknown>;
}) {
	const external = href.startsWith("http") || href.startsWith("/files/");
	const onClick = useCallback(
		() => track(event, properties),
		[event, properties]
	);
	return (
		<a
			className={className}
			href={href}
			onClick={onClick}
			rel={external ? "noopener noreferrer" : undefined}
			target={external ? "_blank" : undefined}
		>
			{children}
		</a>
	);
}
