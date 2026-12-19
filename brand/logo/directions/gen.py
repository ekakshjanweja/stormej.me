"""Writes the six direction recipes. Run: python3 -I directions/gen.py (from brand/logo)."""
import json, math

BOLT = [[30, 2], [10, 27], [22, 27], [18, 46], [38, 21], [26, 21]]  # the classic bolt on a 48 grid
FAT = [[30, 2], [8, 29], [21, 29], [17, 46], [40, 19], [27, 19]]  # a wider waist, for small holes


def place(points, scale=1.0, rot=0.0, to=(24, 24), about=(24, 24)):
    """Scale and turn a polygon about a point, then move that point to `to`. Rounded to half units."""
    c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
    out = []
    for x, y in points:
        dx, dy = (x - about[0]) * scale, (y - about[1]) * scale
        out.append([round((to[0] + dx * c - dy * s) * 2) / 2, round((to[1] + dx * s + dy * c) * 2) / 2])
    return out


SAGE = {"ink": "#1a1d1a", "paper": "#f5f6f2", "accent": "#3d6a4c", "neutral": "#646c63", "tint": "#ebede7"}
D = {}

# 1. a tile split by a bolt-shaped gap
D["1-split-tile"] = {
    "name": "stormej", "title": "Split tile", "idea": "An app icon struck in two. The gap is the bolt, and the halves have slipped.", "grid": 48,
    "mark": [
        {"shape": "rect", "x": 4, "y": 6, "w": 40, "h": 40, "r": 10},
        {"op": "keep", "shape": "polygon", "points": [[31.5, -2], [50, -2], [50, 50], [12.5, 50], [25, 27], [15.5, 27]]},
        {"shape": "rect", "x": 4, "y": 2, "w": 40, "h": 40, "r": 10},
        {"op": "cut", "shape": "polygon", "points": [[31.5, -2], [50, -2], [50, 6], [27.5, 6]]},
        {"op": "cut", "shape": "polygon", "points": [[31.5, -2], [36.5, -2], [24, 21], [33.5, 21], [17.5, 50], [12.5, 50], [25, 27], [15.5, 27]]},
    ],
    "wordmark": {"text": "stormej", "font": "Inter Tight", "weight": 600, "tracking": -20},
    "lockup": {"mark_scale": 1.9, "gap": 0.7}, "palette": SAGE}

# 2. two layers, front and back, that fall into a bolt
D["2-two-layers"] = {
    "name": "stormej", "title": "Two layers", "idea": "The app and the backend behind it, two sheets that slip into a bolt.", "grid": 48,
    "mark": [
        {"shape": "polygon", "points": [[26, 3], [40, 3], [26, 23], [12, 23]]},
        {"shape": "polygon", "points": [[22, 25], [36, 25], [22, 45], [8, 45]]},
    ],
    "wordmark": {"text": "stormej", "font": "Space Grotesk", "weight": 500, "tracking": -10},
    "lockup": {"mark_scale": 2.0, "gap": 0.7},
    "palette": {"ink": "#14161c", "paper": "#f4f3ef", "accent": "#2f55d4", "neutral": "#6d7078", "tint": "#e4e5ea"}}

# 3. the eye of a storm, seen from above
D["3-storm-eye"] = {
    "name": "stormej", "title": "Eye of the storm", "idea": "A storm seen from above, wound from half circles round a calm centre.", "grid": 48,
    "mark": [
        {"shape": "arc", "cx": 19, "cy": 22, "r": 5, "width": 5, "start": 180, "end": 360},
        {"shape": "arc", "cx": 24, "cy": 22, "r": 10, "width": 5, "start": 0, "end": 180},
        {"shape": "arc", "cx": 19, "cy": 22, "r": 15, "width": 5, "start": 180, "end": 360},
        {"shape": "arc", "cx": 24, "cy": 22, "r": 20, "width": 5, "start": 0, "end": 180},
    ],
    "wordmark": {"text": "stormej", "font": "Instrument Serif", "weight": 400, "tracking": 0},
    "lockup": {"mark_scale": 2.1, "gap": 0.7},
    "palette": {"ink": "#20261f", "paper": "#f3f1ea", "accent": "#b4532a", "neutral": "#76796f", "tint": "#e6e3d8"}}

# 4. the initials, with a bolt for the j's dot
D["4-ej"] = {
    "name": "stormej", "title": "ej", "idea": "The last two letters and his initials, the j dotted with a bolt.", "grid": 48,
    "mark": [
        {"shape": "glyph", "text": "e\u0237", "font": "Bricolage Grotesque", "weight": 800, "x": 5, "y": 39, "cap": 25},
        {"shape": "polygon", "points": place(BOLT, scale=0.36, to=(33, 9.5))},
    ],
    "wordmark": {"text": "stormej", "font": "Bricolage Grotesque", "weight": 700, "tracking": -20},
    "lockup": {"mark_scale": 1.8, "gap": 0.7},
    "palette": {"ink": "#191919", "paper": "#f6f4ee", "accent": "#d9a400", "neutral": "#77736b", "tint": "#ebe7dc"}}

# 5. traced: a disc struck apart, turned so the break falls like a strike
D["5-struck-disc"] = {
    "name": "stormej", "title": "Struck disc", "idea": "A disc struck once: the lower break filled, the rest turned so the cut falls like lightning.", "grid": 48,
    "traced_from": "arena 21635536",
    "mark": [
        {"shape": "rect", "x": 16, "y": 24, "w": 30, "h": 23, "rotate": 28, "about": [24, 24]},
        {"op": "keep", "shape": "circle", "cx": 24, "cy": 24, "r": 16.5},
        {"shape": "trace", "file": "trace/split.svg", "x": 6, "y": 6, "size": 36, "rotate": 28, "about": [24, 24]},
        {"op": "keep", "shape": "circle", "cx": 24, "cy": 24, "r": 16},
    ],
    "wordmark": {"text": "stormej", "font": "Geist", "weight": 600, "tracking": -20},
    "lockup": {"mark_scale": 1.9, "gap": 0.7},
    "palette": {"ink": "#111311", "paper": "#f5f6f2", "accent": "#3d6a4c", "neutral": "#646c63", "tint": "#e3e8e1"}}

# 6. a character: a small storm with a lightning grin
D["6-storm-kid"] = {
    "name": "stormej", "title": "Storm kid", "idea": "A character, not a symbol: a wall socket's face, with a bolt where the earth pin goes.", "grid": 48,
    "mark": [
        {"shape": "rect", "x": 4, "y": 6, "w": 40, "h": 36, "r": 14},
        {"op": "cut", "shape": "rect", "x": 13.5, "y": 13, "w": 5, "h": 9, "r": 2.5},
        {"op": "cut", "shape": "rect", "x": 29.5, "y": 13, "w": 5, "h": 9, "r": 2.5},
        {"op": "cut", "shape": "polygon", "points": place(FAT, scale=0.4, to=(24, 31.5))},
    ],
    "wordmark": {"text": "stormej", "font": "Bagel Fat One", "weight": 400, "tracking": 0},
    "lockup": {"mark_scale": 1.9, "gap": 0.7},
    "palette": {"ink": "#1d1b2a", "paper": "#f7f4ec", "accent": "#e2572b", "neutral": "#7b7786", "tint": "#e9e5f0"}}

for k, v in D.items():
    json.dump(v, open(f"directions/{k}.json", "w"), indent=1)
print(len(D), "recipes")
