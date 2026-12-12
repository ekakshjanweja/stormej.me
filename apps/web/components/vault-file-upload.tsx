"use client";

import { ArrowUpRight, FileText, ImageIcon, Upload, X } from "lucide-react";
import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";

type UploadStatus = "ready" | "uploading" | "completed" | "error";

interface VaultFileUploadProps {
	compact?: boolean;
	description?: string;
	disabled?: boolean;
	onUpload: (
		file: File,
		onProgress: (progress: number) => void
	) => Promise<void>;
	successMessage?: string;
	targetKey: string;
	uploadButtonLabel?: string;
}

const ACCEPTED_TYPES = "application/pdf,image/*";
const PDF_EXTENSION = /\.pdf$/i;
const IMAGE_EXTENSION = /\.(png|jpe?g|gif|webp|avif|svg)$/i;

const isPdf = (file: File) =>
	file.type === "application/pdf" || PDF_EXTENSION.test(file.name);

const isImage = (file: File) =>
	file.type.startsWith("image/") || IMAGE_EXTENSION.test(file.name);

function PreviewIcon({
	status,
	isImage: image,
}: {
	status: UploadStatus;
	isImage: boolean;
}) {
	if (status === "uploading") {
		return <Upload aria-hidden />;
	}
	if (image) {
		return <ImageIcon aria-hidden />;
	}
	return <FileText aria-hidden />;
}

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

function UploadError({ message }: { message: string }) {
	return (
		<p className="notice notice-error" role="alert">
			<span className="mark">error</span>
			<span>{message}</span>
		</p>
	);
}

/** the picked file: its name, a progress line, a preview, and the button */
function PickedFile({
	compact,
	disabled,
	error,
	file,
	onClear,
	onUpload,
	previewUrl,
	progress,
	status,
	successMessage,
	uploadButtonLabel,
}: {
	compact: boolean;
	disabled?: boolean;
	error: string | null;
	file: File;
	onClear: () => void;
	onUpload: () => void;
	previewUrl: string | null;
	progress: number;
	status: UploadStatus;
	successMessage: string;
	uploadButtonLabel: string;
}) {
	const image = isImage(file);
	const preview = compact ? null : previewUrl;
	const showPercent = status === "uploading" || status === "completed";

	return (
		<div className="vault-stack">
			<div className="picked">
				<span className="picked-icon">
					<PreviewIcon isImage={image} status={status} />
				</span>
				<div>
					<span className="picked-name">{file.name}</span>
					<div
						aria-label={`upload progress for ${file.name}`}
						aria-valuemax={100}
						aria-valuemin={0}
						aria-valuenow={progress}
						className="meter"
						role="progressbar"
					>
						<span style={{ transform: `scaleX(${progress / 100})` }} />
					</div>
				</div>
				<div className="picked-side">
					<span className="label">
						{showPercent ? `${progress}%` : formatBytes(file.size)}
					</span>
					{status === "uploading" ? null : (
						<button
							aria-label={`remove ${file.name}`}
							className="icon-btn"
							onClick={onClear}
							type="button"
						>
							<X aria-hidden />
						</button>
					)}
				</div>
			</div>

			{preview && image ? (
				<div className="plate preview">
					{/* biome-ignore lint/performance/noImgElement: blob: object URL for a locally picked file, nothing for next/image to optimise */}
					{/* biome-ignore lint/correctness/useImageSize: the preview is fluid and the file dimensions are unknown */}
					<img alt="selected file preview" src={preview} />
				</div>
			) : null}

			{preview && isPdf(file) ? (
				<div className="plate preview">
					<iframe src={preview} title="selected pdf preview" />
				</div>
			) : null}

			{status === "completed" ? (
				<p className="notice notice-done" role="status">
					<span className="mark">done</span>
					<span>{successMessage}</span>
				</p>
			) : null}

			{error ? <UploadError message={error} /> : null}

			<div>
				<button
					className={compact ? "btn btn-solid btn-sm" : "btn btn-solid"}
					disabled={disabled || status === "uploading"}
					onClick={onUpload}
					type="button"
				>
					{status === "uploading" ? "uploading..." : uploadButtonLabel}
					<ArrowUpRight aria-hidden />
				</button>
			</div>
		</div>
	);
}

