import type { Metadata } from "next";
import { NotFoundPage } from "@/components/site/not-found-page";

export const metadata: Metadata = {
	robots: { follow: false, index: false },
	title: "not found",
};

/* a missing post or project under (home): the layout's frame is already on */
export default function NotFound() {
	return <NotFoundPage />;
}
