import type {ReactNode} from 'react';
import {AbsoluteFill} from 'remotion';
import {useThemeFonts} from '../kit/fonts';
import {bezier, Caption, LINEAR, Push, ramp, whole} from '../kit/motion';
import {minJerk, Pointer, pressAt} from '../kit/pointer';
import {type Scene, Scenes} from '../kit/shot';
import {Soundtrack} from '../kit/soundtrack';
import {type Hex, mix, resolve, stack, type VideoTheme} from '../kit/theme';
import {SFX} from './audio/cues.mjs';
import {MARK, WORDMARK} from './logo';
import themeJson from './theme.json';
import {b, BRIGHT, CAPTIONS, END, FAIL_1, FAIL_2, FOUND, FRAMES, HUE, LEAN, MARK_AT, MEASURE, OPEN, RETRY, RETURN, SCENES, SCOOT, SCROLL, SWEEP, TYPE, WORD_AT} from './timing';

// stormej: the app that shipped with the light can't find it, so he builds one that can, and that is the job.
// Four scenes, each written for this story. Every value is a pure function of the frame.

export const THEME: VideoTheme = resolve(themeJson as Parameters<typeof resolve>[0]);
const T = THEME, D = T.color.dark;
const {w: W, h: H} = T.frame;
const settle = bezier(T.motion.ease.settle), resolveEase = bezier(T.motion.ease.resolve);
const text = stack(T.font.text), display = stack(T.font.display), mono = stack(T.font.mono);
/** Captions, the end card and the browser window share one left edge, and every caption one top. */
const LEFT = 90, CAPTION_Y = 56, TOP = 200;
/** The sizes the theme's four roles (caption 92, display 64, body 24, meta 22) don't cover. Nothing else is used. */
const SIZE = {label: 26, title: 30, lede: 34, big: 44} as const;

const lerp = (a: number, c: number, k: number) => a + (c - a) * k;
/** A drag or a travel from rest to rest: zero speed and zero acceleration at both ends, and no dead time in between. */
const move = (frame: number, [f0, f1]: readonly [number, number]) => minJerk((frame - f0) / (f1 - f0));
/** A bump from rest to 1 and back to rest: zero speed at both ends, so nothing starts at full speed. */
const bump = (k: number) => (k <= 0 || k >= 1 ? 0 : 0.5 - 0.5 * Math.cos(2 * Math.PI * k));
/** A refusal: three shakes side to side that start and end at rest. */
const shake = (frame: number, at: number, len = 26) => {
  const k = (frame - at) / len;
  return k <= 0 || k >= 1 ? 0 : Math.sin(6 * Math.PI * k) * Math.sin(Math.PI * k);
};
/** One line of text giving way to another in the same place: the old one is gone before the new one arrives. */
const swap = (frame: number, at: number) => ({out: 1 - ramp(frame, [at - 5, at - 1], [0, 1]), in: ramp(frame, [at, at + 5], [0, 1])});

// The light's own colours, as its hue slider draws them. They are the product's content, like a photo of it, not
// theme roles: the lamp, the dial and the readout all read this one strip.
const HUES: [number, Hex, string][] = [
  [0, '#f4b27a', 'Warm'], [0.17, '#ffd36b', 'Amber'], [0.34, '#7be36b', 'Lime'], [0.5, '#5fe3b0', 'Mint'],
  [0.66, '#4f7cff', 'Blue'], [0.83, '#b356f5', 'Purple'], [1, '#ff5fa2', 'Rose'],
];
const MINT = 0.5;
const rgbOf = (hex: Hex) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const hexOf = (c: number[]) => `#${c.map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}` as Hex;
/** The colour at a position on the strip, 0 to 1, interpolated in sRGB as CSS gradients are. */
function hueAt(p: number): Hex {
  const x = Math.min(1, Math.max(0, p));
  let i = 0;
  while (i < HUES.length - 2 && x > HUES[i + 1][0]) i++;
  const [p0, c0] = HUES[i], [p1, c1] = HUES[i + 1];
  const k = (x - p0) / (p1 - p0), a = rgbOf(c0), c = rgbOf(c1);
  return hexOf(a.map((v, j) => lerp(v, c[j], k)));
}
const tint = (hex: Hex, k: number, to = 255) => hexOf(rgbOf(hex).map(v => lerp(v, to, k)));
const nameAt = (p: number) => HUES.reduce((best, h) => (Math.abs(h[0] - p) < Math.abs(best[0] - p) ? h : best))[2];
const STRIP = `linear-gradient(90deg, ${HUES.map(([p, c]) => `${c} ${p * 100}%`).join(', ')})`;

/** Where the hue knob is, 0 to 1: at warm, dragged up to purple, then back down to mint. */
const knobPos = (f: number) => 0.83 * move(f, HUE) - (0.83 - MINT) * move(f, SWEEP);
/** The light's brightness, in percent. */
const brightAt = (f: number) => 24 + 72 * move(f, BRIGHT);
/** How connected the app is, 0 to 1: its controls are dim until the light is found. */
const linked = (f: number) => ramp(f, [FOUND, FOUND + 16], [0, 1], settle);

// ─── parts ─────────────────────────────────────────────────────────────────────────────────────────────────────

const PW = 462, PH = 960, BEZEL = 12, SW = PW - 2 * BEZEL;

function Phone({x, y, dark = false, children}: {x: number; y: number; dark?: boolean; children: ReactNode}) {
  const edge = dark ? 2 : 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: PW, height: PH, borderRadius: T.shape.radius.device, background: dark ? D.hair : T.color.ink,
      border: dark ? `${edge}px solid ${D.faint}` : undefined, boxSizing: 'border-box'}}>
      <div style={{position: 'absolute', left: BEZEL - edge, top: BEZEL - edge, width: SW, height: PH - 2 * BEZEL, borderRadius: T.shape.radius.device - BEZEL,
        background: dark ? D.paper : T.color.paper, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 36, top: 22, fontFamily: text, fontWeight: 600, fontSize: T.type.body, color: dark ? D.ink : T.color.ink}}>9:41</div>
        <div style={{position: 'absolute', right: 34, top: 28, width: 34, height: 16, borderRadius: 5, border: `2px solid ${dark ? D.muted : T.color.muted}`, boxSizing: 'border-box'}}>
          <div style={{position: 'absolute', left: 2, top: 2, bottom: 2, width: 20, borderRadius: 2, background: dark ? D.ink : T.color.ink}}/>
        </div>
        {children}
      </div>
    </div>
  );
}

