import json, base64, sys
d = json.load(open("palettes.json"))
b64 = lambda p: base64.b64encode(open(p, "rb").read()).decode()
face = lambda fam, w, p, st="normal": f"@font-face{{font-family:'{fam}';font-weight:{w};font-style:{st};src:url(data:font/woff2;base64,{b64(p)}) format('woff2')}}"
MARK = "M29.29 2 15.5 27H25L16.85 42H14C8.48 42 4 37.52 4 32V12C4 6.48 8.48 2 14 2ZM19.71 46 33.5 21H24L32.15 6H42C43.26 7.67 44 9.75 44 12V36C44 41.52 39.52 46 34 46Z"
chips = list(d["chips"].items())
def panel(p, m):
    c = p[m]
    nav = "".join(f'<span class="chip" style="background:{h}">{t}</span>' for t, (_, h) in zip(["work", "lab", "writing", "about", "contact"], chips))
    sw = "".join(f'<i title="{k}" style="background:{c[k]}"></i>' for k in ("background", "surface", "border", "muted", "foreground", "accent"))
    sq = "".join(f'<b style="background:color-mix(in oklab,{c["accent"]} {s}%,{c["background"]})"></b>' for s in (0, 30, 55, 80, 100, 55, 30, 80, 0, 100, 30, 55))
    return f'''<div class="pn" style="background:{c['background']};color:{c['foreground']};border-color:{c['border']}">
<div class="top"><svg viewBox="4 2 40 44" width="26" height="29"><path fill="{c['accent']}" d="{MARK}"/></svg><span class="wm">stormej</span><span class="md" style="color:{c['muted']}">{m}</span></div>
<div class="nav">{nav}</div>
<p class="hd">I build small tools and <em style="color:{c['accent']}">ship</em> them.</p>
<p class="bd" style="color:{c['muted']}">Mobile, web and the odd thing that probably did not need to exist. <a style="color:{c['accent']}">Read the lab notes</a></p>
<div class="card" style="background:{c['surface']};border-color:{c['border']}"><span>lumen</span><span class="sq">{sq}</span><span class="btn" style="background:{c['accent']};color:{c['background']}">open</span></div>
<div class="sw">{sw}</div></div>'''
rows = "".join(f'<section><h3>{p["label"]}<small>{p["hint"]}</small></h3><div class="pair">{panel(p,"light")}{panel(p,"dark")}</div><code>{p["light"]["background"]} {p["light"]["foreground"]} {p["light"]["accent"]} / {p["dark"]["background"]} {p["dark"]["foreground"]} {p["dark"]["accent"]}</code></section>' for p in d["palettes"])
css = face("Stormej Sans", 400, "/tmp/board/StormejSans-Regular.woff2") + face("Stormej Sans", 500, "/tmp/board/StormejSans-Medium.woff2") + face("Instrument Serif", 400, "/tmp/board/InstrumentSerif-Regular.woff2") + '''
section{margin:0 0 28px;font-family:'Stormej Sans',var(--font-sans)}
h3{font-size:15px;font-weight:500;margin:0 0 10px;color:var(--foreground)}h3 small{font-weight:400;color:var(--muted-foreground);margin-left:10px;font-size:13px}
.pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px}
.pn{border:1px solid;border-radius:14px;padding:18px;min-width:0}
.top{display:flex;align-items:center;gap:9px}.wm{font-weight:500;font-size:21px;letter-spacing:-.02em}.md{margin-left:auto;font:11px var(--font-mono);text-transform:uppercase;letter-spacing:.06em}
.nav{display:flex;flex-wrap:wrap;gap:5px;margin:16px 0 14px}.chip{font:11px var(--font-mono);text-transform:uppercase;letter-spacing:.04em;padding:2px 6px;border-radius:3px;color:#1b1a17}
.hd{font:400 30px/1.08 'Instrument Serif',Georgia,serif;letter-spacing:-.01em;margin:0 0 10px;text-wrap:balance}.hd em{font-style:italic}
.bd{font-size:14px;line-height:1.5;margin:0 0 14px}.bd a{text-decoration:underline;text-underline-offset:3px;white-space:nowrap}
.card{display:flex;align-items:center;gap:10px;border:1px solid;border-radius:10px;padding:10px 12px;font-size:14px;font-weight:500}
.sq{display:flex;gap:3px;margin-left:auto}.sq b{width:9px;height:9px;border-radius:2px}
.btn{font-size:12px;padding:4px 10px;border-radius:999px}
.sw{display:flex;margin-top:14px;border-radius:6px;overflow:hidden}.sw i{flex:1;height:14px}
code{display:block;margin-top:8px;font:11px var(--font-mono);color:var(--muted-foreground);overflow-wrap:anywhere}'''
open("board.html", "w").write(f"<!doctype html><html><head><meta charset=utf-8><style>{css}</style></head><body>{rows}</body></html>")
