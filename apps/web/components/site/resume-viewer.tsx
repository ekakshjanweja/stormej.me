import type { PDFDocumentLoadingTask, PDFPageProxy } from "pdfjs-dist";
import { useEffect, useRef, useState } from "react";

type Status = "loading" | "ready" | "error";

const RESIZE_DELAY_MS = 150;
const MAX_PIXEL_RATIO = 3;

/** one page drawn at the given css width, sharp on dense screens, with the
    pdf's own links laid over it so they still click */
async function drawPage(page: PDFPageProxy, width: number) {
	const base = page.getViewport({ scale: 1 });
	const viewport = page.getViewport({ scale: width / base.width });
	const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);

	const canvas = document.createElement("canvas");
	canvas.width = Math.floor(viewport.width * ratio);
	canvas.height = Math.floor(viewport.height * ratio);
	await page.render({
		canvas,
		transform: ratio === 1 ? undefined : [ratio, 0, 0, ratio, 0, 0],
		viewport,
	}).promise;

	const sheet = document.createElement("div");
	sheet.className = "resume-page";
	sheet.style.aspectRatio = `${base.width} / ${base.height}`;
	sheet.append(canvas);

	const annotations = await page.getAnnotations();
	for (const note of annotations) {
		if (note.subtype !== "Link" || !note.url) {
			continue;
		}
		const [left, bottom, right, top] = note.rect;
		const [x1, y1] = viewport.convertToViewportPoint(left, bottom);
		const [x2, y2] = viewport.convertToViewportPoint(right, top);
		const link = document.createElement("a");
		link.href = note.url;
		link.target = "_blank";
		link.rel = "noopener noreferrer";
		link.setAttribute("aria-label", note.url);
		link.style.left = `${(Math.min(x1, x2) / viewport.width) * 100}%`;
		link.style.top = `${(Math.min(y1, y2) / viewport.height) * 100}%`;
		link.style.width = `${(Math.abs(x2 - x1) / viewport.width) * 100}%`;
		link.style.height = `${(Math.abs(y2 - y1) / viewport.height) * 100}%`;
		sheet.append(link);
	}
	return sheet;
}

/** the resume drawn in the page with pdf.js, so every browser (and phones,
    which won't show a pdf in a frame) sees the same thing */
export function ResumeViewer({ src }: { src: string }) {
	const pagesRef = useRef<HTMLDivElement>(null);
	const [status, setStatus] = useState<Status>("loading");

	useEffect(() => {
		const root = pagesRef.current;
		if (!root) {
			return;
		}
		let cancelled = false;
		let drawnWidth = 0;
		let pages: PDFPageProxy[] = [];
		let timer: ReturnType<typeof setTimeout> | undefined;
		let task: PDFDocumentLoadingTask | undefined;

		const draw = async () => {
			const width = root.clientWidth;
			if (!(width && pages.length) || width === drawnWidth) {
				return;
			}
			drawnWidth = width;
			const sheets = await Promise.all(
				pages.map((page) => drawPage(page, width))
			);
			// a resize that came in while drawing wins
			if (!cancelled && width === drawnWidth) {
				root.replaceChildren(...sheets);
			}
		};

		const load = async () => {
			const pdfjs = await import("pdfjs-dist");
			const { default: workerSrc } = await import(
				"pdfjs-dist/build/pdf.worker.min.mjs?url"
			);
			pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;
			if (cancelled) {
				return;
			}
			task = pdfjs.getDocument({ url: src });
			const doc = await task.promise;
			pages = await Promise.all(
				Array.from({ length: doc.numPages }, (_, index) =>
					doc.getPage(index + 1)
				)
			);
			await draw();
			if (!cancelled) {
				setStatus("ready");
			}
		};

		load().catch(() => {
			if (!cancelled) {
				setStatus("error");
			}
		});

		const observer = new ResizeObserver(() => {
			clearTimeout(timer);
			timer = setTimeout(draw, RESIZE_DELAY_MS);
		});
		observer.observe(root);

		return () => {
			cancelled = true;
			clearTimeout(timer);
			observer.disconnect();
			task?.destroy();
		};
	}, [src]);

	return (
		<div className="resume-viewer" data-status={status}>
			{status === "loading" ? (
				<p className="resume-state">opening the pdf…</p>
			) : null}
			{status === "error" ? (
				<p className="resume-state">
					the pdf didn't open here.{" "}
					<a className="ln" href={src}>
						open it directly
					</a>
					.
				</p>
			) : null}
			<div className="resume-pages" ref={pagesRef} />
		</div>
	);
}
