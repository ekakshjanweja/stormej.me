// biome-ignore-all lint/suspicious/noUnnecessaryConditions: biome reports the switch cases below as unreachable; they are not
"use client";

import { SiteHeader } from "@stormej/design/chrome";
import { type NavItem, SITE_BRAND, SITE_NAV } from "@stormej/design/nav";
import { X as CloseIcon, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useState } from "react";
import { curtainGo } from "@/components/curtain/state";
import { ModeToggle } from "@/components/mode-toggle";
import { track } from "@/lib/analytics";
import { resume } from "@/lib/constants/links";
import { TROVE_ENABLED } from "@/lib/trove-config";

const navItems = SITE_NAV.filter(
	(item) => TROVE_ENABLED || item.href !== "/trove"
);

/** Single-key shortcuts. A key missing here is simply not a shortcut. */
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

function MobileNavLink({
	item,
	isActive,
	onNavigate,
}: {
	item: NavItem;
	isActive: boolean;
	onNavigate: () => void;
}) {
	const onClick = useCallback(() => {
		track("nav_link_clicked", {
			href: item.href,
			label: item.label,
			surface: "mobile",
		});
		onNavigate();
	}, [item.href, item.label, onNavigate]);

	return (
		<Link
			aria-current={isActive ? "page" : undefined}
			className="sj-sheet-link"
			href={item.href}
			onClick={onClick}
		>
			{item.label}
		</Link>
	);
}

export function Navbar() {
	const pathname = usePathname();
	// the light/dark switch is for visitors; the vault keeps whatever mode is set
	const inVault = pathname?.startsWith("/vault") ?? false;
	const router = useRouter();
	const { setTheme } = useTheme();
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

	const toggleMobileMenu = useCallback(() => {
		setIsMobileMenuOpen((prev) => {
			track("mobile_menu_toggled", { open: !prev });
			return !prev;
		});
	}, []);
	const closeMobileMenu = useCallback(() => setIsMobileMenuOpen(false), []);

	// navigating away closes the menu
	// biome-ignore lint/correctness/useExhaustiveDependencies: pathname is the trigger, not a value the effect reads
	useEffect(() => {
		closeMobileMenu();
	}, [pathname, closeMobileMenu]);

	useEffect(() => {
		document.body.style.overflow = isMobileMenuOpen ? "hidden" : "unset";
		return () => {
			document.body.style.overflow = "unset";
		};
	}, [isMobileMenuOpen]);

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent) => {
			if (isMobileMenuOpen) {
				const target = event.target as HTMLElement;
				const mobileMenu = document.getElementById("mobile-menu");
				const menuButton = document.getElementById("mobile-menu-button");
				if (
					mobileMenu &&
					!mobileMenu.contains(target) &&
					menuButton &&
					!menuButton.contains(target)
				) {
					closeMobileMenu();
				}
			}
		};
		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, [isMobileMenuOpen, closeMobileMenu]);

	const runShortcut = useCallback(
		(key: string) => {
			const path = SHORTCUT_PATHS[key];
			if (path) {
				// behind the curtain when it's on; a plain push when it passes
				if (!curtainGo(path)) {
					router.push(path);
				}
				return;
			}
			if (key === "t") {
				const isDark = document.documentElement.classList.contains("dark");
				const next = isDark ? "light" : "dark";
				track("theme_toggled", { source: "keyboard", to: next });
				setTheme(next);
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
			if (event.key === "Escape" && isMobileMenuOpen) {
				closeMobileMenu();
				return;
			}
			if (inVault) {
				return;
			}
			if (
				isMobileMenuOpen ||
				event.ctrlKey ||
				event.altKey ||
				event.shiftKey ||
				event.metaKey
			) {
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
	}, [isMobileMenuOpen, inVault, closeMobileMenu, runShortcut]);

	const trackNav = useCallback(
		(item: NavItem) =>
			track("nav_link_clicked", {
				href: item.href,
				label: item.label,
				surface: "desktop",
			}),
		[]
	);

	return (
		<>
			<SiteHeader
				actions={
					<>
						{inVault ? null : <ModeToggle />}
						<button
							aria-expanded={isMobileMenuOpen}
							aria-label="Toggle menu"
							className="sj-icon-btn sj-menu-btn"
							id="mobile-menu-button"
							onClick={toggleMobileMenu}
							type="button"
						>
							{isMobileMenuOpen ? <CloseIcon /> : <Menu />}
						</button>
					</>
				}
				brand={SITE_BRAND}
				current={pathname ?? undefined}
				items={navItems}
				linkAs={Link}
				onNavigate={trackNav}
			/>

			{isMobileMenuOpen && (
				<div className="sj-sheet" id="mobile-menu">
					<div className="sj-frame sj-header-row">
						<span aria-hidden="true" />
						<button
							aria-label="Close mobile menu"
							className="sj-icon-btn"
							onClick={closeMobileMenu}
							type="button"
						>
							<CloseIcon />
						</button>
					</div>
					<ul className="sj-frame sj-sheet-list">
						{navItems.map((item) => (
							<li key={item.href}>
								<MobileNavLink
									isActive={pathname === item.href}
									item={item}
									onNavigate={closeMobileMenu}
								/>
							</li>
						))}
					</ul>
				</div>
			)}
		</>
	);
}