/** The light itself: a round puck light on a foot, switched on, throwing a little of its colour. `level` is how
 * bright, 0 to 1. It is placed by transform, so a slow move never lands on whole pixels. */
const LAMP = {w: 320, h: 420};
function Lamp({x, y, color, level = 1, dark = false, rotate = 7, dy = 0}: {x: number; y: number; color: Hex; level?: number; dark?: boolean; rotate?: number; dy?: number}) {
  const body = dark ? D.hair : T.color.ink;
  const edge = dark ? `2px solid ${D.faint}` : undefined;
  const r = dark ? 290 : 230;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: LAMP.w, height: LAMP.h, transform: `translate(${x}px, ${y + dy}px) rotate(${rotate}deg)`, transformOrigin: `${LAMP.w / 2}px ${LAMP.h}px`}}>
      {/* The light it throws: it is a lamp, this is what it is for. Kept tight so it neither bands nor meets the frame edge. */}
      <div style={{position: 'absolute', left: LAMP.w / 2 - r, top: LAMP.w / 2 - r, width: 2 * r, height: 2 * r, borderRadius: '50%', opacity: dark ? 0.25 + 0.6 * level : 0.5 + 0.3 * level,
        background: `radial-gradient(closest-side, ${color}80, ${color}30 60%, ${color}00)`}}/>
      <div style={{position: 'absolute', left: LAMP.w / 2 - 26, top: 290, width: 52, height: 100, background: body, borderLeft: edge, borderRight: edge, boxSizing: 'border-box'}}/>
      <div style={{position: 'absolute', left: LAMP.w / 2 - 100, bottom: 0, width: 200, height: 40, borderRadius: 20, background: body, border: edge, boxSizing: 'border-box'}}/>
      <div style={{position: 'absolute', left: 0, top: 0, width: LAMP.w, height: LAMP.w, borderRadius: '50%', background: body, border: edge, boxSizing: 'border-box'}}/>
      <div style={{position: 'absolute', left: 24, top: 24, width: LAMP.w - 48, height: LAMP.w - 48, borderRadius: '50%', background: tint(color, 0.3 * level)}}/>
      <div style={{position: 'absolute', left: LAMP.w / 2 - 6, bottom: 14, width: 12, height: 12, borderRadius: 6, background: color}}/>
    </div>
  );
}

/** A fingertip on a phone: a ring that travels like the pointer does, and closes a little while it is down. It
 * carries an edge in the ground's colour, as the arrow pointer does, so it still shows over an ink button. */
function Touch({x, y, down, dark = false}: {x: number; y: number; down: number; dark?: boolean}) {
  const ink = dark ? D.ink : T.color.ink, ground = dark ? D.paper : T.color.paper;
  const r = 30;
  return <div style={{position: 'absolute', left: 0, top: 0, width: 2 * r, height: 2 * r, borderRadius: r, boxSizing: 'border-box', border: `3px solid ${ink}`, outline: `2px solid ${ground}`,
    background: `color-mix(in oklab, ${ink} ${18 + 22 * down}%, transparent)`, transform: `translate(${x - r}px, ${y - r}px) scale(${1 - 0.16 * down})`}}/>;
}

function Bulb({size, color}: {size: number; color: string}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z"/>
    </svg>
  );
}

const Arrow = ({size, color}: {size: number; color: string}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>
);

// ─── 1. hook: the app that shipped with the light ──────────────────────────────────────────────────────────────

const HOOK = {phone: [190, TOP], lamp: [870, 350], button: [28, 604, SW - 56, 78], cm: 15} as const;

/** The light comes closer each time it is refused: a shuffle in, then a lean against the phone. */
const lampX = (f: number) => HOOK.lamp[0] - 135 * move(f, SCOOT) - 66 * move(f, LEAN);