export function VaultFileUpload({
	disabled,
	targetKey,
	description,
	uploadButtonLabel = "upload",
	successMessage = "filed.",
	compact = false,
	onUpload,
}: VaultFileUploadProps) {
	const [selectedFile, setSelectedFile] = useState<File | null>(null);
	const [previewUrl, setPreviewUrl] = useState<string | null>(null);
	const [progress, setProgress] = useState(0);
	const [status, setStatus] = useState<UploadStatus>("ready");
	const [error, setError] = useState<string | null>(null);
	const [isDragging, setIsDragging] = useState(false);
	const filePickerRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		if (!selectedFile) {
			setPreviewUrl(null);
			return;
		}

		const objectUrl = URL.createObjectURL(selectedFile);
		setPreviewUrl(objectUrl);

		return () => URL.revokeObjectURL(objectUrl);
	}, [selectedFile]);

	const chooseFile = useCallback((file?: File) => {
		if (!file) {
			return;
		}

		if (!(isPdf(file) || isImage(file))) {
			setError("only pdfs and images allowed in the vault.");
			setStatus("error");
			return;
		}

		setSelectedFile(file);
		setProgress(0);
		setStatus("ready");
		setError(null);
	}, []);

	const uploadFile = useCallback(async () => {
		if (!selectedFile) {
			setError("pick a file first.");
			setStatus("error");
			return;
		}

		setStatus("uploading");
		setError(null);

		try {
			await onUpload(selectedFile, setProgress);
			setProgress(100);
			setStatus("completed");
		} catch (uploadError) {
			setStatus("error");
			setError(
				uploadError instanceof Error ? uploadError.message : "upload failed."
			);
		}
	}, [onUpload, selectedFile]);

	const clearSelection = useCallback(() => {
		setSelectedFile(null);
		setProgress(0);
		setStatus("ready");
		setError(null);
		if (filePickerRef.current) {
			filePickerRef.current.value = "";
		}
	}, []);

	const onFileInputChange = useCallback(
		(event: React.ChangeEvent<HTMLInputElement>) => {
			chooseFile(event.target.files?.[0]);
		},
		[chooseFile]
	);

	const onDragOver = useCallback((event: React.DragEvent) => {
		event.preventDefault();
		setIsDragging(true);
	}, []);

	const onDragLeave = useCallback((event: React.DragEvent) => {
		event.preventDefault();
		setIsDragging(false);
	}, []);

	const onDropFiles = useCallback(
		(event: React.DragEvent) => {
			event.preventDefault();
			setIsDragging(false);
			chooseFile(event.dataTransfer.files?.[0]);
		},
		[chooseFile]
	);

	const openFilePicker = useCallback(() => filePickerRef.current?.click(), []);

	const runUpload = useCallback(() => {
		uploadFile();
	}, [uploadFile]);

	return (
		<div className="vault-stack">
			<button
				className={compact ? "drop drop-compact" : "drop"}
				data-dragging={isDragging ? "" : undefined}
				disabled={disabled}
				onClick={openFilePicker}
				onDragLeave={onDragLeave}
				onDragOver={onDragOver}
				onDrop={onDropFiles}
				type="button"
			>
				<span className="drop-line">
					<Upload aria-hidden />
					<span>
						drop a file or <span className="ln">browse</span> for{" "}
						<span className="drop-key">{targetKey}</span>
					</span>
				</span>
				<span className="label">{description ?? "pdfs and images."}</span>
			</button>
			<input
				accept={ACCEPTED_TYPES}
				aria-label={`file for ${targetKey}`}
				disabled={disabled}
				hidden
				onChange={onFileInputChange}
				ref={filePickerRef}
				type="file"
			/>

			{selectedFile ? (
				<PickedFile
					compact={compact}
					disabled={disabled}
					error={error}
					file={selectedFile}
					onClear={clearSelection}
					onUpload={runUpload}
					previewUrl={previewUrl}
					progress={progress}
					status={status}
					successMessage={successMessage}
					uploadButtonLabel={uploadButtonLabel}
				/>
			) : null}

			{!selectedFile && error ? <UploadError message={error} /> : null}
		</div>
	);
}
