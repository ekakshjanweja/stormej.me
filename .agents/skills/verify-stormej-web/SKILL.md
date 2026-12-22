---
name: verify-stormej-web
description: Launches, drives and photographs the stormej.me website (apps/web, both layouts of the home and every route) to prove a change works in a real browser. Use before calling any change to apps/web or packages/design done.
---

# verify-stormej-web

The surface is a website: a normal layout and "strip", a sideways layout of the home, served by one Cloudflare worker. Everything below runs against a production build on this machine, never against the live site.

## launch

From the repo root. `bun.lock` is not tracked: without one, `bun install` can resolve a `react` that does not match `react-dom` (the worker then fails to start) or a `zod` that sends `tsc` out of memory. Copy `bun.lock` from a checkout that works first.

```sh
bun install --frozen-lockfile
(cd apps/web && bun run build)
cd apps/web && WRANGLER_SEND_METRICS=false bunx wrangler dev \
  -c dist/server/wrangler.json --port 3201 --var SHOW_DEV_STATES:1 \
  --show-interactive-dev-session=false
```

It is ready when `curl -s -o /dev/null -w '%{http_code}' localhost:3201/dev/states` prints `200`. `vite preview` is no substitute: it does not pass `SHOW_DEV_STATES` through, so `/dev/*` answers 404.

Two copies can run side by side on different ports. Pass the port on with `WEB_URL`.

## doctor

```sh
for p in / /work /dev/states /this-page-does-not-exist; do
  curl -s -o /dev/null -w "%{http_code} $p\n" localhost:3201$p
done
```

Expect `200 200 200 404`. A 404 on `/dev/states` means the server started without the variable. Check that the server on the port is yours (`ss -ltnp | grep 3201`) before driving it.

## drive

```sh
node .agents/skills/verify-stormej-web/scripts/drive.mjs <shots-dir>
cd apps/web && node scripts/capture.ts <round> <out-dir>
```

`drive.mjs` does what a visitor does (layouts, theme, tints, search, hover, the github year, snake, the resume, focus, reduced motion, touch) and prints pass or fail for each. `capture.ts` shoots every page at 1440 and 390 in light and dark, and fails on a wrong status, a console error, a missing picture or a sideways scroll. Both exit 1 on a failure. `ONLY=work,blog` shoots a few pages.

They import `playwright`, which the lockfile installs but no package.json names. If it does not resolve, set `CAPTURE_PLAYWRIGHT` for the capture.

## evidence

Keep the drive's output, its screenshots and the capture folder outside the repo, for example `$TMPDIR/verify-stormej-web/<run-id>/`. Open the contact sheets in `<round>/sheets/`, then the true-size slices in `<round>/parts/` for anything you judge.

## cleanup

Stop the `wrangler dev` you started by its own pid or port. Leave other servers alone. Keep the evidence.

## features

See [features/README.md](features/README.md).