function StockApp({frame}: {frame: number}) {
  const c = T.color;
  // Searching until it fails, again after the retry, until it fails again. The two lines never show together.
  const s1 = swap(frame, FAIL_1), s2 = swap(frame, RETRY + 6), s3 = swap(frame, FAIL_2);
  const searching = frame < FAIL_1 ? s1.out : frame < RETRY + 6 ? 0 : frame < FAIL_2 ? Math.min(s2.in, s3.out) : 0;
  const failed = frame < FAIL_1 ? 0 : frame < RETRY + 6 ? Math.min(s1.in, s2.out) : frame < FAIL_2 ? 0 : s3.in;
  const rings = 1 - ramp(frame, [FAIL_1 - 8, FAIL_1], [0, 1]) + ramp(frame, [RETRY, RETRY + 10], [0, 1]) - ramp(frame, [FAIL_2 - 8, FAIL_2], [0, 1]);
  const nope = shake(frame, FAIL_1) + shake(frame, FAIL_2);
  const down = pressAt(frame, RETRY);
  const pressed = ramp(frame, [RETRY, RETRY + 6], [0, 1], LINEAR) - ramp(frame, [RETRY + 14, RETRY + 26], [0, 1], LINEAR);
  const [bx, by, bw, bh] = HOOK.button;
  const tick = swap(frame, RETRY + 4);
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 84, textAlign: 'center', fontFamily: text, fontWeight: 600, fontSize: SIZE.title, color: c.ink}}>Light Remote</div>
      {/* Three rings leave the bulb, one after another, while it searches. */}
      {[0, 1, 2].map(i => {
        const p = (((frame + 60) / b(2) + i / 3) % 1 + 1) % 1;
        const r = 54 + 136 * p;
        return <div key={i} style={{position: 'absolute', left: SW / 2 - r, top: 270 - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box',
          border: `3px solid ${c.muted}`, opacity: (1 - p) * 0.6 * rings}}/>;
      })}
      <div style={{position: 'absolute', left: SW / 2 - 54, top: 216, width: 108, height: 108, borderRadius: 54, background: c.well, border: `${T.shape.hairline}px solid ${c.hair}`, boxSizing: 'border-box',
        display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Bulb size={52} color={c.muted}/>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 432, textAlign: 'center', fontFamily: text, fontWeight: 500, fontSize: SIZE.title, color: c.ink, opacity: searching}}>
        Searching for lights
        {[0, 1, 2].map(i => <span key={i} style={{opacity: 0.2 + 0.8 * Math.max(0, Math.sin(2 * Math.PI * (frame / 48 - i / 6)))}}>.</span>)}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 420, display: 'flex', justifyContent: 'center', opacity: failed, transform: `translateX(${14 * nope}px)`}}>
        <div style={{padding: '12px 26px', borderRadius: 30, background: c.well, border: `${T.shape.hairline}px solid ${c.hair}`, fontFamily: text, fontWeight: 500, fontSize: SIZE.title, color: c.ink}}>No lights found</div>
      </div>
      <div style={{position: 'absolute', left: 50, right: 50, top: 498, textAlign: 'center', fontFamily: text, fontSize: T.type.body, lineHeight: 1.3, color: c.muted}}>
        Keep your light switched on and close to this phone
      </div>
      <div style={{position: 'absolute', left: bx, top: by, width: bw, height: bh, borderRadius: bh / 2, background: mix(c.ink, c.muted, pressed), transform: `scale(${1 - 0.03 * down})`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: text, fontWeight: 500, fontSize: SIZE.label, color: c.paper}}>Search again</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', fontFamily: mono, fontSize: T.type.body, color: c.muted, whiteSpace: 'pre'}}>
        attempt <span style={{position: 'relative', display: 'inline-block'}}>
          <span style={{opacity: tick.out}}>1</span>
          <span style={{position: 'absolute', left: 0, top: 0, opacity: tick.in}}>2</span>
        </span> of 3
      </div>
    </>
  );
}

/** The hook's fingertip: in from below, a hover, the press, a rest, then out the way it came. */
function hookTouch(frame: number) {
  const [px, py] = HOOK.phone, [bx, by, bw, bh] = HOOK.button;
  const target = {x: px + BEZEL + bx + bw * 0.84, y: py + BEZEL + by + bh * 0.5}, off = {x: 700, y: H + 80};
  const k = move(frame, [RETRY - 56, RETRY - 8]) - move(frame, [RETRY + 22, RETRY + 70]);
  return {x: lerp(off.x, target.x, k), y: lerp(off.y, target.y, k)};
}

function Hook({frame}: {frame: number}) {
  const c = T.color;
  const [px, py] = HOOK.phone, ly = HOOK.lamp[1];
  // The camera pushes in the whole scene and never rests.
  const push = ramp(frame, SCENES.hook, [1, 1.09], LINEAR);
  const p = hookTouch(frame);
  const lx = lampX(frame);
  // The light is right there: it rocks on its foot, hops each time the app says it isn't, and shuffles closer.
  // Leaning on the phone, it stops rocking.
  const hop = -34 * (bump((frame - FAIL_1 - 4) / 26) + bump((frame - FAIL_2 - 4) / 26)) - 12 * [0, 1, 2].reduce((s, i) => s + bump((frame - SCOOT[0] - i * 18) / 18), 0);
  const lean = move(frame, LEAN);
  const rock = 6 + 2.2 * (1 - lean) * Math.sin(frame / 21) - 9 * lean;
  // The one measurement in the scene, in the accent: how far the light is from the phone that can't find it.
  const drawn = ramp(frame, MEASURE, [0, 1], resolveEase);
  const x0 = px + PW + 24, full = lx - 14 - x0, my = ly + LAMP.w / 2;
  const len = Math.max(0, full) * drawn;
  const cm = (f: number) => Math.max(0, Math.round((Math.max(0, lampX(f) - 14 - x0) * ramp(f, MEASURE, [0, 1], resolveEase)) / HOOK.cm));
  const arrive = ramp(frame, [MEASURE[0], MEASURE[0] + 6], [0, 1]);
  // The ruler closes with the gap. The reading stays until it says 0, then goes.
  const ruler = arrive * ramp(full, [8, 36], [0, 1]), reading = arrive * (1 - ramp(frame, [LEAN[1] + 4, LEAN[1] + 16], [0, 1]));
  return (
    <AbsoluteFill>
      <Caption theme={T} {...CAPTIONS.bought} frame={frame} x={LEFT} y={CAPTION_Y}/>
      <Caption theme={T} {...CAPTIONS.lost} frame={frame} x={LEFT} y={CAPTION_Y}/>
      <Push scale={push} max={1.09} origin={[px + PW / 2, py]} style={{left: 0, top: 0}}>
        <Phone x={px} y={py}><StockApp frame={frame}/></Phone>
        <div style={{position: 'absolute', left: x0, top: my, width: len, height: 3, background: c.accent, opacity: ruler}}/>
        <div style={{position: 'absolute', left: x0, top: my - 11, width: 3, height: 25, background: c.accent, opacity: ruler}}/>
        <div style={{position: 'absolute', left: x0 + len - 3, top: my - 11, width: 3, height: 25, background: c.accent, opacity: ruler}}/>
        {/* The reading sits above the light, clear of it as it closes in. */}
        <div style={{position: 'absolute', left: x0, top: ly - 106, fontFamily: mono, fontWeight: 500, fontSize: SIZE.big, color: c.accent, whiteSpace: 'pre', opacity: reading}}>
          {cm(whole(frame))} cm away
        </div>
        <Lamp x={lx} y={ly} color={HUES[0][1]} level={0.5} rotate={rock} dy={hop}/>
        <Touch x={p.x} y={p.y} down={pressAt(frame, RETRY)}/>
      </Push>
    </AbsoluteFill>
  );
}

