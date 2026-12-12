import { mailTo } from "@/lib/constants/links";
import { PostLayout } from "./post-layout";

const slug = (title: string) =>
	title
		.replace(/&/g, "and")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");

/** privacy and terms: a short page set like a post, each section a head
    and a paragraph, the other page and an email at the end */
export function LegalPage({
	label,
	lede,
	other,
	sections,
	title,
}: {
	label: string;
	lede: string;
	other: { href: string; title: string };
	sections: { body: string; title: string }[];
	title: string;
}) {
	return (
		<PostLayout
			area="pencil"
			areaHref="/"
			areaLabel={label}
			end={[
				{ href: other.href, kicker: "and the other one", title: other.title },
				{
					href: mailTo,
					kicker: "a question about it",
					title: "jekaksh@gmail.com",
				},
			]}
			lede={lede}
			title={title}
			toc={sections.map((section) => ({
				id: slug(section.title),
				label: section.title,
			}))}
		>
			{sections.map((section) => (
				<section className="legal-part" key={section.title}>
					<h2 id={slug(section.title)}>{section.title}</h2>
					<p>{section.body}</p>
				</section>
			))}
		</PostLayout>
	);
}
