import { createFileRoute } from "@tanstack/react-router";
import {
	ArrowUpRight,
	FileText,
	LogOut,
	Pencil,
	Plus,
	RefreshCcw,
	Trash2,
} from "lucide-react";
import {
	type ChangeEvent,
	type FormEvent,
	type ReactNode,
	useCallback,
	useEffect,
	useId,
	useMemo,
	useState,
} from "react";
import { Empty } from "@/components/site/empty";
import { Link } from "@/components/site/link";
import { PageSection } from "@/components/site/page-head";
import { VaultFileUpload } from "@/components/vault-file-upload";
import { VaultSiteColors } from "@/components/vault-site-colors";
import { workerOrigin } from "@/lib/worker";

interface AdminFile {
	key: string;
	publicUrl: string;
	size: number;
	uploaded: string;
}

/* public files are read through the site's own /files in production
   (src/server.ts forwards them), straight from the worker in dev */
const getWorkerUrl = () =>
	import.meta.env.DEV ? workerOrigin() : "https://www.stormej.me";

const FILE_EXTENSION = /\.[a-z0-9]+$/i;

const normalizeKey = (key: string) => key.trim();

const isValidKey = (key: string) =>
	key.length > 0 &&
	!key.includes("/") &&
	!key.includes("..") &&
	FILE_EXTENSION.test(key);

const formatBytes = (bytes: number) => {
	if (bytes === 0) {
		return "0 B";
	}

	const units = ["B", "KB", "MB"];
	const unitIndex = Math.min(
		Math.floor(Math.log(bytes) / Math.log(1024)),
		units.length - 1
	);

	return `${(bytes / 1024 ** unitIndex).toFixed(unitIndex === 0 ? 0 : 1)} ${
		units[unitIndex]
	}`;
};

const uploadWithProgress = (
	url: string,
	file: File,
	onProgress: (progress: number) => void
) =>
	new Promise<void>((resolve, reject) => {
		const request = new XMLHttpRequest();

		request.upload.onprogress = (event) => {
			if (!event.lengthComputable) {
				return;
			}

			onProgress(Math.round((event.loaded / event.total) * 100));
		};

		request.onload = () => {
			if (request.status >= 200 && request.status < 300) {
				resolve();
				return;
			}

			reject(new Error(request.responseText || "upload failed."));
		};

		request.onerror = () => reject(new Error("upload failed."));
		request.open("PUT", url);
		request.withCredentials = true;
		request.setRequestHeader(
			"Content-Type",
			file.type || "application/octet-stream"
		);
		request.send(file);
	});

const readError = async (response: Response) => {
	const text = await response.text();
	try {
		const json = JSON.parse(text) as { error?: string };
		return json.error ?? text;
	} catch {
		return text;
	}
};

interface VaultFileRowProps {
	file: AdminFile;
	isResume: boolean;
	onDelete: (key: string) => Promise<void>;
	onFailure: (message: string) => void;
	onRename: (key: string) => Promise<void>;
	onRenameKeyChange: (key: string, value: string) => void;
	onUpload: (
		key: string,
		file: File,
		onProgress: (progress: number) => void
	) => Promise<void>;
	renameKey: string;
}

function VaultFileRow({
	file,
	isResume,
	renameKey,
	onDelete,
	onFailure,
	onRename,
	onRenameKeyChange,
	onUpload,
}: VaultFileRowProps) {
	const renameId = useId();

	const remove = useCallback(() => {
		onDelete(file.key).catch((err: Error) => onFailure(err.message));
	}, [file.key, onDelete, onFailure]);

	const rename = useCallback(() => {
		onRename(file.key).catch((err: Error) => onFailure(err.message));
	}, [file.key, onFailure, onRename]);

	const onKeyInput = useCallback(
		(event: ChangeEvent<HTMLInputElement>) =>
			onRenameKeyChange(file.key, event.target.value),
		[file.key, onRenameKeyChange]
	);

	const replace = useCallback(
		(selectedFile: File, onProgress: (progress: number) => void) =>
			onUpload(file.key, selectedFile, onProgress),
		[file.key, onUpload]
	);

	return (
		<li className="file">
			<div className="file-head">
				<div className="file-main">
					<p className="file-name">
						<span>{file.key}</span>
						{isResume ? <span className="tag">resume</span> : null}
					</p>
					<p className="label">
						{formatBytes(file.size)} · uploaded{" "}
						{new Date(file.uploaded).toLocaleString()}
					</p>
				</div>

				<div className="vault-actions">
					<a
						className="btn btn-line btn-sm"
						href={file.publicUrl}
						rel="noreferrer"
						target="_blank"
					>
						open
						<ArrowUpRight aria-hidden />
						<span className="sr-only">{file.key} in a new tab</span>
					</a>
					<button
						className="btn btn-danger btn-sm"
						onClick={remove}
						type="button"
					>
						<Trash2 aria-hidden />
						delete
						<span className="sr-only">{file.key}</span>
					</button>
				</div>
			</div>

			<div className="field file-rename">
				<label className="field-label" htmlFor={renameId}>
					rename to
				</label>
				<div className="field-row">
					<input
						className="input input-mono"
						id={renameId}
						onChange={onKeyInput}
						spellCheck={false}
						value={renameKey}
					/>
					<button
						className="btn btn-line btn-sm"
						onClick={rename}
						type="button"
					>
						<Pencil aria-hidden />
						rename
					</button>
				</div>
			</div>

			<details className="file-replace">
				<summary>
					<Plus aria-hidden />
					replace this file
				</summary>
				<div>
					<VaultFileUpload
						compact
						description={`drop a new file to overwrite ${file.key}.`}
						onUpload={replace}
						successMessage={`${file.key} swapped.`}
						targetKey={file.key}
						uploadButtonLabel="replace"
					/>
				</div>
			</details>
		</li>
	);
}