// ─── 2. lumen: the one he built ────────────────────────────────────────────────────────────────────────────────

// Mirrored from the hook on purpose: a different app, a different frame.
const LUMEN = {phone: [740, TOP], lamp: [230, 380], dial: [170, 330, 138], pill: [332, 192, 76, 280], strip: [30, 646, SW - 60, 48]} as const;
/** The finger lands this many frames into each drag, as the thing under it starts to move, not before. */
const LAND = 6;

function LumenApp({frame}: {frame: number}) {
  const pos = knobPos(frame), color = hueAt(pos), pct = brightAt(frame), on = linked(frame);
  const [dx, dy, dr] = LUMEN.dial, [px, py, pw, ph] = LUMEN.pill, [sx, sy, sw, sh] = LUMEN.strip;
  // The dial's highlight goes round as the hue turns, so the dial reads as turning.
  const a = -2.2 + pos * 4.4;
  const dial = mix(D.hair, color, on);
  const hi = mix(D.faint, tint(color, 0.45), on);
  const held = [HUE, SWEEP].reduce((s, [f0, f1]) => s + ramp(frame, [f0, f0 + LAND], [0, 1], resolveEase) - ramp(frame, [f1, f1 + 8], [0, 1], resolveEase), 0);
  const kx = sx + sh / 2 + pos * (sw - sh);
  const readout = swap(frame, FOUND);
  const line = {position: 'absolute', left: 30, top: 128, fontFamily: text, fontSize: T.type.body, color: D.muted, whiteSpace: 'pre'} as const;
  // Where the hook said "No lights found", this says found, and keeps saying it.
  const pop = ramp(frame, [FOUND, FOUND + 22], [0, 1], settle);
  return (
    <>
      <div style={{position: 'absolute', left: 30, top: 76, fontFamily: text, fontWeight: 600, fontSize: SIZE.lede, color: D.ink}}>My light</div>
      <div style={{position: 'absolute', right: 26, top: 74, padding: '9px 18px', borderRadius: 26, border: `2px solid ${D.accent}`, fontFamily: text, fontWeight: 500, fontSize: SIZE.label, color: D.accent,
        whiteSpace: 'pre', opacity: ramp(frame, [FOUND, FOUND + 6], [0, 1]), transform: `scale(${0.7 + 0.3 * pop})`, transformOrigin: '100% 50%'}}>
        <span style={{display: 'inline-block', width: 14, height: 14, borderRadius: 7, marginRight: 10, background: D.accent}}/>Light found
      </div>
      <div style={{...line, opacity: frame < FOUND ? readout.out : 0}}>Finding your light</div>
      <div style={{...line, opacity: frame < FOUND ? 0 : readout.in, fontVariantNumeric: 'tabular-nums'}}>
        {Math.round(brightAt(whole(frame)))}% · {nameAt(knobPos(whole(frame)))}
      </div>
      <div style={{position: 'absolute', left: dx - dr, top: dy - dr, width: 2 * dr, height: 2 * dr, borderRadius: '50%',
        background: `radial-gradient(circle at ${50 + 24 * Math.cos(a)}% ${50 + 24 * Math.sin(a)}%, ${hi}, ${dial} 62%)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <svg width={56} height={56} viewBox="0 0 24 24" fill="none" stroke={mix(D.muted, D.paper, on)} strokeWidth={2.2} strokeLinecap="round"><path d="M12 4v8M7.5 6.8a7 7 0 1 0 9 0"/></svg>
      </div>
      {/* Brightness, as a pill that fills from the bottom. */}
      <div style={{position: 'absolute', left: px, top: py, width: pw, height: ph, borderRadius: pw / 2, background: D.hair, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${pct}%`, background: mix(D.faint, tint(color, 0.3), on)}}/>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 18, display: 'flex', justifyContent: 'center'}}><Bulb size={30} color={D.paper}/></div>
      </div>
      <div style={{position: 'absolute', left: 30, top: 510, width: SW - 60, height: 62, borderRadius: 31, background: D.hair, display: 'flex', alignItems: 'center', padding: 6, boxSizing: 'border-box'}}>
        {['White', 'Color', 'Effects'].map((tab, i) => (
          <div key={tab} style={{flex: 1, height: 50, borderRadius: 25, display: 'flex', alignItems: 'center', justifyContent: 'center', background: i === 1 ? D.faint : undefined,
            fontFamily: text, fontWeight: 500, fontSize: T.type.body, color: i === 1 ? D.ink : D.muted}}>{tab}</div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 30, top: 600, fontFamily: text, fontSize: T.type.body, color: D.muted}}>Hue</div>
      <div style={{position: 'absolute', left: sx, top: sy, width: sw, height: sh, borderRadius: sh / 2, background: STRIP, opacity: 0.35 + 0.65 * on}}/>
      <div style={{position: 'absolute', left: -29, top: sy + sh / 2 - 29, width: 58, height: 58, borderRadius: 29, background: mix(D.muted, color, on), border: `5px solid ${D.ink}`, boxSizing: 'border-box',
        transform: `translateX(${kx}px) scale(${1 + 0.14 * held})`}}/>
      {[0.83, 0.66, 0.5, 0.17, 1].map((s, i) => (
        <div key={s} style={{position: 'absolute', left: 30 + i * 80, top: 740, width: 60, height: 60, borderRadius: 30, background: HUES.find(h => h[0] === s)![1], opacity: 0.35 + 0.65 * on}}/>
      ))}
    </>
  );
}

/** Lumen's fingertip never teleports: it comes in from the side as the light is found, drags the hue knob, crosses
 * to the brightness pill, drags that, comes back to the knob, drags it again and rests there until the cut. */
