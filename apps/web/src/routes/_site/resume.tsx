import { createFileRoute } from "@tanstack/react-router";
import { PageHead, PageSection } from "@/components/site/page-head";
import { ResumeViewer } from "@/components/site/resume-viewer";
import { resumePdf } from "@/lib/constants/links";
import { pageHead } from "@/lib/head";

const description = "ekaksh janweja's resume, readable here or as a pdf.";

function Resume() {
	return (
		<>
			<PageHead
				area="pencil"
				label="resume"
				lede="the one-page version. the rest of the site is the long one."
				note={
					<span className="resume-actions">
						<a
							className="ln"
							download="ekaksh-janweja-resume.pdf"
							href={resumePdf}
						>
							download pdf
						</a>
						<a className="ln" href={resumePdf} rel="noopener" target="_blank">
							open raw
						</a>
					</span>
				}
				title="resume"
			/>
			<PageSection area="pencil">
				<ResumeViewer src={resumePdf} />
			</PageSection>
		</>
	);
}

export const Route = createFileRoute("/_site/resume")({
	component: Resume,
	head: () =>
		pageHead({
			description,
			path: "/resume",
			title: "resume",
		}),
});
