import json, sys
d = json.load(open(sys.argv[1]))
def lum(h):
    c = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
def cr(a, b):
    a, b = sorted((lum(a), lum(b)), reverse=True)
    return (a + 0.05) / (b + 0.05)
bad = 0
for p in d["palettes"]:
    for m in ("light", "dark"):
        c = p[m]
        rows = [("text/bg", c["foreground"], c["background"], 4.5), ("text/surface", c["foreground"], c["surface"], 4.5),
                ("quiet/bg", c["muted"], c["background"], 4.5), ("quiet/surface", c["muted"], c["surface"], 4.5),
                ("accent/bg", c["accent"], c["background"], 4.5), ("accent/surface", c["accent"], c["surface"], 4.5),
                ("bg on accent", c["background"], c["accent"], 4.5)]
        out = []
        for n, a, b, need in rows:
            r = cr(a, b); ok = r >= need; bad += not ok
            out.append(f"{n} {r:.1f}{'' if ok else ' FAIL'}")
        print(f"{p['id']:10} {m:5} " + ", ".join(out))
for n, h in d["chips"].items():
    r = cr(d["chipInk"], h); bad += r < 4.5
    print(f"chip {n:10} ink {r:.1f}")
sys.exit(1 if bad else 0)