function lumenTouch(frame: number) {
  const [phx, phy] = LUMEN.phone, [sx, sy, sw, sh] = LUMEN.strip, [px, py, pw, ph] = LUMEN.pill;
  const ox = phx + BEZEL, oy = phy + BEZEL;
  const knob = (f: number) => ({x: ox + sx + sh / 2 + knobPos(f) * (sw - sh), y: oy + sy + sh / 2});
  const pill = (f: number) => ({x: ox + px + pw / 2, y: oy + py + ph * (1 - brightAt(f) / 100)});
  const between = (a: {x: number; y: number}, c: {x: number; y: number}, f0: number, f1: number) => {
    const k = move(frame, [f0, f1]);
    return {x: lerp(a.x, c.x, k), y: lerp(a.y, c.y, k)};
  };
  const h = HUE[0] + LAND, br = BRIGHT[0] + LAND, s = SWEEP[0] + LAND;
  if (frame < h) return between({x: W + 70, y: oy + sy + 120}, knob(h), FOUND + 6, h);
  if (frame < HUE[1]) return knob(frame);
  if (frame < br) return between(knob(HUE[1]), pill(br), HUE[1], br);
  if (frame < BRIGHT[1]) return pill(frame);
  if (frame < s) return between(pill(BRIGHT[1]), knob(s), BRIGHT[1], s);
  return knob(frame);
}
/** How far the fingertip is down, 0 to 1: it closes onto each drag and opens as it lets go. */
const lumenDown = (f: number) => [HUE, BRIGHT, SWEEP].reduce((s, [f0, f1]) => s + ramp(f, [f0, f0 + LAND], [0, 1], resolveEase) - ramp(f, [f1, f1 + 8], [0, 1], resolveEase), 0);

/** What he reverse engineered, as it happens: each drag goes out as bytes from the phone to the light. Real fields:
 * the hue rides in one byte, the brightness in another. Each one appears sharp beside the phone, holds long enough
 * to read, then crosses. One leaves every 15 frames while a drag runs. */
function Bytes({frame}: {frame: number}) {
  const [phx, phy] = LUMEN.phone, [lx] = LUMEN.lamp;
  const x0 = phx - 26, x1 = lx + LAMP.w + 50, y = phy + 300;
  const out: ReactNode[] = [];
  for (const [f0, f1, of] of [[...HUE, 'hue'], [...BRIGHT, 'level'], [...SWEEP, 'hue']] as [number, number, string][]) {
    for (let at = f0 + 8, i = 0; at < f1 - 6; at += 15, i++) {
      const k = frame - at;
      if (k <= 0 || k >= 46) continue;
      const v = of === 'hue' ? Math.round(knobPos(at) * 255) : Math.round((brightAt(at) / 100) * 255);
      const go = minJerk((k - 14) / 30);
      out.push(
        <div key={`${f0}-${i}`} style={{position: 'absolute', left: -90, top: y + (i % 3) * 56, width: 90, textAlign: 'right', fontFamily: mono, fontWeight: 500, fontSize: SIZE.title, color: D.accent,
          opacity: Math.min(ramp(k, [0, 5], [0, 1]), 1 - ramp(k, [38, 46], [0, 1])), transform: `translateX(${lerp(x0, x1, go)}px)`}}>{v.toString(16).toUpperCase().padStart(2, '0')}</div>,
      );
    }
  }
  return <>{out}</>;
}

function Lumen({frame}: {frame: number}) {
  const [px, py] = LUMEN.phone, [lx, ly] = LUMEN.lamp;
  const pos = knobPos(frame), color = hueAt(pos), level = brightAt(frame) / 100;
  // A drift the whole scene, a lean in over the hue drag, a push while the brightness climbs, then back out before
  // the finger returns to the knob. Each is offset from the drag it follows, so the camera carries through the
  // moment a drag rests.
  const push = 1 + ramp(frame, SCENES.lumen, [0, 0.05], LINEAR) + 0.03 * move(frame, [HUE[0] + 12, HUE[1] + 14]) + 0.11 * move(frame, [BRIGHT[0] - 14, BRIGHT[1] - 2])
    - 0.09 * move(frame, [BRIGHT[1] + 4, SWEEP[0] + 10]);
  const p = lumenTouch(frame);
  // The light answers the moment it is found: one hop and a blink brighter.
  const ack = bump((frame - FOUND - 5) / 28);
  return (
    <AbsoluteFill>
      <Caption theme={T} {...CAPTIONS.built} frame={frame} x={LEFT} y={CAPTION_Y} color={D.ink}/>
      <Caption theme={T} {...CAPTIONS.how} frame={frame} x={LEFT} y={CAPTION_Y} color={D.ink}/>
      <Push scale={push} max={1.2} origin={[620, py]} style={{left: 0, top: 0}}>
        <Lamp x={lx} y={ly} color={color} level={Math.min(1, level + 0.5 * ack)} dark rotate={-6 + 1.4 * Math.sin(frame / 26)} dy={-30 * ack}/>
        <Bytes frame={frame}/>
        <Phone x={px} y={py} dark><LumenApp frame={frame}/></Phone>
        <Touch x={p.x} y={p.y} down={lumenDown(frame)} dark/>
      </Push>
    </AbsoluteFill>
  );
}

// ─── 3. the site: where the rest of the work lives ─────────────────────────────────────────────────────────────

const SITE = {win: [LEFT, TOP, 1110, 1010], bar: 66, pad: 80, scroll: 540, cards: 612, tile: 270, rows: 992} as const;
/** Real sizes from burrow's own screenshot on the site. */
const CACHES: [string, string][] = [['flutter pub cache', '5.57 gb'], ['bun cache', '2.11 gb'], ['xcode derived data', '1.73 gb']];
/** More of his own projects, with the site's own one-line descriptions. */
const MORE: [string, string][] = [['turi', 'ai powered email client'], ['flux', 'real-time visual workspace']];
const HERO = ['early-stage engineer building', 'products from idea to production.'];
const ROW = 76;

/** The page is all there from the first frame, as a page is: the scroll reveals it. The lumen card's light is still
 * on, and the last row of projects is the one that isn't built yet. */
