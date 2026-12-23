/* the least of a parsed page this needs to know */
interface Node {
	children?: Node[];
	properties?: Record<string, unknown>;
	tagName?: string;
	type: string;
}

const PROJECTS = "content/projects/";

/** in a project's story, a small heading and the paragraphs under it become
    one <section class="step">, so the page can set the step as a thing and
    stand two of them side by side */
export function rehypeSteps() {
	return (tree: Node, file: { path: string }) => {
		if (!(tree.children && file.path.includes(PROJECTS))) {
			return;
		}
		const grouped: Node[] = [];
		let step: Node[] | null = null;
		for (const node of tree.children) {
			const space = node.type === "text";
			if (node.tagName === "h3") {
				step = [node];
				grouped.push({
					children: step,
					properties: { className: ["step"] },
					tagName: "section",
					type: "element",
				});
			} else if (step && (space || node.tagName === "p")) {
				step.push(node);
			} else {
				step = null;
				grouped.push(node);
			}
		}
		tree.children = grouped;
	};
}
