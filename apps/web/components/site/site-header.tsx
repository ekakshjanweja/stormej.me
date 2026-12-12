// biome-ignore-all lint/suspicious/noUnnecessaryConditions: biome reports the lookups below as always truthy; they are not
"use client";

import { AREAS, areaForPath, NAV_AREAS } from "@stormej/design/areas";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useRef } from "react";
import { track } from "@/lib/analytics";
import { resume } from "@/lib/constants/links";
import { feedback } from "@/lib/feedback";
import { switchTheme } from "@/lib/theme-switch";
import { TROVE_ENABLED } from "@/lib/trove-config";
import { KEYS_ID } from "./colophon";
import { LayoutButton } from "./layout-button";
import { SoundButton } from "./sound-button";
import { ThemeButton } from "./theme-button";

const navItems = AREAS.filter(
	(area) =>
		NAV_AREAS.includes(area.id) && (TROVE_ENABLED || area.id !== "trove")
);

/** single-key shortcuts. a key missing here is simply not a shortcut */
const SHORTCUT_ACTIONS: Record<string, string> = {
	a: "navigate_about",
	b: "navigate_blog",
	g: "navigate_gear",
	h: "navigate_home",
	p: "navigate_projects",
	r: "open_resume",
	t: "toggle_theme",
	w: "navigate_work",
	// no shortcut to a section that isn't there
	...(TROVE_ENABLED ? { v: "navigate_trove" } : {}),
};

const SHORTCUT_PATHS: Record<string, string> = {
	a: "/about",
	b: "/blog",
	g: "/gear",
	h: "/",
	p: "/projects",
	w: "/work",
	...(TROVE_ENABLED ? { v: "/trove" } : {}),
};

/** reads the link it was fired on, so every nav link shares one handler */
function trackNav(event: React.MouseEvent<HTMLAnchorElement>) {
	const link = event.currentTarget;
	track("nav_link_clicked", {
		href: link.getAttribute("href"),
		label: link.textContent,
		surface: "header",
	});
}

const EDITABLE =
	"input, textarea, select, [contenteditable=''], [contenteditable='true']";

/** opens or closes the footer's keys sheet; false when the key was typed
    into a field or with a modifier, so it does nothing */
function toggleKeys(event: KeyboardEvent): boolean {
	const { target } = event;
	const typing = target instanceof Element && target.closest(EDITABLE);
	if (typing || event.ctrlKey || event.altKey || event.metaKey) {
		return false;
	}
	const sheet = document.getElementById(KEYS_ID);
	if (!sheet) {
		return false;
	}
	track("keyboard_shortcut_used", { action: "show_keys", key: "?" });
	sheet.togglePopover();
	return true;
}

/** the sticky header every route shares: the unchanged logo tile and
    wordmark, the five areas each on its ink, the theme switch. it also owns
    the site's single-key shortcuts */
export function SiteHeader() {
	const pathname = usePathname();
	const router = useRouter();
	const { setTheme } = useTheme();
	const ref = useRef<HTMLElement>(null);
	// the light/dark switch and the keys are for visitors; the vault keeps its mode
	const inVault = pathname?.startsWith("/vault") ?? false;
	const current = areaForPath(pathname);

	useEffect(() => {
		const header = ref.current;
		if (!header) {
			return;
		}
		const onScroll = () => {
			header.toggleAttribute("data-scrolled", window.scrollY > 8);
		};
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);

	const runShortcut = useCallback(
		(key: string) => {
			const path = SHORTCUT_PATHS[key];
			if (path) {
				feedback("jump");
				router.push(path);
				return;
			}
			if (key === "t") {
				const isDark = document.documentElement.classList.contains("dark");
				const next = isDark ? "light" : "dark";
				track("theme_toggled", { source: "keyboard", to: next });
				switchTheme(next, setTheme);
				feedback(next);
				return;
			}
			if (key === "r") {
				window.open(resume, "_blank");
			}
		},
		[router, setTheme]
	);

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			// `?` is shift and slash on most layouts, so it's read before the
			// modifier check below turns shifted keys away
			if (event.key === "?" && !inVault && toggleKeys(event)) {
				return;
			}
			if (
				inVault ||
				event.ctrlKey ||
				event.altKey ||
				event.shiftKey ||
				event.metaKey
			) {
				return;
			}
			const { target } = event;
			if (target instanceof Element && target.closest(EDITABLE)) {
				return;
			}
			const key = event.key.toLowerCase();
			const action = SHORTCUT_ACTIONS[key];
			if (!action) {
				return;
			}
			track("keyboard_shortcut_used", { action, key });
			runShortcut(key);
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [inVault, runShortcut]);

	return (
		<header className="masthead" data-site-header ref={ref}>
			<div className="wrap masthead-in">
				<Link
					aria-label="stormej, home"
					className="brand"
					data-site-brand
					href="/"
				>
					<span aria-hidden="true" className="brand-mark" />
					<span className="wordmark">stormej</span>
				</Link>
				<nav aria-label="main" className="navlinks">
					{navItems.map((item) => (
						<Link
							aria-current={current === item.id ? "page" : undefined}
							className={`a-${item.id}`}
							href={item.href}
							key={item.id}
							onClick={trackNav}
						>
							{item.label}
						</Link>
					))}
				</nav>
				{inVault ? null : (
					<div className="masthead-tools">
						<LayoutButton />
						<SoundButton />
						<ThemeButton />
					</div>
				)}
			</div>
		</header>
	);
}