function Page({frame}: {frame: number}) {
  const c = T.color;
  const inner = SITE.win[2] - 2 * SITE.pad, cardW = (inner - 28) / 2;
  const mint = hueAt(MINT);
  const level = 0.8 + 0.16 * Math.sin(frame / 19), a = frame / 34;
  // The empty row answers the pointer: it lifts on the hover and fills with the accent on the press, into the cut.
  const hover = ramp(frame, [OPEN - 14, OPEN - 2], [0, 1], resolveEase), taken = ramp(frame, [OPEN, OPEN + 7], [0, 1], LINEAR);
  const yours = mix(mix(c.paper, c.well, hover) as Hex, c.accent, taken);
  return (
    <div style={{position: 'absolute', left: SITE.pad, top: 0, width: inner}}>
      <div style={{position: 'absolute', left: 0, top: 34, fontFamily: text, fontWeight: 500, fontSize: T.type.body, color: c.ink}}>ekaksh janweja</div>
      <div style={{position: 'absolute', right: 0, top: 35, display: 'flex', gap: 34, fontFamily: text, fontSize: T.type.meta, color: c.muted}}>
        {['work', 'projects', 'blog', 'trove', 'about'].map(l => <span key={l}>{l}</span>)}
      </div>
      <div style={{position: 'absolute', left: 0, top: 118, fontFamily: mono, fontSize: T.type.meta, color: c.muted}}>product · mobile · ai</div>
      <div style={{position: 'absolute', left: 0, top: 156, fontFamily: display, fontSize: T.type.display, lineHeight: 1.06, letterSpacing: '-0.01em', color: c.ink, whiteSpace: 'nowrap'}}>
        {HERO.map(line => <div key={line}>{line}</div>)}
      </div>
      <div style={{position: 'absolute', left: 0, top: 312, width: 860, fontFamily: display, fontSize: SIZE.lede, lineHeight: 1.2, color: c.muted}}>
        i work across product and engineering to turn messy ideas into fast, polished software that people actually use.
      </div>
      <div style={{position: 'absolute', left: 0, top: 424, display: 'flex', gap: 14}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '14px 26px', borderRadius: 30, background: c.ink, color: c.paper, fontFamily: text, fontWeight: 500, fontSize: T.type.meta}}>get in touch <Arrow size={20} color={c.paper}/></div>
        <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '14px 26px', borderRadius: 30, border: `${T.shape.hairline}px solid ${c.hair}`, color: c.ink, fontFamily: text, fontWeight: 500, fontSize: T.type.meta}}>resume <Arrow size={20} color={c.ink}/></div>
      </div>
      <div style={{position: 'absolute', left: 0, top: 556, fontFamily: text, fontWeight: 500, fontSize: SIZE.label, color: c.ink}}>projects</div>
      {/* lumen: the app from the scene before, as its card on the site, the light still on the colour it was left on. */}
      <div style={{position: 'absolute', left: 0, top: SITE.cards, width: cardW}}>
        <div style={{height: SITE.tile, borderRadius: T.shape.radius.panel, background: D.paper, position: 'relative', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 34, top: 28, fontFamily: text, fontWeight: 600, fontSize: SIZE.title, color: D.ink}}>My light</div>
          <div style={{position: 'absolute', left: 34, top: 70, fontFamily: text, fontSize: T.type.meta, color: D.muted}}>96% · Mint</div>
          <div style={{position: 'absolute', left: 60, top: 124, width: 250, height: 250, borderRadius: '50%',
            background: `radial-gradient(circle at ${50 + 22 * Math.cos(a)}% ${42 + 16 * Math.sin(a)}%, ${tint(mint, 0.5)}, ${mint} 62%)`}}/>
          <div style={{position: 'absolute', right: 40, top: 40, width: 64, height: 190, borderRadius: 32, background: D.hair, overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${level * 100}%`, background: tint(mint, 0.3)}}/>
          </div>
        </div>
        <div style={{marginTop: 18, fontFamily: text, fontWeight: 500, fontSize: SIZE.label, color: c.ink}}>lumen</div>
        <div style={{marginTop: 6, fontFamily: text, fontSize: T.type.meta, color: c.muted}}>a better remote for bluetooth led lights</div>
      </div>
      {/* burrow: finished and still, with its own numbers. */}
      <div style={{position: 'absolute', left: cardW + 28, top: SITE.cards, width: cardW}}>
        <div style={{height: SITE.tile, borderRadius: T.shape.radius.panel, background: D.paper, position: 'relative', overflow: 'hidden', padding: '28px 34px', boxSizing: 'border-box'}}>
          <div style={{fontFamily: mono, fontSize: T.type.meta, color: D.muted}}>10.49 gb in 6 caches</div>
          {CACHES.map(([name, size], i) => (
            <div key={name} style={{display: 'flex', justifyContent: 'space-between', marginTop: i ? 16 : 26, paddingBottom: 14, borderBottom: i < CACHES.length - 1 ? `${T.shape.hairline}px solid ${D.hair}` : undefined,
              fontFamily: text, fontSize: T.type.meta, color: D.ink}}>
              <span>{name}</span>
              <span style={{fontFamily: mono, color: D.muted}}>{size}</span>
            </div>
          ))}
        </div>
        <div style={{marginTop: 18, fontFamily: text, fontWeight: 500, fontSize: SIZE.label, color: c.ink}}>burrow</div>
        <div style={{marginTop: 6, fontFamily: text, fontSize: T.type.meta, color: c.muted}}>tiny native mac app for developers</div>
      </div>
      {MORE.map(([name, what], i) => (
        <div key={name} style={{position: 'absolute', left: 0, top: SITE.rows + i * ROW, width: inner, height: ROW, display: 'flex', alignItems: 'center', borderTop: `${T.shape.hairline}px solid ${c.hair}`}}>
          <span style={{width: 250, fontFamily: text, fontWeight: 500, fontSize: SIZE.label, color: c.ink}}>{name}</span>
          <span style={{flex: 1, fontFamily: text, fontSize: T.type.meta, color: c.muted}}>{what}</span>
          <Arrow size={24} color={c.muted}/>
        </div>
      ))}
      <div style={{position: 'absolute', left: -20, top: SITE.rows + MORE.length * ROW + 6, width: inner + 40, height: ROW, padding: '0 20px', boxSizing: 'border-box', display: 'flex', alignItems: 'center',
        borderRadius: T.shape.radius.control, border: `2px solid ${c.accent}`, background: yours, transform: `scale(${1 - 0.015 * pressAt(frame, OPEN)})`}}>
        <span style={{width: 250, fontFamily: text, fontWeight: 500, fontSize: SIZE.label, color: mix(c.accent, c.onAccent, taken)}}>your idea</span>
        <span style={{flex: 1, fontFamily: text, fontSize: T.type.meta, color: mix(c.muted, c.onAccent, taken)}}>get in touch</span>
        <Arrow size={24} color={mix(c.accent, c.onAccent, taken)}/>
      </div>
    </div>
  );
}

/** The site's pointer comes in under the scroll's tail and takes its time to the empty row, landing on bare row,
 * clear of its words. */
const SITE_TRAVEL = [SCROLL[1] - 24, OPEN - 12] as const;
function sitePointer(frame: number) {
  const [wx, wy] = SITE.win;
  const target = {x: wx + SITE.pad + 640, y: wy + SITE.bar + SITE.rows + MORE.length * ROW + 6 + ROW * 0.55 - SITE.scroll}, off = {x: W + 50, y: 700};
  const k = move(frame, SITE_TRAVEL);
  return {x: lerp(off.x, target.x, k), y: lerp(off.y, target.y, k)};
}

function Site({frame}: {frame: number}) {
  const c = T.color;
  const [wx, wy, ww, wh] = SITE.win;
  // Anchored on the shared left edge, so the window never walks off the caption.
  const push = ramp(frame, [SCENES.site[0] - 10, SCENES.site[1]], [1, 1.07], LINEAR);
  const scroll = SITE.scroll * move(frame, SCROLL);
  const p = sitePointer(frame);
  return (
    <AbsoluteFill>
      {/* The scene's own ground, wider than the whip, so no strip of the shot's paper shows while it moves. */}
      <div style={{position: 'absolute', top: 0, bottom: 0, left: -T.motion.whipPx, right: -T.motion.whipPx, background: c.well}}/>
      <Caption theme={T} {...CAPTIONS.job} frame={frame} x={LEFT} y={CAPTION_Y}/>
      <Caption theme={T} {...CAPTIONS.next} frame={frame} x={LEFT} y={CAPTION_Y}/>
      <Push scale={push} max={1.07} origin={[wx, wy]} style={{left: 0, top: 0}}>
        <div style={{position: 'absolute', left: wx, top: wy, width: ww, height: wh, borderRadius: T.shape.radius.panel, background: c.paper, border: `${T.shape.hairline}px solid ${c.hair}`,
          boxSizing: 'border-box', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: SITE.bar, borderBottom: `${T.shape.hairline}px solid ${c.hair}`, background: c.paper}}>
            {[0, 1, 2].map(i => <div key={i} style={{position: 'absolute', left: 26 + i * 24, top: 26, width: 14, height: 14, borderRadius: 7, background: c.faint}}/>)}
            <div style={{position: 'absolute', left: ww / 2 - 220, top: 12, width: 440, height: 42, borderRadius: 21, background: c.well, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: mono, fontSize: T.type.meta, color: c.ink}}>stormej.me</div>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: SITE.bar, bottom: 0, overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, transform: `translate3d(0, ${-scroll}px, 0)`}}><Page frame={frame}/></div>
          </div>
        </div>
        <Pointer theme={T} x={p.x} y={p.y} press={pressAt(frame, OPEN)}/>
      </Push>
    </AbsoluteFill>
  );
}

// ─── 4. end: the mark, the name, the address ───────────────────────────────────────────────────────────────────

function End({frame}: {frame: number}) {
  // The brand's own lockup: the mark 1.9 cap heights tall, 0.7 of a cap height from the name.
  const capPx = 158, k = capPx / WORDMARK.cap;
  const [bx0, by0, bw, bh] = MARK.box;
  const U = (1.9 * capPx) / bh; // px per grid unit of the mark
  const mx = LEFT, my = 250;
  // The cut is the strike: the tile is there on the first frame, large, its halves thrown 6 units apart, and they
  // drive home over the next third of a second. Then, on every beat, they slip a little and come back.
  const struck = ramp(frame, [MARK_AT, MARK_AT + 24], [0, 1], settle);
  let pulse = 0;
  for (let beat = END + b(1.5); beat < FRAMES - 30; beat += b(1)) pulse += bump((frame - beat) / 28);
  const slip = 6 * (1 - struck) - 1.3 * pulse;
  const [vx, vy, vw, vh] = WORDMARK.viewBox.split(' ').map(Number);
  const wordW = vw * k, wordX = mx + bw * U + 0.7 * capPx, wordY = my + (bh * U) / 2 - capPx / 2 + (vy + WORDMARK.cap) * k;
  const reveal = ramp(frame, [WORD_AT, WORD_AT + 34], [0, 1], resolveEase);
  const push = ramp(frame, [END - 10, FRAMES], [1, 1.08], LINEAR);
  const domain = 'stormej.me';
  const typed = Math.max(0, Math.min(domain.length, Math.floor((whole(frame) - TYPE) / 3) + 1));
  // The caret is steady while it types and breathes on the beat after.
  let blink = 0;
  for (let beat = TYPE + b(1.5); beat < FRAMES; beat += b(1)) blink += bump((frame - beat) / 24);
  // The opening comes back changed: the chip is still searching, as the hook's app was, and turns over to found.
  const flip = minJerk((frame - RETURN) / 18);
  const found = minJerk((whole(frame) - RETURN) / 18) >= 0.5;
  const mint = hueAt(MINT);
  const rows = my + bh * U;
  const lampIn = ramp(frame, [WORD_AT + 14, WORD_AT + 46], [0, 1], settle);
  const rise = (at: number, by: number) => `translateY(${(1 - ramp(frame, [at, at + 24], [0, 1], settle)) * by}px)`;
  return (
    <AbsoluteFill>
      <Push scale={push} max={1.08} origin={[mx, my + 180]} style={{left: 0, top: 0}}>
        {/* The light from the opening is back, on mint, where it was left. Its level breathes until the last frame. */}
        <div style={{position: 'absolute', left: 0, top: 0, transform: `translate(930px, ${rows + 100 + (1 - lampIn) * 90}px) scale(0.62)`, transformOrigin: '0 0', opacity: ramp(frame, [WORD_AT + 14, WORD_AT + 24], [0, 1])}}>
          <Lamp x={0} y={0} color={mint} level={0.66 + 0.34 * Math.sin(frame / 15)} dark rotate={5 + 3.2 * Math.sin(frame / 22)}/>
        </div>
        <svg width={bw * U} height={bh * U} viewBox={`${bx0} ${by0} ${bw} ${bh}`} style={{position: 'absolute', left: mx, top: my, overflow: 'visible',
          transform: `scale(${1 + 0.45 * (1 - struck)})`, transformOrigin: '50% 50%'}}>
          <path d={MARK.left} fill={D.ink} transform={`translate(0 ${slip})`}/>
          <path d={MARK.right} fill={D.ink} transform={`translate(0 ${-slip})`}/>
        </svg>
        <div style={{position: 'absolute', left: wordX, top: wordY, width: wordW * reveal, height: vh * k, overflow: 'hidden'}}>
          <svg width={wordW} height={vh * k} viewBox={`${vx} ${vy} ${vw} ${vh}`} style={{position: 'absolute', left: 0, top: 0, transform: `translateX(${(1 - reveal) * -40}px)`}}><path d={WORDMARK.d} fill={D.ink}/></svg>
        </div>
        {/* Who it is, since the site says his name and the mark says stormej. */}
        <div style={{position: 'absolute', left: mx, top: rows + 56, fontFamily: display, fontSize: SIZE.big, whiteSpace: 'nowrap'}}>
          {[['ekaksh', D.ink], ['janweja', D.ink], ['early-stage', D.muted], ['engineer', D.muted]].map(([w, colour], i) => {
            const at = WORD_AT + 14 + i * 5;
            return <span key={w} style={{display: 'inline-block', marginRight: i === 1 ? '0.7em' : '0.24em', color: colour, opacity: ramp(frame, [at, at + 7], [0, 1]), transform: rise(at, 34)}}>{w}</span>;
          })}
        </div>
        <div style={{position: 'absolute', left: mx, top: rows + 166, display: 'flex', alignItems: 'stretch', gap: 24}}>
          <div style={{padding: '18px 30px', borderRadius: T.shape.radius.control, border: `${T.shape.hairline}px solid ${D.faint}`, background: D.well, color: D.ink, fontFamily: mono, fontSize: SIZE.big,
            whiteSpace: 'pre', opacity: ramp(frame, [WORD_AT + 8, WORD_AT + 20], [0, 1]), transform: rise(WORD_AT + 8, 30)}}>
            <span style={{position: 'relative', display: 'inline-block'}}>
              <span style={{visibility: 'hidden'}}>{domain}</span>
              <span style={{position: 'absolute', left: 0, top: 0}}>
                {[...domain.slice(0, typed)].map((ch, i) => <span key={i} style={{opacity: ramp(frame, [TYPE + i * 3, TYPE + i * 3 + 3], [0.4, 1], LINEAR)}}>{ch}</span>)}
                <span style={{display: 'inline-block', width: 4, height: 44, marginLeft: 3, verticalAlign: -7, background: D.ink, opacity: 1 - 0.75 * blink}}/>
              </span>
            </span>
          </div>
          <div style={{width: 330, opacity: ramp(frame, [RETURN - 44, RETURN - 34], [0, 1]), transform: rise(RETURN - 44, 30), display: 'flex'}}>
            <div style={{flex: 1, borderRadius: T.shape.radius.control, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: text, fontWeight: 500, fontSize: SIZE.label,
              border: `${T.shape.hairline}px solid ${D.faint}`, background: D.well, color: D.ink, transform: `perspective(700px) rotateX(${found ? (flip - 1) * 180 : flip * 180}deg)`}}>
              <span style={{display: 'inline-block', width: 16, height: 16, borderRadius: 8, marginRight: 14, background: found ? D.accent : D.faint}}/>
              {found ? '1 light found' : 'Searching for lights'}
            </div>
          </div>
        </div>
      </Push>
    </AbsoluteFill>
  );
}

// ─── the cut ───────────────────────────────────────────────────────────────────────────────────────────────────

// Every scene keeps the blur stack on for its whole length, at one sample count. Stacking samples shifts a ground
// by a level or two (more on ink), and switching it on and off made the ground step each time something moved fast.
const blur = () => T.motion.blur.move;
const scenes: Scene[] = [
  {name: 'Hook', from: SCENES.hook[0], to: SCENES.hook[1], draw: f => <Hook frame={f}/>, whipIn: false, blur},
  {name: 'Lumen', from: SCENES.lumen[0], to: SCENES.lumen[1], dark: true, draw: f => <Lumen frame={f}/>, blur},
  {name: 'Site', from: SCENES.site[0], to: SCENES.site[1], draw: f => <Site frame={f}/>, blur},
  // The cut itself is the end card's arrival, so it doesn't whip.
  {name: 'End', from: SCENES.end[0], to: SCENES.end[1], dark: true, draw: f => <End frame={f}/>, whipIn: false, whipOut: false, blur},
];

export const Stormej = () => {
  useThemeFonts(THEME);
  return (
    <AbsoluteFill style={{background: THEME.color.paper}}>
      <style>{'*{transition:none!important;animation:none!important}'}</style>
      <Scenes theme={THEME} scenes={scenes}/>
      <Soundtrack name="stormej" sfx={SFX}/>
    </AbsoluteFill>
  );
};

export const STORMEJ = {id: 'stormej', component: Stormej, durationInFrames: FRAMES, fps: THEME.frame.fps, width: W, height: H};