/** the vault's head: the pencil mark, a serif line and the copy. it holds
    still across checking, locked and open, so nothing jumps */
function VaultHead({ children }: { children?: ReactNode }) {
	return (
		<header className="wrap cols page-head a-pencil">
			<div className="area-side draw">
				<div className="area-side-in">
					<span className="mark">vault</span>
					<p className="note">admins only.</p>
				</div>
			</div>
			<div className="area-body">
				<h1 className="page-title">where all the chaos lives.</h1>
				<p className="post-lede">
					resumes, screenshots, random docs, mildly important things, probably a
					few cursed files too.
				</p>
				{children}
			</div>
		</header>
	);
}

/** a reply from the vault: a swipe says what kind, the words say what */
function Notice({ error, message }: { error: boolean; message: string }) {
	return (
		<p
			className={`notice ${error ? "notice-error" : "notice-done"}`}
			role={error ? "alert" : "status"}
		>
			<span className="mark">{error ? "error" : "done"}</span>
			<span>{message}</span>
		</p>
	);
}

function VaultPage() {
	const workerUrl = useMemo(getWorkerUrl, []);
	const [accessKey, setAccessKey] = useState("");
	const [isUnlocked, setIsUnlocked] = useState(false);
	const [isCheckingGate, setIsCheckingGate] = useState(true);
	const [resumeKey, setResumeKey] = useState("resume.pdf");
	const [files, setFiles] = useState<AdminFile[]>([]);
	const [newFileKey, setNewFileKey] = useState("resume.pdf");
	const [renameKeys, setRenameKeys] = useState<Record<string, string>>({});
	const [status, setStatus] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState(false);

	const publicResumeUrl = `${workerUrl}/files/${resumeKey}`;
	const sortedFiles = [...files].sort((a, b) => a.key.localeCompare(b.key));
	const currentResume = files.find((file) => file.key === resumeKey);

	const setMessage = useCallback((message: string) => {
		setStatus(message);
		setError(null);
	}, []);

	const setFailure = useCallback((message: string) => {
		setError(message);
		setStatus(null);
	}, []);

	const fetchFiles = useCallback(async () => {
		const response = await fetch("/admin/files", {
			credentials: "include",
		});

		if (!response.ok) {
			throw new Error(await readError(response));
		}

		const data = (await response.json()) as {
			files: AdminFile[];
			resumeKey: string;
		};
		setFiles(data.files);
		setResumeKey(data.resumeKey);
		setNewFileKey(data.resumeKey);
		setRenameKeys((current) => {
			const next: Record<string, string> = {};
			for (const file of data.files) {
				next[file.key] = current[file.key] ?? file.key;
			}
			return next;
		});
	}, []);

	const refresh = useCallback(() => {
		fetchFiles().catch((listError: Error) => setFailure(listError.message));
	}, [fetchFiles, setFailure]);

	// cookie survives reloads — probe /admin/files to see if the gate is open
	useEffect(() => {
		let cancelled = false;

		const probe = async () => {
			try {
				await fetchFiles();
				if (!cancelled) {
					setIsUnlocked(true);
				}
			} catch {
				if (!cancelled) {
					setIsUnlocked(false);
				}
			} finally {
				if (!cancelled) {
					setIsCheckingGate(false);
				}
			}
		};

		probe().catch(() => {
			if (!cancelled) {
				setIsUnlocked(false);
				setIsCheckingGate(false);
			}
		});

		return () => {
			cancelled = true;
		};
	}, [fetchFiles]);

	const unlock = useCallback(
		async (event: FormEvent<HTMLFormElement>) => {
			event.preventDefault();
			setIsLoading(true);
			setError(null);
			setStatus(null);

			const response = await fetch("/admin/unlock", {
				body: JSON.stringify({ key: accessKey }),
				credentials: "include",
				headers: { "Content-Type": "application/json" },
				method: "POST",
			});

			setIsLoading(false);

			if (!response.ok) {
				setFailure(await readError(response));
				return;
			}

			setIsUnlocked(true);
			setAccessKey("");
			setMessage("welcome to the abyss.");
			await fetchFiles();
		},
		[accessKey, fetchFiles, setFailure, setMessage]
	);

	const logout = useCallback(async () => {
		await fetch("/admin/lock", {
			credentials: "include",
			method: "POST",
		});
		setIsUnlocked(false);
		setFiles([]);
		setMessage("sealed behind you.");
	}, [setMessage]);

	const signOutClicked = useCallback(() => {
		logout().catch((logoutError: Error) => setFailure(logoutError.message));
	}, [logout, setFailure]);

	const uploadFile = useCallback(
		async (key: string, file: File, onProgress: (progress: number) => void) => {
			const normalizedKey = normalizeKey(key);

			if (!isValidKey(normalizedKey)) {
				throw new Error(
					"file key must be a single filename with an extension."
				);
			}

			await uploadWithProgress(
				`/admin/files/${encodeURIComponent(normalizedKey)}`,
				file,
				onProgress
			);
			setMessage(`uploaded ${normalizedKey}.`);
			await fetchFiles();
		},
		[fetchFiles, setMessage]
	);

	const uploadNewFile = useCallback(
		(file: File, onProgress: (progress: number) => void) =>
			uploadFile(newFileKey, file, onProgress),
		[newFileKey, uploadFile]
	);

	const renameFile = useCallback(
		async (currentKey: string) => {
			const nextKey = normalizeKey(renameKeys[currentKey] ?? currentKey);

			if (!isValidKey(nextKey)) {
				setFailure("new key must be a single filename with an extension.");
				return;
			}

			const response = await fetch(
				`/admin/files/${encodeURIComponent(currentKey)}`,
				{
					body: JSON.stringify({ key: nextKey }),
					credentials: "include",
					headers: {
						"Content-Type": "application/json",
					},
					method: "PATCH",
				}
			);

			if (!response.ok) {
				setFailure(await readError(response));
				return;
			}

			setMessage(
				currentKey === nextKey ? "nothing changed." : `renamed to ${nextKey}.`
			);
			await fetchFiles();
		},
		[fetchFiles, renameKeys, setFailure, setMessage]
	);

	const deleteFile = useCallback(
		async (key: string) => {
			// biome-ignore lint/suspicious/noAlert: a destructive single-admin action; a modal would be ceremony
			if (!window.confirm(`delete ${key}?`)) {
				return;
			}

			const response = await fetch(`/admin/files/${encodeURIComponent(key)}`, {
				credentials: "include",
				method: "DELETE",
			});

			if (!response.ok) {
				setFailure(await readError(response));
				return;
			}

			setMessage(`deleted ${key}.`);
			await fetchFiles();
		},
		[fetchFiles, setFailure, setMessage]
	);

	const onAccessKeyChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => setAccessKey(event.target.value),
		[]
	);

	const onNewFileKeyChange = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => setNewFileKey(event.target.value),
		[]
	);

	const onRenameKeyChange = useCallback((key: string, value: string) => {
		setRenameKeys((current) => ({ ...current, [key]: value }));
	}, []);

	if (isCheckingGate) {
		return (
			<>
				<VaultHead />
				<PageSection area="pencil">
					<div aria-busy="true" className="vault-stack vault-lock">
						<p className="label" role="status">
							checking the locks...
						</p>
						<div aria-hidden="true" className="skeleton">
							<span className="skeleton-bar short" />
							<span className="skeleton-bar wide" />
						</div>
					</div>
				</PageSection>
			</>
		);
	}

	if (!isUnlocked) {
		return (
			<>
				<VaultHead />
				<PageSection area="pencil" label="locked">
					<div className="vault-stack vault-lock">
						<p className="vault-copy">
							locked with a private key only the owner has. if you somehow
							landed here without it, respectfully pretend you didn&apos;t.
						</p>

						<form className="vault-stack" onSubmit={unlock}>
							<div className="field">
								<label className="field-label" htmlFor="vault-access-key">
									access key
								</label>
								<input
									autoComplete="current-password"
									className="input"
									id="vault-access-key"
									onChange={onAccessKeyChange}
									placeholder="the key that opens nothing for anyone else"
									spellCheck={false}
									type="password"
									value={accessKey}
								/>
							</div>
							<div>
								<button
									className="btn btn-solid"
									disabled={isLoading || accessKey.trim().length === 0}
									type="submit"
								>
									{isLoading ? "opening..." : "enter the abyss"}
									<ArrowUpRight aria-hidden />
								</button>
							</div>
						</form>

						{error ? <Notice error message={error} /> : null}

						<p className="vault-links">
							<Link className="ln" href="/privacy">
								privacy
							</Link>
							<Link className="ln" href="/terms">
								terms
							</Link>
						</p>
					</div>
				</PageSection>
			</>
		);
	}

	return (
		<>
			<VaultHead>
				<div className="vault-head-actions">
					<p className="vault-copy">
						if you somehow landed here without access, respectfully pretend you
						didn&apos;t.
					</p>
					<button
						className="btn btn-line btn-sm"
						onClick={signOutClicked}
						type="button"
					>
						<LogOut aria-hidden />
						sign out
					</button>
				</div>
			</VaultHead>

			<PageSection area="pencil" label="resume">
				<div className="vault-stack" data-cursor-anchor="resume">
					<div className="vault-title-row">
						<h2 className="area-title">canonical resume</h2>
						<button className="btn-text" onClick={refresh} type="button">
							<RefreshCcw aria-hidden />
							refresh
						</button>
					</div>
					<p className="vault-url">{publicResumeUrl}</p>
					{currentResume ? (
						<p className="label">
							last uploaded {new Date(currentResume.uploaded).toLocaleString()}{" "}
							· {formatBytes(currentResume.size)}
						</p>
					) : (
						<p className="label">no {resumeKey} yet.</p>
					)}
					<div className="vault-actions">
						<a
							className="btn btn-line btn-sm"
							href={publicResumeUrl}
							rel="noreferrer"
							target="_blank"
						>
							<FileText aria-hidden />
							open resume
							<ArrowUpRight aria-hidden />
						</a>
					</div>
				</div>
			</PageSection>

			<PageSection area="pencil" label="colours">
				<div className="vault-stack">
					<div className="vault-title-row">
						<h2 className="area-title">site colours</h2>
					</div>
					<p className="vault-copy">
						six colours for each mode: paper, ink and the lines between. the
						seven area inks stay as they are. changes preview on this page;
						publish to apply them for everyone.
					</p>
					<VaultSiteColors />
				</div>
			</PageSection>

			<PageSection area="pencil" label={`${sortedFiles.length} in vault`}>
				<div className="vault-stack" id="upload">
					<div className="vault-title-row">
						<h2 className="area-title">add or replace</h2>
					</div>
					<p className="vault-copy">
						type a key, drop a file. existing keys get overwritten without
						ceremony.
					</p>
					<div className="field">
						<label className="field-label" htmlFor="vault-new-key">
							file key
						</label>
						<input
							className="input input-mono"
							id="vault-new-key"
							onChange={onNewFileKeyChange}
							placeholder="resume.pdf"
							spellCheck={false}
							value={newFileKey}
						/>
					</div>
					<VaultFileUpload
						description="pdfs and images. one filename like resume.pdf or sunset.jpg."
						onUpload={uploadNewFile}
						successMessage="filed away."
						targetKey={normalizeKey(newFileKey) || "new-file"}
						uploadButtonLabel="upload to vault"
					/>
				</div>
			</PageSection>

			<PageSection area="pencil" label="files">
				<div className="vault-title-row">
					<h2 className="area-title">the vault</h2>
					<span className="label">
						{sortedFiles.length === 0
							? "empty"
							: `${sortedFiles.length} ${sortedFiles.length === 1 ? "file" : "files"}`}
					</span>
				</div>
				{sortedFiles.length === 0 ? (
					<Empty
						area="pencil"
						href="#upload"
						line="nothing here yet."
						linkLabel="add the first file"
					/>
				) : (
					<ul className="files">
						{sortedFiles.map((file) => (
							<VaultFileRow
								file={file}
								isResume={file.key === resumeKey}
								key={file.key}
								onDelete={deleteFile}
								onFailure={setFailure}
								onRename={renameFile}
								onRenameKeyChange={onRenameKeyChange}
								onUpload={uploadFile}
								renameKey={renameKeys[file.key] ?? file.key}
							/>
						))}
					</ul>
				)}
			</PageSection>

			{status || error ? (
				<div className="wrap cols vault-status">
					<div className="area-body">
						<Notice error={Boolean(error)} message={error ?? status ?? ""} />
					</div>
				</div>
			) : null}
		</>
	);
}

export const Route = createFileRoute("/_site/vault")({
	component: VaultPage,
});
