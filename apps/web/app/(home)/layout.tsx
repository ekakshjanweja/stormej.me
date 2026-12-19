import { SiteChrome } from "@/components/site/site-chrome";

export default function HomeLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return <SiteChrome>{children}</SiteChrome>;
}
