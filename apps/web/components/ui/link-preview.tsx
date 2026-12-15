"use client";

// biome-ignore lint/performance/noNamespaceImport: shadcn ships these primitives namespaced; keeping it aligned with upstream
import * as HoverCardPrimitive from "@radix-ui/react-hover-card";
import { AnimatePresence, motion } from "framer-motion";
import { encode } from "qss";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { Image } from "@/components/site/image";
import { Link } from "@/components/site/link";
import { cn } from "@/lib/utils";

type LinkPreviewProps = {
	children: ReactNode;
	url: string;
	className?: string;
	onClick?: () => void;
	width?: number;
	height?: number;
	quality?: number;
} & (
	| { isStatic: true; imageSrc: string }
	| { isStatic?: false; imageSrc?: never }
);

const WWW_PREFIX = /^www\./;

export function getHostname(url: string) {
	try {
		return new URL(url).hostname.replace(WWW_PREFIX, "");
	} catch {
		return url;
	}
}

/** A microlink screenshot of a live page, rendered at 3x the given size. */
export function siteScreenshotUrl(
	url: string,
	{
		width,
		height,
		isMobile = true,
	}: { width: number; height: number; isMobile?: boolean }
) {
	return `https://api.microlink.io/?${encode({
		colorScheme: "dark",
		embed: "screenshot.url",
		meta: false,
		screenshot: true,
		url,
		"viewport.deviceScaleFactor": 1,
		"viewport.height": height * 3,
		"viewport.isMobile": isMobile,
		"viewport.width": width * 3,
		waitUntil: "networkidle0",
	})}`;
}

export const LinkPreview = ({
	children,
	url,
	className,
	onClick,
	width = 176,
	height = 110,
	quality = 60,
	isStatic = false,
	imageSrc = "",
}: LinkPreviewProps) => {
	const src = isStatic ? imageSrc : siteScreenshotUrl(url, { height, width });

	const hostname = getHostname(url);

	const [isOpen, setOpen] = useState(false);
	const [isMounted, setIsMounted] = useState(false);

	useEffect(() => {
		setIsMounted(true);
	}, []);

	return (
		<>
			{isMounted ? (
				<div className="hidden">
					<Image
						alt=""
						height={height}
						priority
						quality={quality}
						src={src}
						width={width}
					/>
				</div>
			) : null}

			<HoverCardPrimitive.Root
				closeDelay={120}
				onOpenChange={setOpen}
				openDelay={120}
			>
				<HoverCardPrimitive.Trigger
					asChild
					className={cn(className)}
					href={url}
					rel="noopener noreferrer"
					target="_blank"
				>
					<Link
						href={url}
						onClick={onClick}
						rel="noopener noreferrer"
						target="_blank"
					>
						{children}
					</Link>
				</HoverCardPrimitive.Trigger>

				<HoverCardPrimitive.Portal>
					<HoverCardPrimitive.Content
						align="center"
						avoidCollisions
						className="z-[100] max-h-[calc(100dvh-24px)] max-w-[calc(100dvw-24px)] origin-[--radix-hover-card-content-transform-origin] overflow-auto"
						collisionPadding={12}
						side="top"
						sideOffset={10}
						sticky="always"
					>
						<AnimatePresence>
							{isOpen && (
								<motion.div
									animate={{
										opacity: 1,
										scale: 1,
										transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] },
										y: 0,
									}}
									exit={{
										opacity: 0,
										scale: 0.97,
										transition: { duration: 0.1, ease: [0.4, 0, 1, 1] },
										y: 4,
									}}
									initial={{ opacity: 0, scale: 0.97, y: 4 }}
								>
									<Link
										className="group block max-w-full overflow-hidden rounded-md border border-border bg-popover shadow-[0_8px_24px_-12px_rgb(0_0_0/0.22)] transition-colors duration-150 hover:border-foreground/30"
										href={url}
										onClick={onClick}
										rel="noopener noreferrer"
										target="_blank"
									>
										<div
											className="relative max-w-full overflow-hidden bg-background"
											style={{ height, width }}
										>
											<Image
												alt={`Preview of ${hostname}`}
												className="block h-auto max-w-full"
												height={height}
												priority
												quality={quality}
												src={isStatic ? imageSrc : src}
												width={width}
											/>
										</div>
										<div className="border-border/70 border-t px-2.5 py-1.5">
											<span className="label truncate">{hostname}</span>
										</div>
									</Link>
								</motion.div>
							)}
						</AnimatePresence>
					</HoverCardPrimitive.Content>
				</HoverCardPrimitive.Portal>
			</HoverCardPrimitive.Root>
		</>
	);
};
