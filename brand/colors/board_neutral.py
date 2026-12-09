import json, base64
d = json.load(open("palettes.json"))
b64 = lambda p: base64.b64encode(open(p, "rb").read()).decode()
face = lambda fam, w, p: f"@font-face{{font-family:'{fam}';font-weight:{w};src:url(data:font/woff2;base64,{b64(p)}) format('woff2')}}"
MARK = "M29.29 2 15.5 27H25L16.85 42H14C8.48 42 4 37.52 4 32V12C4 6.48 8.48 2 14 2ZM19.71 46 33.5 21H24L32.15 6H42C43.26 7.67 44 9.75 44 12V36C44 41.52 39.52 46 34 46Z"
tabs = [(t, d["chips"][c]) for t, c in d["tabs"].items()]
ROWS = [("work", "lumen", "a better app for a little light"), ("lab", "strip", "github activity as a film strip"), ("writing", "reverse engineering bluetooth", "notes from the lumen build")]
def panel(p, m):
    c = p[m]; col = dict(tabs)
    nav = "".join(f'<span class="chip" style="background:{h}">{t}</span>' for t, h in tabs)
    rows = "".join(f'<div class="row" style="border-color:{c["border"]}"><span class="chip" style="background:{col[s]}">{s}</span><span class="rt">{t}</span><span class="rd" style="color:{c["muted"]}">{sub}</span></div>' for s, t, sub in ROWS)
    return f'''<div class="pn" style="background:{c['background']};color:{c['foreground']};border-color:{c['border']}">
<div class="top"><svg viewBox="4 2 40 44" width="26" height="29"><path fill="{c['foreground']}" d="{MARK}"/></svg><span class="wm">stormej</span><span class="md" style="color:{c['muted']}">{m}</span></div>
<div class="nav">{nav}</div>
<p class="hd">I build small tools and <em>ship</em> them.</p>
<p class="bd" style="color:{c['muted']}">Mobile, web and the odd thing that probably did not need to exist. <a style="color:{c['foreground']};text-decoration-color:{col['lab']}">Read the lab notes</a></p>
<div class="rows" style="border-color:{c['border']}">{rows}</div>
<div class="foot"><span class="btn" style="background:{c['foreground']};color:{c['background']}">get in touch</span><span class="btn" style="background:{col['contact']};color:#1b1a17">get in touch</span><span class="rd" style="color:{c['muted']}">button: ink or tab colour</span></div></div>'''
ps = [p for i in ("neutral-warm", "neutral-cool") for p in d["palettes"] if p["id"] == i]
rows = "".join(f'<section><h3>{p["label"]}<small>{p["hint"]}</small></h3><div class="pair">{panel(p,"light")}{panel(p,"dark")}</div></section>' for p in ps)
css = face("Stormej Sans", 400, "/tmp/board/StormejSans-Regular.woff2") + face("Stormej Sans", 500, "/tmp/board/StormejSans-Medium.woff2") + face("Instrument Serif", 400, "/tmp/board/InstrumentSerif-Regular.woff2") + '''
section{margin:0 0 28px;font-family:'Stormej Sans',var(--font-sans)}
h3{font-size:15px;font-weight:500;margin:0 0 10px;color:var(--foreground)}h3 small{font-weight:400;color:var(--muted-foreground);margin-left:10px;font-size:13px}
.pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px}
.pn{border:1px solid;border-radius:14px;padding:18px;min-width:0}
.top{display:flex;align-items:center;gap:9px}.wm{font-weight:500;font-size:21px;letter-spacing:-.02em}.md{margin-left:auto;font:11px var(--font-mono);text-transform:uppercase;letter-spacing:.06em}
.nav{display:flex;flex-wrap:wrap;gap:5px;margin:16px 0 14px}.chip{font:11px var(--font-mono);text-transform:uppercase;letter-spacing:.04em;padding:2px 6px;border-radius:3px;color:#1b1a17;white-space:nowrap}
.hd{font:400 30px/1.08 'Instrument Serif',Georgia,serif;letter-spacing:-.01em;margin:0 0 10px;text-wrap:balance}.hd em{font-style:italic}
.bd{font-size:14px;line-height:1.5;margin:0 0 14px}.bd a{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px;white-space:nowrap}
.rows{border-top:1px solid}.row{display:grid;grid-template-columns:64px 1fr;gap:2px 10px;align-items:center;padding:9px 0;border-bottom:1px solid}.row .chip{justify-self:start}
.rt{font-size:14px;font-weight:500}.rd{font-size:12px}.row .rd{grid-column:2}
.foot{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:14px}.btn{font-size:12px;font-weight:500;padding:5px 11px;border-radius:999px}'''
open("board-neutral.html", "w").write(f"<!doctype html><html><head><meta charset=utf-8><style>{css}</style></head><body>{rows}</body></html>")
