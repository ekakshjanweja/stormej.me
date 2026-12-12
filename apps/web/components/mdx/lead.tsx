/** the lead-in blocks (tldr, notable) above the numbered chapters */
export function Lead({ children }: { children: React.ReactNode }) {
	return <div className="lead">{children}</div>;
}
