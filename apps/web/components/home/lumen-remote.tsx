"use client";

import {
	type ChangeEvent,
	type CSSProperties,
	useCallback,
	useState,
} from "react";

/* a working copy of lumen's white controls: colour temperature and
   brightness, drawn in the site's tokens. kelvin to rgb is Tanner Helland's
   fit of the blackbody curve */

const KELVIN_MIN = 2500;
const KELVIN_MAX = 9900;
const KELVIN_STEP = 100;
const START_KELVIN = 3500;
const START_LEVEL = 80;
const PERCENT = 100;

const clamp = (value: number) => Math.round(Math.min(255, Math.max(0, value)));

function kelvinRgb(kelvin: number) {
	const t = kelvin / 100;
	if (t <= 66) {
		const green = 99.47 * Math.log(t) - 161.12;
		const blue = t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
		return `255 ${clamp(green)} ${clamp(blue)}`;
	}
	const red = 329.7 * (t - 60) ** -0.1332;
	const green = 288.12 * (t - 60) ** -0.0755;
	return `${clamp(red)} ${clamp(green)} 255`;
}

const kelvinLabel = (kelvin: number) => `${kelvin.toLocaleString("en-IN")} k`;

export function LumenRemote() {
	const [kelvin, setKelvin] = useState(START_KELVIN);
	const [level, setLevel] = useState(START_LEVEL);
	const onLevel = useCallback(
		(event: ChangeEvent<HTMLInputElement>) =>
			setLevel(Number(event.target.value)),
		[]
	);
	const onKelvin = useCallback(
		(event: ChangeEvent<HTMLInputElement>) =>
			setKelvin(Number(event.target.value)),
		[]
	);

	const style = {
		"--k-rgb": kelvinRgb(kelvin),
		"--level": level / PERCENT,
	} as CSSProperties;

	return (
		<div className="remote" style={style}>
			<div className="remote-stage">
				<div className="bulb">
					<p className="bulb-read">
						<output>{kelvinLabel(kelvin)}</output>
						<br />
						<output>{level}%</output>
					</p>
				</div>
				<label className="pill">
					<span className="sr-only">lumen brightness</span>
					<span aria-hidden="true" className="pill-fill" />
					<input
						max={PERCENT}
						min={0}
						onChange={onLevel}
						step={1}
						type="range"
						value={level}
					/>
				</label>
			</div>
			<label className="temp">
				<span className="temp-label">
					<span>white</span>
					<output>{kelvinLabel(kelvin)}</output>
				</span>
				<span className="sr-only">lumen colour temperature</span>
				<input
					max={KELVIN_MAX}
					min={KELVIN_MIN}
					onChange={onKelvin}
					step={KELVIN_STEP}
					type="range"
					value={kelvin}
				/>
			</label>
		</div>
	);
}
