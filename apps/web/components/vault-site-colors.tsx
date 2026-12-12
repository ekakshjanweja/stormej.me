"use client";

import { RotateCcw, Upload } from "lucide-react";
import { type ChangeEvent, useCallback, useEffect, useState } from "react";
import {
	COLOR_KEYS,
	COLOR_LABELS,
	COLOR_PRESETS,
	type ColorKey,
	colorsCss,
	DEFAULT_COLORS,
	isHexColor,
	type ModeColors,
	normalizeColors,
	type SiteColors,
	sameColors,
} from "@/lib/site-colors";

const MODES = ["light", "dark"] as const;
type Mode = (typeof MODES)[number];

/** WCAG AA: 4.5 for text, 3 for the focus ring (a non-text mark) */
const MIN_CONTRAST: Partial<Record<ColorKey, number>> = {
	accent: 3,
	foreground: 4.5,
	muted: 4.5,
};

function luminance(hex: string) {
	const channels = [1, 3, 5].map((index) => {
		const value = Number.parseInt(hex.slice(index, index + 2), 16) / 255;
		return value <= 0.039_28 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
	});
	const [red = 0, green = 0, blue = 0] = channels;
	return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(a: string, b: string) {
	const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return ((high ?? 0) + 0.05) / ((low ?? 0) + 0.05);
}

/** live preview: the layout always renders this tag (app/layout.tsx) */
function previewColors(colors: SiteColors) {
	const style = document.getElementById("site-colors");
	if (style) {
		style.textContent = colorsCss(colors);
	}
}

function ColorRow({
	colorKey,
	mode,
	onChange,
	values,
}: {
	colorKey: ColorKey;
	mode: Mode;
	onChange: (mode: Mode, key: ColorKey, value: string) => void;
	values: ModeColors;
}) {
	const value = values[colorKey];
	const [text, setText] = useState(value);

	// picker edits and resets flow back into the text field
	useEffect(() => setText(value), [value]);

	const onPick = useCallback(
		(event: ChangeEvent<HTMLInputElement>) =>
			onChange(mode, colorKey, event.target.value),
		[mode, colorKey, onChange]
	);
	const onType = useCallback(
		(event: ChangeEvent<HTMLInputElement>) => {
			const next = event.target.value.trim();
			setText(next);
			if (isHexColor(next)) {
				onChange(mode, colorKey, next.toLowerCase());
			}
		},
		[mode, colorKey, onChange]
	);
	// a half-typed value snaps back to the colour actually in use
	const onBlur = useCallback(() => setText(value), [value]);

	const minimum = MIN_CONTRAST[colorKey];
	const ratio = minimum ? contrast(value, values.background) : null;
	const low = ratio !== null && minimum !== undefined && ratio < minimum;
	const id = `color-${mode}-${colorKey}`;

	return (
		<div className="swatch-row">
			<input
				aria-label={`${mode} ${COLOR_LABELS[colorKey]} picker`}
				className="swatch"
				onChange={onPick}
				type="color"
				value={value}
			/>
			<label htmlFor={id}>{COLOR_LABELS[colorKey]}</label>
			<input
				className="input input-mono"
				id={id}
				maxLength={7}
				onBlur={onBlur}
				onChange={onType}
				spellCheck={false}
				value={text}
			/>
			{ratio === null ? (
				<span />
			) : (
				<span
					className="ratio"
					data-low={low ? "" : undefined}
					title={`contrast against the paper; ${minimum} or more passes aa`}
				>
					{ratio.toFixed(1)}
					{low ? " low" : ""}
				</span>
			)}
		</div>
	);
}

type Preset = (typeof COLOR_PRESETS)[number];

/** a preset: its light and dark papers split down a square, each with its ink as a dot */
function PresetButton({
	active,
	onSelect,
	preset,
}: {
	active: boolean;
	onSelect: (id: string) => void;
	preset: Preset;
}) {
	const onClick = useCallback(() => onSelect(preset.id), [onSelect, preset.id]);
	const { dark, light } = preset.colors;

	return (
		<button
			aria-pressed={active}
			className="btn btn-line btn-sm preset"
			onClick={onClick}
			title={preset.hint}
			type="button"
		>
			<span aria-hidden className="preset-chip">
				<span style={{ background: light.background }}>
					<i style={{ background: light.foreground }} />
				</span>
				<span style={{ background: dark.background }}>
					<i style={{ background: dark.foreground }} />
				</span>
			</span>
			{preset.label}
		</button>
	);
}

/**
 * The vault's palette editor: six colours per mode, previewed live on this
 * page, then published for every visitor (app/api/colors/route.ts).
 */
export function VaultSiteColors() {
	const [published, setPublished] = useState<SiteColors | null>(null);
	const [draft, setDraft] = useState<SiteColors>(DEFAULT_COLORS);
	const [status, setStatus] = useState<string | null>(null);
	const [busy, setBusy] = useState(false);

	useEffect(() => {
		const load = async () => {
			try {
				const response = await fetch("/api/colors", { cache: "no-store" });
				const body = (await response.json()) as { colors?: unknown };
				const colors = normalizeColors(body.colors);
				setPublished(colors);
				setDraft(colors);
			} catch {
				setPublished(DEFAULT_COLORS);
				setStatus(
					"couldn't load the published colours; showing the default paper"
				);
			}
		};
		load();
	}, []);

	// preview while editing; leaving the vault puts the published palette back
	useEffect(() => {
		if (published) {
			previewColors(draft);
		}
	}, [draft, published]);
	useEffect(
		() => () => {
			if (published) {
				previewColors(published);
			}
		},
		[published]
	);

	const onChange = useCallback((mode: Mode, key: ColorKey, value: string) => {
		setStatus(null);
		setDraft((current) => ({
			...current,
			[mode]: { ...current[mode], [key]: value },
		}));
	}, []);

	// a preset only fills the editor; nothing changes for visitors until publish
	const selectPreset = useCallback((id: string) => {
		const preset = COLOR_PRESETS.find((item) => item.id === id);
		if (preset) {
			setStatus(null);
			setDraft(preset.colors);
		}
	}, []);

	const discard = useCallback(() => {
		if (published) {
			setDraft(published);
		}
	}, [published]);

	const publish = useCallback(async () => {
		setBusy(true);
		setStatus(null);
		try {
			const response = await fetch("/api/colors", {
				body: JSON.stringify({ colors: draft }),
				credentials: "include",
				headers: { "Content-Type": "application/json" },
				method: "PUT",
			});
			if (!response.ok) {
				throw new Error(`publish failed (${response.status})`);
			}
			setPublished(draft);
			setStatus("published. the site uses these colours now.");
		} catch (error) {
			setStatus(error instanceof Error ? error.message : "publish failed");
		} finally {
			setBusy(false);
		}
	}, [draft]);

	const resetToDefault = useCallback(async () => {
		setBusy(true);
		setStatus(null);
		try {
			const response = await fetch("/api/colors", {
				credentials: "include",
				method: "DELETE",
			});
			if (!response.ok) {
				throw new Error(`reset failed (${response.status})`);
			}
			setPublished(DEFAULT_COLORS);
			setDraft(DEFAULT_COLORS);
			setStatus("back to the default paper.");
		} catch (error) {
			setStatus(error instanceof Error ? error.message : "reset failed");
		} finally {
			setBusy(false);
		}
	}, []);

	if (!published) {
		return (
			<div aria-busy="true" className="palette">
				<p className="label" role="status">
					loading colours...
				</p>
				<div aria-hidden="true" className="skeleton">
					<span className="skeleton-bar mid" />
					<span className="skeleton-bar wide" />
					<span className="skeleton-bar wide" />
				</div>
			</div>
		);
	}

	const changed = !sameColors(draft, published);
	const isDefault = sameColors(published, DEFAULT_COLORS);

	const activePreset = COLOR_PRESETS.find((preset) =>
		sameColors(preset.colors, draft)
	)?.id;

	return (
		<div className="palette">
			<fieldset className="palette-mode">
				<legend className="field-label">presets</legend>
				<div className="presets">
					{COLOR_PRESETS.map((preset) => (
						<PresetButton
							active={preset.id === activePreset}
							key={preset.id}
							onSelect={selectPreset}
							preset={preset}
						/>
					))}
				</div>
			</fieldset>

			<div className="palette-modes">
				{MODES.map((mode) => (
					<fieldset className="palette-mode" key={mode}>
						<legend className="field-label">{mode}</legend>
						{COLOR_KEYS.map((key) => (
							<ColorRow
								colorKey={key}
								key={key}
								mode={mode}
								onChange={onChange}
								values={draft[mode]}
							/>
						))}
					</fieldset>
				))}
			</div>

			<div className="vault-actions">
				<button
					className="btn btn-solid btn-sm"
					disabled={!changed || busy}
					onClick={publish}
					type="button"
				>
					<Upload aria-hidden />
					publish
				</button>
				<button
					className="btn btn-line btn-sm"
					disabled={!changed || busy}
					onClick={discard}
					type="button"
				>
					discard changes
				</button>
				<button
					className="btn btn-line btn-sm"
					disabled={(isDefault && !changed) || busy}
					onClick={resetToDefault}
					type="button"
				>
					<RotateCcw aria-hidden />
					reset to default
				</button>
			</div>

			<p aria-live="polite" className="label">
				{status ??
					(changed
						? "previewing on this page only. publish to apply it everywhere."
						: "")}
			</p>
		</div>
	);
}
