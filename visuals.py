"""Inline SVG figures for the full lessons. Each figure is referenced in a lesson as <!--VIS:name-->.

They use the site's colour variables, so they follow the paper, dark and charcoal themes.
"""
import math

FIGS = {}


def fig(name, caption=None):
    def deco(fn):
        FIGS[name] = (fn, caption)
        return fn
    return deco


def esc(s):
    return str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def svg(w, h, body, label):
    return f'<svg viewBox="0 0 {w} {h}" width="{w}" role="img" aria-label="{esc(label)}">{body}</svg>'


def T(x, y, s, cls="", anchor=None, extra=""):
    a = f' text-anchor="{anchor}"' if anchor else ""
    return f'<text x="{x:.1f}" y="{y:.1f}" class="{cls}"{a}{extra}>{s}</text>'


def line(x1, y1, x2, y2, cls="e", extra=""):
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" class="{cls}"{extra}/>'


def arrow(x1, y1, x2, y2, cls="e"):
    ang = math.atan2(y2 - y1, x2 - x1)
    ax, ay = x2 - 9 * math.cos(ang), y2 - 9 * math.sin(ang)
    px, py = -math.sin(ang) * 4, math.cos(ang) * 4
    return (line(x1, y1, x2, y2, cls) +
            f'<polygon points="{x2:.1f},{y2:.1f} {ax + px:.1f},{ay + py:.1f} {ax - px:.1f},{ay - py:.1f}" class="ah"/>')


def node(x, y, label, shape="c", cls="", sub=None, badge=None, r=15):
    on = " on" if cls in ("cur", "sol") else ""
    if shape == "max":
        g = f'<polygon points="{x},{y - r - 2} {x + r + 3},{y + r - 3} {x - r - 3},{y + r - 3}" class="n {cls}"/>'
        ty = y + 3
    elif shape == "min":
        g = f'<polygon points="{x - r - 3},{y - r + 3} {x + r + 3},{y - r + 3} {x},{y + r + 2}" class="n {cls}"/>'
        ty = y - 3
    elif shape == "sq":
        g = f'<rect x="{x - r + 2}" y="{y - r + 2}" width="{2 * r - 4}" height="{2 * r - 4}" class="n leaf {cls}"/>'
        ty = y
    else:
        g = f'<circle cx="{x}" cy="{y}" r="{r}" class="n {cls}"/>'
        ty = y
    out = g + T(x, ty, esc(label), "l" + on)
    if sub is not None:
        out += T(x, y + r + 12, sub, "s")
    if badge is not None:
        out += f'<circle cx="{x + r}" cy="{y - r}" r="8" class="bd"/>' + T(x + r, y - r, badge, "bt")
    return out


def tree(root, dx=48, dy=64, r=15, pad=26, top=30, label="tree", ew=False):
    """root: dict(l, s, c, t, n, w, cut, k). Returns (w, h, body)."""
    pos, leaf = {}, [0]

    def lay(nd, d):
        if not nd.get("k"):
            x = leaf[0] * dx
            leaf[0] += 1
        else:
            xs = [lay(c, d + 1) for c in nd["k"]]
            x = (xs[0] + xs[-1]) / 2
        pos[id(nd)] = (x, d)
        return x
    lay(root, 0)
    maxd = max(d for _, d in pos.values())
    W = (leaf[0] - 1) * dx + 2 * pad
    H = top + maxd * dy + r + 34
    parts = []

    def edges(nd):
        x, d = pos[id(nd)]
        for c in nd.get("k", []):
            cx, cd = pos[id(c)]
            X1, Y1, X2, Y2 = x + pad, top + d * dy + r, cx + pad, top + cd * dy - r
            parts.append(line(X1, Y1, X2, Y2, "e cut" if c.get("cut") else "e"))
            if c.get("cut"):
                mx, my = (X1 + X2) / 2, (Y1 + Y2) / 2
                parts.append(line(mx - 6, my - 6, mx + 6, my + 6, "x") + line(mx - 6, my + 6, mx + 6, my - 6, "x"))
            if c.get("w") is not None:
                parts.append(T((X1 + X2) / 2 + 9, (Y1 + Y2) / 2, c["w"], "w"))
            edges(c)
    edges(root)

    def nodes(nd):
        x, d = pos[id(nd)]
        parts.append(node(x + pad, top + d * dy, nd["l"], nd.get("s", "c"), nd.get("c", ""), nd.get("t"), nd.get("n"), r))
        for c in nd.get("k", []):
            nodes(c)
    nodes(root)
    return W, H, "".join(parts)


def N(l, k=None, **kw):
    d = dict(l=l, **kw)
    if k:
        d["k"] = k
    return d


# ------------------------------------------------------------------ agents ---------
@fig("quad", "The four views of AI. This course works in the bottom-right box.")
def _quad():
    b = ""
    cells = [(0, 0, "Thinking humanly", "Cognitive modelling", "AI modelling human memory errors"), (1, 0, "Thinking rationally", "Laws of thought, logic", "AI proving a theorem"),
             (0, 1, "Acting humanly", "The Turing test", "Siri telling a joke"), (1, 1, "Acting rationally", "The rational agent", "Self-driving car, Google Maps")]
    b += T(215, 18, "HUMANLY", "s", "middle") + T(525, 18, "RATIONALLY", "s", "middle") + T(14, 90, "THINKING", "s", "middle", ' transform="rotate(-90 14 90)"') + T(14, 230, "ACTING", "s", "middle", ' transform="rotate(-90 14 230)"')
    for cx, cy, t, s, ex in cells:
        x, y = 30 + cx * 310, 28 + cy * 140
        b += f'<rect x="{x}" y="{y}" width="300" height="128" rx="8" class="box{" hl" if (cx, cy) == (1, 1) else ""}"/>'
        b += T(x + 150, y + 32, t, "h") + T(x + 150, y + 62, s, "s") + T(x + 150, y + 96, "e.g. " + ex, "s")
    return svg(650, 310, b, "four views of AI")


@fig("agentloop", "An agent senses its environment through sensors and acts on it through actuators. The agent program sits in the middle.")
def _agentloop():
    b = f'<rect x="10" y="12" width="140" height="150" rx="10" class="box"/>' + T(80, 30, "ENVIRONMENT", "s")
    b += f'<rect x="270" y="12" width="320" height="150" rx="10" class="box hl"/>' + T(430, 30, "AGENT", "s")
    b += f'<rect x="300" y="60" width="130" height="62" rx="8" class="box"/>' + T(365, 84, "agent", "h") + T(365, 102, "program", "h")
    b += arrow(150, 55, 300, 80, "e a") + T(225, 52, "percepts", "s", "middle") + T(225, 66, "(sensors)", "s", "middle")
    b += arrow(430, 108, 150, 128, "e a") + T(290, 124, "actions", "s", "middle") + T(290, 140, "(actuators)", "s", "middle")
    b += T(500, 84, "decides which", "s", "middle") + T(500, 100, "action to take", "s", "middle")
    b += T(80, 90, "world", "h") + T(80, 108, "state", "h")
    return svg(600, 176, b, "agent environment loop")


@fig("puzzle8", "Summer 2026 Q1(a): the initial and goal boards. The blank is in the centre, so the start has four successors.")
def _puzzle8():
    def board(x, y, rows, hi=()):
        s = ""
        for i, rw in enumerate(rows):
            for j, v in enumerate(rw):
                blank = v == "_"
                s += f'<rect x="{x + j * 40}" y="{y + i * 40}" width="38" height="38" rx="4" class="box{" hl" if (i, j) in hi else ""}{" blank" if blank else ""}"/>'
                if not blank:
                    s += T(x + j * 40 + 19, y + i * 40 + 20, v, "h")
        return s
    b = T(80, 14, "INITIAL", "s") + board(20, 24, ["123", "8_4", "765"]) + T(330, 14, "GOAL", "s") + board(270, 24, ["281", "_43", "765"])
    b += arrow(150, 84, 255, 84, "e a") + T(205, 74, "4 moves of the blank", "s", "middle")
    b += T(80, 160, "blank up, down, left, right", "s", "middle")
    return svg(400, 172, b, "8-puzzle initial and goal state")


@fig("puzzle_h", "Heuristics on the Summer 2026 board: misplaced tiles (h1 = 5, shown in amber) and Manhattan distances (h2 = 7).")
def _puzzle_h():
    init = ["123", "8_4", "765"]
    goal = ["281", "_43", "765"]
    gp = {v: (i, j) for i, rw in enumerate(goal) for j, v in enumerate(rw)}
    b = T(120, 14, "INITIAL, tiles out of place", "s", "middle")
    dist = {}
    for i, rw in enumerate(init):
        for j, v in enumerate(rw):
            if v == "_":
                b += f'<rect x="{20 + j * 52}" y="{24 + i * 52}" width="50" height="50" rx="5" class="box blank"/>'
                continue
            gi, gj = gp[v]
            mis = (gi, gj) != (i, j)
            d = abs(gi - i) + abs(gj - j)
            dist[v] = d
            b += f'<rect x="{20 + j * 52}" y="{24 + i * 52}" width="50" height="50" rx="5" class="box{" warn" if mis else ""}"/>' + T(45 + j * 52, 46 + i * 52, v, "h")
            if mis:
                b += T(45 + j * 52, 64 + i * 52, f"d={d}", "s")
    b += T(330, 14, "How the two numbers add up", "s", "middle")
    rows = [("tile", "1", "2", "3", "4", "8"), ("misplaced", "1", "1", "1", "1", "1"), ("Manhattan", "2", "1", "1", "1", "2")]
    for ri, rw in enumerate(rows):
        for ci, c in enumerate(rw):
            b += T(268 + ci * 44 if ci else 232, 46 + ri * 30, c, "h" if ri == 0 else ("s" if ci == 0 else "l"), "middle" if ci else "start")
    b += T(268, 150, "h1 = 5", "h", "start") + T(350, 150, "h2 = 7", "h", "start")
    return svg(500, 200, b, "8 puzzle heuristics")


# ------------------------------------------------------------------ uninformed ----
def _order_tree(order):
    nums = {}
    for i, k in enumerate(order, 1):
        nums[k] = i
    tpl = ("S", [("A", [("C", []), ("D", [])]), ("B", [("E", []), ("F", [])])])

    def build(t, path=""):
        lab, kids = t
        key = path + lab
        return N(lab, [build(k, key) for k in kids] or None, n=nums.get(key), c="done" if key in nums else "")
    w, h, body = tree(build(tpl), dx=70, dy=62, label="order")
    return w, h, body


@fig("bfs_order", "BFS on a small tree: the numbers are the order of expansion. Level 1 is finished before level 2 starts.")
def _bfs_order():
    w, h, body = _order_tree(["S", "SA", "SB", "SAC", "SAD", "SBE", "SBF"])
    return svg(w, h, body, "BFS order")


@fig("dfs_order", "DFS on the same tree: it finishes the whole left branch (A, C, D) before it ever opens B.")
def _dfs_order():
    w, h, body = _order_tree(["S", "SA", "SAC", "SAD", "SB", "SBE", "SBF"])
    return svg(w, h, body, "DFS order")


@fig("graph_tree", "Summer 2026 Q2(a): the 8-state graph on the left becomes a 16-node search tree on the right. D, F and G repeat because they are reached by several routes.")
def _graph_tree():
    pos = {"S": (30, 110), "A": (90, 50), "B": (90, 170), "C": (160, 30), "D": (160, 110), "E": (160, 190), "F": (230, 70), "G": (290, 130)}
    edges = [("S", "A", 1), ("S", "B", 4), ("A", "C", 2), ("A", "D", 5), ("B", "D", 1), ("B", "E", 3), ("C", "F", 3), ("D", "F", 2), ("D", "G", 6), ("E", "G", 2), ("F", "G", 1)]
    b = ""
    for u, v, c in edges:
        (x1, y1), (x2, y2) = pos[u], pos[v]
        b += arrow(x1, y1, x2, y2, "e a") if False else line(x1, y1, x2, y2, "e")
        b += T((x1 + x2) / 2, (y1 + y2) / 2 - 6, c, "w")
    for k, (x, y) in pos.items():
        b += node(x, y, k, "c", "sol" if k == "G" else ("cur" if k == "S" else ""), r=13)
    # tree
    def mk(l, g, k=None):
        return N(l, k, t=f"g={g}", c="sol" if l == "G" else "")
    t = N("S", [
        N("A", [N("C", [N("F", [N("G", t="7", c="sol")], t="6")], t="3"), N("D", [N("F", [N("G", t="9", c="sol")], t="8"), N("G", t="12", c="sol")], t="6")], t="1"),
        N("B", [N("D", [N("F", [N("G", t="8", c="sol")], t="7"), N("G", t="11", c="sol")], t="5"), N("E", [N("G", t="9", c="sol")], t="7")], t="4")], t="0")
    w, h, body = tree(t, dx=36, dy=58, r=12, pad=16, top=24)
    ox = 330
    b2 = f'<g transform="translate({ox},0)">{body}</g>'
    b += T(165, 224, "state graph", "s", "middle") + T(ox + w / 2, h + 4, "search tree (g under each node)", "s", "middle")
    return svg(ox + w + 10, max(h + 14, 240), b + b2, "graph and its search tree")


@fig("ids_rounds", "Iterative deepening: each round is DFS with a depth limit. Round 3 (limit 2) already reaches the second level of the tree; nothing is remembered between rounds.")
def _ids_rounds():
    b = ""
    for L in range(4):
        x0 = 10 + L * 190
        b += T(x0 + 85, 14, f"limit {L}", "h", "middle")
        lv = [(1, [85]), (2, [50, 120]), (3, [25, 75, 95, 145])]
        b += node(x0 + 85, 36, "S", "c", "done", r=11)
        if L >= 1:
            for x in (50, 120):
                b += line(x0 + 85, 47, x0 + x, 73, "e") + node(x0 + x, 84, "", "c", "done" if L > 1 else "cut", r=11)
        else:
            b += T(x0 + 85, 62, "cut", "s", "middle")
        if L >= 2:
            for px, xs in ((50, (30, 70)), (120, (100, 140))):
                for x in xs:
                    b += line(x0 + px, 95, x0 + x, 125, "e") + node(x0 + x, 136, "", "c", "done" if L > 2 else "cut", r=10)
        if L >= 3:
            for x in (30, 70, 100, 140):
                b += line(x0 + x, 146, x0 + x, 170, "e dots")
            b += T(x0 + 85, 192, "...", "s", "middle")
    b += T(10, 214, "Amber outline = at the limit, taken out and goal-tested but not expanded.", "s", "start")
    return svg(790, 226, b, "iterative deepening rounds")


@fig("bidir_meet", "One search to depth d explores a huge cone. Two searches to depth d/2 explore two small cones that meet in the middle.")
def _bidir():
    b = T(150, 14, "ONE SEARCH: b^d nodes", "s", "middle") + T(480, 14, "TWO SEARCHES: 2 b^(d/2) nodes", "s", "middle")
    b += f'<polygon points="20,100 270,28 270,172" class="cone big"/>' + node(20, 100, "S", "c", "cur", r=11) + node(270, 100, "G", "c", "sol", r=11)
    b += f'<polygon points="340,100 470,62 470,138" class="cone"/><polygon points="610,100 480,62 480,138" class="cone alt"/>'
    b += node(340, 100, "S", "c", "cur", r=11) + node(610, 100, "G", "c", "sol", r=11) + T(475, 100, "meet", "s", "middle")
    b += T(150, 196, "depth d", "s", "middle") + T(405, 164, "depth d/2", "s", "middle") + T(545, 164, "depth d/2", "s", "middle")
    return svg(640, 206, b, "bidirectional search")


# ------------------------------------------------------------------ informed ------
@fig("fgh_bars", "Spring 2026 Q3, the three children of S: g is what you paid (blue), h is the guess still to go (amber). A* ranks by the whole bar, f.")
def _fgh():
    rows = [("S-C", 6, 2), ("S-A", 4, 5), ("S-B", 11, 1)]
    b = T(10, 14, "A* looks at g + h", "s", "start")
    for i, (n, g, h) in enumerate(rows):
        y = 28 + i * 44
        b += T(14, y + 14, n, "l", "start") + f'<rect x="70" y="{y}" width="{g * 22}" height="26" class="bg"/>' + f'<rect x="{70 + g * 22}" y="{y}" width="{h * 22}" height="26" class="bh"/>'
        b += T(70 + g * 11, y + 14, f"g={g}", "on") + T(70 + g * 22 + h * 11, y + 14, f"h={h}", "s")
        b += T(70 + (g + h) * 22 + 16, y + 14, f"f={g + h}", "h", "start")
    b += T(70, 170, "S-C (f=8) goes first. Greedy would look at h only and pick S-B (h=1) - the expensive edge.", "s", "start")
    return svg(520, 186, b, "g h f bars")


@fig("ida_thresholds", "Summer 2026 Q3(b): IDA* raises its threshold 3, 5, 6. A node outside the current threshold is cut off (red dashed); the goal LG is found in iteration 3.")
def _ida():
    t = N("root", [N("L", [N("LL", t="f=9", c="cut", cut=True), N("LG", t="f=6", c="sol")], t="f=6", c="done"), N("R", [N("RL", t="f=8", c="cut"), N("RR", t="f=7", c="cut")], t="f=5", c="open")], t="f=3", c="done")
    w, h, body = tree(t, dx=84, dy=70, r=17, pad=40, top=30)
    b = body
    for i, (th, txt) in enumerate([(3, "iteration 1: threshold 3"), (5, "iteration 2: threshold 5"), (6, "iteration 3: threshold 6")]):
        b += T(w + 14, 40 + i * 24, txt, "s", "start")
    b += T(w + 14, 130, "next threshold =", "s", "start") + T(w + 14, 146, "smallest f cut off", "s", "start")
    return svg(w + 190, h + 6, b, "IDA* thresholds")


@fig("rbfs_ct2", "Class Test 2, RBFS. A looks best (9) but its child D costs 13, above the limit 10 set by B, so A is abandoned and backed up to 13. B then leads to the goal.")
def _rbfs():
    t = N("S", [
        N("A", [N("D", t="13", c="cut")], t="9 -> 13", c="cut", w="limit 10"),
        N("B", [N("D", t="15"), N("E", [N("G", t="10", c="sol")], t="10", c="done", w="limit 12")], t="10", c="done"),
        N("C", t="12")], t="9", c="done")
    w, h, body = tree(t, dx=92, dy=72, r=17, pad=44, top=28)
    return svg(w + 20, h + 6, body, "RBFS on class test 2")


@fig("astar_fail", "Why graph search can lose the optimum. B is reached first through C (g = 4) and closed; the cheaper S-A-B (g = 3) arrives later and is thrown away.")
def _astar_fail():
    pos = {"S": (40, 80), "A": (150, 30), "C": (150, 130), "B": (270, 80), "D": (270, 150), "G": (390, 80)}
    ed = [("S", "A", 2), ("S", "C", 2), ("A", "B", 1), ("C", "B", 2), ("C", "D", 2), ("B", "G", 3), ("D", "G", 3)]
    hh = {"S": 6, "A": 4, "C": 3, "B": 1, "D": 1, "G": 0}
    b = ""
    for u, v, c in ed:
        (x1, y1), (x2, y2) = pos[u], pos[v]
        bad = (u, v) == ("A", "B")
        b += line(x1, y1, x2, y2, "e cut" if bad else "e") + T((x1 + x2) / 2 + 4, (y1 + y2) / 2 - 7, c, "w")
    for k, (x, y) in pos.items():
        b += node(x, y, k, "c", "sol" if k == "G" else "", sub=f"h={hh[k]}", r=14)
    b += T(210, 38, "h(A) - h(B) = 3 > cost 1", "bad", "middle")
    return svg(430, 190, b, "inconsistent heuristic")


# ------------------------------------------------------------------ local --------
def _curve(pts):
    d = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    return d


@fig("landscape", "The shapes of a landscape. Hill climbing walks uphill only, so it stops on the first peak or flat area it meets.")
def _landscape():
    xs = list(range(0, 561, 4))

    def f(x):
        return 170 - (38 * math.exp(-((x - 90) / 38) ** 2) + 55 * math.exp(-((x - 240) / 40) ** 2) + 120 * math.exp(-((x - 450) / 34) ** 2) + 8 * x / 560)
    pts = [(x + 20, f(x)) for x in xs]
    b = f'<path d="{_curve(pts)}" class="curve"/>'
    b += f'<path d="{_curve(pts)} L580,190 L20,190 Z" class="area"/>'
    b += node(470, f(450) - 14, "", "c", "sol", r=6) + T(470, f(450) - 30, "global maximum", "s", "middle")
    b += node(110, f(90) - 14, "", "c", "cut", r=6) + T(110, f(90) - 30, "local maximum", "s", "middle")
    b += node(260, f(240) - 14, "", "c", "open", r=6) + T(260, f(240) - 30, "another local max", "s", "middle")
    b += line(330, f(310) - 4, 370, f(310) - 4, "e") if False else ""
    b += T(300, 205, "state space", "s", "middle") + T(8, 90, "score", "s", "middle", ' transform="rotate(-90 8 90)"')
    return svg(590, 214, b, "landscape")


@fig("queens4", "4-queens as local search: rows by column (2, 4, 2, 1). Two pairs attack each other, so h = 2.")
def _queens4():
    rows = [2, 4, 2, 1]
    b = ""
    for i in range(4):
        for j in range(4):
            b += f'<rect x="{30 + j * 44}" y="{20 + i * 44}" width="44" height="44" class="sq {"d" if (i + j) % 2 else ""}"/>'
    for c, r in enumerate(rows):
        b += f'<text x="{52 + c * 44}" y="{43 + (r - 1) * 44}" class="q">Q</text>'
    b += line(52, 87, 140, 87, "e atk") + line(140 + 0, 87, 184, 43 + 44 - 1 + 0, "e atk") if False else ""
    b += line(52, 87, 140, 87, "e atk")  # row 2: columns 1 and 3
    b += line(140, 87, 184, 43, "e atk")  # diagonal columns 3 and 4: row2 -> row1
    for c in range(4):
        b += T(52 + c * 44, 206, f"c{c + 1}", "s", "middle")
    b += T(300, 70, "pair (1,3): same row", "l", "start") + T(300, 96, "pair (3,4): diagonal", "l", "start") + T(300, 130, "h = 2", "h", "start")
    return svg(500, 216, b, "4 queens")


@fig("p_curves", "Simulated annealing: acceptance probability p = e^(dE/T) for a worse move. Hot (T = 10) accepts most small drops; cold (T = 1) accepts almost none.")
def _pcurves():
    b = f'<rect x="50" y="10" width="420" height="180" class="box"/>'
    for t_, cl in ((1, "c1"), (5, "c2"), (10, "c3")):
        pts = []
        for dE in [i * 0.25 for i in range(0, 61)]:
            x = 50 + dE / 15 * 420
            y = 190 - math.exp(-dE / t_) * 180
            pts.append((x, y))
        b += f'<path d="{_curve(pts)}" class="curve {cl}"/>'
    for v in (0, 0.5, 1):
        y = 190 - v * 180
        b += line(46, y, 50, y, "e") + T(40, y, f"{v:g}", "s", "end")
    for dE in (0, 5, 10, 15):
        b += T(50 + dE / 15 * 420, 204, dE, "s", "middle")
    b += T(260, 222, "size of the drop (loss)", "s", "middle") + T(16, 12, "p", "h", "middle")
    b += T(480, 30, "T = 10", "l c3t", "start") + T(480, 56, "T = 5", "l c2t", "start") + T(480, 82, "T = 1", "l c1t", "start")
    b += T(480, 112, "same loss, lower T", "s", "start") + T(480, 128, "= lower p", "s", "start")
    return svg(600, 232, b, "annealing probability curves")



def _panel(x, title, better, worse, p):
    b = f'<rect x="{x}" y="8" width="300" height="258" rx="10" class="box"/>' + T(x + 150, 26, title, "h")
    b += f'<rect x="{x + 60}" y="40" width="180" height="30" rx="6" class="flow"/>' + T(x + 150, 55, "dE = next - current", "l")
    b += line(x + 150, 70, x + 150, 86)
    b += f'<rect x="{x + 40}" y="86" width="220" height="30" rx="6" class="flow q"/>' + T(x + 150, 101, "is the move better?", "l")
    b += line(x + 80, 116, x + 60, 142) + line(x + 220, 116, x + 240, 142)
    b += f'<rect x="{x + 8}" y="142" width="130" height="50" rx="6" class="flow yes"/>' + T(x + 73, 156, better, "l") + T(x + 73, 176, "ACCEPT always", "s")
    b += f'<rect x="{x + 162}" y="142" width="130" height="50" rx="6" class="flow no"/>' + T(x + 227, 156, worse, "l") + T(x + 227, 176, "worse: use p", "s")
    b += line(x + 227, 192, x + 227, 206)
    b += f'<rect x="{x + 150}" y="206" width="146" height="50" rx="6" class="flow"/>' + T(x + 223, 221, p, "l") + T(x + 223, 241, "accept if N < p", "s")
    b += T(x + 73, 222, "equal: accept", "s") + T(x + 73, 238, "(dE = 0)", "s")
    return b


@fig("sa_flow", "The same one-subtraction rule, with the signs flipped. Maximisation wants dE > 0; minimisation wants dE < 0. A worse move is accepted when the random number N is below p.")
def _sa_flow():
    b = _panel(6, "MAXIMISATION", "dE > 0", "dE < 0", "p = e^(dE/T)") + _panel(324, "MINIMISATION", "dE < 0", "dE > 0", "p = e^(-dE/T)")
    return svg(640, 274, b, "simulated annealing decision for maximisation and minimisation")

# ------------------------------------------------------------------ CSP ----------
def _cg(positions, edges, doms, cls=None, r=24):
    b = ""
    for u, v in edges:
        b += line(*positions[u], *positions[v], "e")
    for k, (x, y) in positions.items():
        c = (cls or {}).get(k, "")
        b += node(x, y, k, "c", c, r=r)
        if k in doms:
            b += T(x, y + r + 13, doms[k], "s")
    return b


@fig("triangle", "A CSP drawn as a constraint graph: nodes are variables, edges are not-equal rules, braces hold the domains.")
def _triangle():
    pos = {"A": (110, 30), "B": (40, 130), "C": (180, 130)}
    b = _cg(pos, [("A", "B"), ("A", "C"), ("B", "C")], {"A": "{R,G,B}", "B": "{R,G,B}", "C": "{R,G,B}"})
    b += T(300, 70, "Variables  A, B, C", "l", "start") + T(300, 94, "Domains    {R, G, B}", "l", "start") + T(300, 118, "Constraints A≠B, A≠C, B≠C", "l", "start")
    return svg(560, 180, b, "triangle constraint graph")


@fig("fc_chain", "Forward checking stops at B. Arc consistency carries the news on to C.")
def _fc_chain():
    b = ""
    cols = [("A", 70), ("B", 230), ("C", 390)]
    for k, x in cols:
        b += node(x, 60, k, "c", "", r=22)
    b += line(92, 60, 208, 60, "e") + line(252, 60, 368, 60, "e")
    rows = [("start", ["{R,G}", "{R,G}", "{R,G}"]), ("A = R, forward checking", ["{R}", "{G}", "{R,G}"]), ("A = R, arc consistency", ["{R}", "{G}", "{R}"])]
    for i, (lab, d) in enumerate(rows):
        y = 118 + i * 30
        b += T(8, y, lab, "s", "start")
        for (k, x), dd in zip(cols, d):
            b += T(x + 20 if i == 0 else x + 20, y, dd, "l" if i else "s", "middle")
    b += T(390, 190, "C = G is impossible but FC cannot see it", "bad", "middle") if False else ""
    return svg(470, 214, b, "forward checking versus arc consistency")


@fig("australia", "Australia as a constraint graph with the degree of each region. SA has five neighbours, so MRV with the degree heuristic starts there. Tasmania has none.")
def _australia():
    pos = {"WA": (60, 90), "NT": (160, 50), "SA": (170, 130), "Q": (270, 60), "NSW": (280, 130), "V": (230, 190), "T": (330, 215)}
    ed = [("WA", "NT"), ("WA", "SA"), ("NT", "SA"), ("NT", "Q"), ("SA", "Q"), ("SA", "NSW"), ("SA", "V"), ("Q", "NSW"), ("NSW", "V")]
    deg = {"WA": 2, "NT": 3, "SA": 5, "Q": 3, "NSW": 3, "V": 2, "T": 0}
    b = _cg(pos, ed, {}, {"SA": "cur"}, r=20)
    for k, (x, y) in pos.items():
        b += T(x, y + 33, f"degree {deg[k]}", "s")
    return svg(420, 262, b, "Australia constraint graph")


@fig("bt_tree", "Backtracking on X ≠ Y with D(X) = {1,2}, D(Y) = {1}: X = 1 fails at Y, so undo X = 1 and try X = 2.")
def _bt():
    t = N("{}", [N("X=1", [N("Y=1", c="cut", cut=True)], c="cut"), N("X=2", [N("Y=1", c="sol")], c="done")])
    w, h, body = tree(t, dx=92, dy=66, r=20, pad=40, top=30)
    return svg(w, h, body, "backtracking tree")


# ------------------------------------------------------------------ games --------
def _mm(l, kids, s, **kw):
    return N(l, kids, s=s, **kw)


@fig("minimax_small", "Minimax: MIN picks the smaller leaf in B and C, then MAX picks the larger of 3 and 5. The tempting 9 is never reachable.")
def _mm_small():
    t = N("A", [N("B", [N("3", s="sq"), N("8", s="sq")], s="min", t="3", c="done"), N("C", [N("5", s="sq"), N("9", s="sq")], s="min", t="5", c="done")], s="max", t="5", c="sol")
    w, h, body = tree(t, dx=64, dy=70, r=15, pad=34, top=28)
    return svg(w, h, body, "small minimax tree")


@fig("ab_small", "Alpha-beta on the small tree: after B = 5, alpha = 5 at the root. In C the first leaf 3 gives beta = 3, and 5 ≥ 3, so the leaf 9 is pruned.")
def _ab_small():
    t = N("A", [N("B", [N("5", s="sq"), N("8", s="sq")], s="min", t="[5 | -inf | 5]", c="done"),
                N("C", [N("3", s="sq"), N("9", s="sq", cut=True, c="cut")], s="min", t="[3 | 5 | 3]", c="done")], s="max", t="[5 | 5 | +inf]", c="sol")
    w, h, body = tree(t, dx=90, dy=84, r=15, pad=60, top=28)
    return svg(w + 20, h + 6, body, "alpha beta small tree")


@fig("ab_fall2025", "Fall 2025 Q5(a): the printed tree with alpha-beta. Red crosses are pruned: leaf 2, the two nodes H and I, and the last leaf 5. Root value 5, so MAX moves to D.")
def _ab_fall():
    def L(v, cut=False):
        return N(str(v), s="sq", cut=cut, c="cut" if cut else "")
    t = N("A", [
        N("B", [N("E", [L(4), L(3)], s="max", t="4", c="done"), N("F", [L(6), L(2, True)], s="max", t=">=6", c="done")], s="min", t="4", c="done"),
        N("C", [N("G", [L(2), L(1)], s="max", t="2", c="done"),
                N("H", [L(9), L(5)], s="max", cut=True, c="cut"), N("I", [L(3), L(1)], s="max", cut=True, c="cut")], s="min", t="<=2", c="done"),
        N("D", [N("J", [L(5), L(4)], s="max", t="5", c="done"), N("K", [L(7), L(5, True)], s="max", t=">=7", c="done")], s="min", t="5", c="sol")], s="max", t="5", c="sol")
    w, h, body = tree(t, dx=36, dy=86, r=13, pad=22, top=26)
    return svg(w, h, body, "Fall 2025 alpha beta tree")


@fig("ab_summer2026", "Summer 2026 Q5(a): the root A is a MIN node. C's value is at least 5, above the 2 that MIN already has from B, so G and H are pruned.")
def _ab_summer():
    def L(v, cut=False):
        return N(str(v), s="sq", cut=cut, c="cut" if cut else "")
    t = N("A", [
        N("B", [N("D", [L(5), L(7), L(1)], s="min", t="1", c="done"), N("E", [L(9), L(2)], s="min", t="2", c="done")], s="max", t="2", c="done"),
        N("C", [N("F", [L(5), L(10)], s="min", t="5", c="done"),
                N("G", [L(12), L(6)], s="min", cut=True, c="cut"), N("H", [L(20)], s="min", cut=True, c="cut")], s="max", t=">=5", c="done")], s="min", t="2", c="sol")
    w, h, body = tree(t, dx=40, dy=84, r=13, pad=24, top=26)
    return svg(w, h, body, "Summer 2026 alpha beta tree")


@fig("ab_max_cut", "The opposite cutoff: the parent is MIN with beta = 4. The right MAX reads 6 first, 6 ≥ 4, so the leaf 2 is pruned.")
def _ab_max():
    t = N("A", [N("B", [N("4", s="sq"), N("3", s="sq")], s="max", t="4", c="done"), N("C", [N("6", s="sq"), N("2", s="sq", cut=True, c="cut")], s="max", t=">=6", c="cut")], s="min", t="4", c="sol")
    w, h, body = tree(t, dx=70, dy=70, r=15, pad=40, top=28)
    return svg(w, h, body, "pruning at a MAX node")


# ------------------------------------------------------------------ printed exam figures ----
def _gt(a, root_min=False):
    """A plain game tree from nested lists, node shapes by depth, no answer marks."""
    def build(x, d):
        if isinstance(x, (int, float)):
            return N(str(x), s="sq")
        return N("", [build(c, d + 1) for c in x], s="min" if (d + (1 if root_min else 0)) % 2 else "max")
    return build(a, 0)


def _plain_tree(a, root_min, dx, label):
    w, h, body = tree(_gt(a, root_min), dx=dx, dy=70, r=13, pad=26, top=26)
    return svg(w, h, body, label)


@fig("q5_fall", "Figure 5(a), Fall 2025: MAX at the root, then MIN, then MAX.")
def _q5_fall():
    return _plain_tree([[[4, 3], [6, 2]], [[2, 1], [9, 5], [3, 1]], [[5, 4], [7, 5]]], False, 34, "Fall 2025 game tree")


@fig("q5_spring", "Spring 2026 Q5: MAX at the root. Some branches have an extra level, so give each node its type by its depth.")
def _q5_spring():
    return _plain_tree([[[5, 9], [6, [14, 10], 2], [12, [7, 16]]], [[2, 6], [15, 9, 7]]], False, 36, "Spring 2026 game tree")


@fig("q5_summer", "Summer 2026 Q5: the root A is a MIN node, then MAX, then MIN. Leaf values as printed.")
def _q5_summer():
    return _plain_tree([[[5, 7, 1], [9, 2]], [[5, 10], [12, 6], [20]]], True, 40, "Summer 2026 game tree")


@fig("q4a_fall", "Figure 4(a), Fall 2025: Santa is at A (E = 22). The eight neighbours are checked in alphabetical order, P first.")
def _q4a_fall():
    cx, cy, R = 190, 120, 88
    order = [("R", 20, -90), ("W", 13, -45), ("Q", 13, 0), ("U", 21, 45), ("T", 25, 90), ("S", 9, 135), ("P", 17, 180), ("V", 11, -135)]
    b = ""
    for nm, v, ang in order:
        x, y = cx + R * math.cos(math.radians(ang)), cy + R * math.sin(math.radians(ang)) * 0.95
        b += arrow(cx, cy, cx + (x - cx) * 0.72, cy + (y - cy) * 0.72, "e a") + node(x, y, nm, "c", "", sub=f"E = {v}", r=15)
    b += node(cx, cy, "A", "c", "cur", sub="E = 22", r=17)
    return svg(380, 250, b, "Fall 2025 simulated annealing neighbours")


def _bumps(peaks, base, W, H, noise=0.0):
    pts = []
    for x in range(0, W + 1, 4):
        y = base
        for px, ph, pw in peaks:
            y -= ph * math.exp(-((x - px) / pw) ** 2)
        pts.append((x + 20, y))
    return pts


@fig("q4b_fall", "Figure 4(b), Fall 2025: the objective function over the state space. The marked point is the start, on the slope of the first small hill; the hills get taller to the right.")
def _q4b_fall():
    pts = _bumps([(90, 50, 30), (200, 85, 30), (310, 110, 28), (440, 165, 30)], 195, 540, 220)
    b = f'<path d="{_curve(pts)}" class="curve"/>'
    sx, sy = min(pts, key=lambda q: abs(q[0] - 82))
    b += node(sx, sy, "", "c", "cur", r=6) + T(sx, sy - 18, "start", "s", "middle")
    b += T(300, 218, "state space", "s", "middle") + T(8, 100, "objective", "s", "middle", ' transform="rotate(-90 8 100)"')
    return svg(580, 228, b, "Fall 2025 objective function curve")


@fig("q41_spring", "Figure 4.1, Spring 2026 (maximisation, T = 2): A is the current node at t = 0; B is checked at t = 1, then C, then D.")
def _q41():
    t = N("A", [N("B", t="E = 12"), N("C", t="E = 14"), N("D", t="E = 18")], t="E = 15", c="cur")
    w, h, body = tree(t, dx=110, dy=88, r=20, pad=60, top=34)
    return svg(w + 20, h + 8, body, "Spring 2026 annealing tree")


@fig("q42_spring", "Figure 4.2, Spring 2026: hill climbing on a minimisation problem. The points A to E are marked on the state axis; the curve is redrawn approximately from the printed figure.")
def _q42():
    # build the curve from key points instead of sums, so the shape is explicit
    key = [(0, 60), (30, 70), (62, 105), (95, 70), (125, 62), (160, 82), (190, 66), (225, 130), (260, 92), (290, 110), (320, 90), (345, 112), (375, 52), (440, 52)]
    path = "M" + " L".join(f"{x + 20},{y + 10}" for x, y in key)
    b = f'<path d="{path}" class="curve"/>'
    marks = [("A", 62), ("B", 125), ("C", 190), ("D", 225), ("E", 375)]
    for nm, x in marks:
        b += line(x + 20, 14, x + 20, 150, "e dots") + T(x + 20, 162, nm, "l")
    b += T(240, 186, "state space", "s", "middle") + T(8, 80, "utility value", "s", "middle", ' transform="rotate(-90 8 80)"')
    return svg(500, 196, b, "Spring 2026 hill climbing curve")


# ------------------------------------------------------------------ Summer 2025 (252) ----
@fig("grid252", "Summer 2025 Q2: the 3 x 3 warehouse. Grey cells are blocked. The only way into G is through (2,0), so every algorithm returns the same path.")
def _grid252():
    c = 58
    ox, oy = 40, 20
    blocked = {(1, 1), (1, 2), (2, 2)}
    b = ""

    def cell(x, y):
        return ox + x * c, oy + (2 - y) * c
    for x in range(3):
        for y in range(3):
            px, py = cell(x, y)
            cls = "box"
            if (x, y) in blocked:
                cls = "box blank"
            b += f'<rect x="{px}" y="{py}" width="{c}" height="{c}" rx="4" class="{cls}"/>'
            b += T(px + c / 2, py + c - 5, f"({x},{y})", "s")
    for (x, y), lab, cl in (((0, 0), "S", "cur"), ((2, 1), "G", "sol")):
        px, py = cell(x, y)
        b += node(px + c / 2, py + c / 2 - 9, lab, "c", cl, r=15)
    for (x, y) in blocked:
        px, py = cell(x, y)
        b += T(px + c / 2, py + c / 2 - 9, "blocked", "s")
    path = [(0, 0), (1, 0), (2, 0), (2, 1)]
    for p_, q_ in zip(path, path[1:]):
        (x1, y1), (x2, y2) = cell(*p_), cell(*q_)
        cx1, cy1, cx2, cy2 = x1 + c / 2, y1 + c / 2 - 9, x2 + c / 2, y2 + c / 2 - 9
        d = math.hypot(cx2 - cx1, cy2 - cy1)
        ux, uy = (cx2 - cx1) / d, (cy2 - cy1) / d
        b += arrow(cx1 + ux * 17, cy1 + uy * 17, cx2 - ux * 17, cy2 - uy * 17, "e a")
    b += T(ox + 3 * c / 2, oy + 3 * c + 16, "x to the right, y upward", "s", "middle")
    return svg(ox * 2 + 3 * c, oy + 3 * c + 30, b, "warehouse grid")


@fig("g252", "Summer 2025 Q3: S is the start, G the goal. Directed edges with costs: S-D 4, S-B 2, S-E 7, B-D 8, B-E 1, B-C 3, D-E 6, E-G 2, C-G 5.")
def _g252():
    pos = {"D": (50, 40), "E": (190, 40), "G": (330, 40), "S": (50, 150), "B": (190, 150), "C": (330, 150)}
    ed = [("D", "E", 6), ("E", "G", 2), ("S", "D", 4), ("B", "E", 1), ("C", "G", 5), ("S", "B", 2), ("B", "C", 3), ("S", "E", 7), ("B", "D", 8)]
    b = ""
    for u, v, c in ed:
        (x1, y1), (x2, y2) = pos[u], pos[v]
        dx, dy = x2 - x1, y2 - y1
        L = math.hypot(dx, dy)
        ux, uy = dx / L, dy / L
        f = 0.3 if (u, v) in (("S", "E"), ("B", "D")) else 0.5
        b += arrow(x1 + ux * 17, y1 + uy * 17, x2 - ux * 17, y2 - uy * 17, "e a") + T(x1 + dx * f + (-uy) * 11, y1 + dy * f + ux * 11, c, "w")
    for k, (x, y) in pos.items():
        b += node(x, y, k, "c", "cur" if k == "S" else "sol" if k == "G" else "", r=16)
    return svg(380, 196, b, "Summer 2025 Q3 graph")


@fig("q4_252", "Summer 2025 Q4: simulated annealing on a maximisation problem. T = 8 - 2t; the level of the first move is t = 0, the next level t = 1; every random number is 0.5.")
def _q4_252():
    t = N("A", [N("B", [N("D", t="E = 4"), N("G", t="E = 15", c="sol")], t="E = 10"), N("C", [N("F", t="E = 14"), N("H", t="E = 12")], t="E = 13")], t="E = 12", c="cur")
    w, h, body = tree(t, dx=90, dy=92, r=19, pad=60, top=34)
    body += T(w - 10, 62, "t = 0", "s", "end") + T(w - 10, 154, "t = 1", "s", "end")
    return svg(w + 10, h + 8, body, "Summer 2025 annealing tree")


@fig("hallows", "Summer 2025 Q5: the Deathly Hallows symbol with its six regions. Regions that share a boundary are adjacent: 1-2, 1-3, 2-4, 3-4, 3-5, 4-6.")
def _hallows():
    b = '<polygon points="190,18 40,248 340,248" class="box"/>'
    b += '<circle cx="190" cy="168" r="78" class="box" style="fill:var(--Sbg)"/>' + line(190, 18, 190, 248, "e")
    for lab, x, y in (("R1", 172, 70), ("R2", 208, 70), ("R3", 150, 170), ("R4", 230, 170), ("R5", 78, 222), ("R6", 302, 222)):
        b += T(x, y, lab, "l")
    return svg(380, 262, b, "Deathly Hallows regions")


def _q6_tree(ans):
    def lf(label, cut=False, c=None, **kw):
        return N(label, s="sq", cut=cut, c=c if c else ("cut" if cut else ""), **kw)
    if ans:
        left = N("", [N("", [lf("d", True), lf("1", True)], s="max", cut=True, c="cut"), lf("4", True), N("", [lf("c")], s="max", t="c", c="done")], s="min", t="c", c="done")
        mid = N("", [N("", [lf("3", True)], s="max", cut=True, c="cut"), N("", [lf("b"), lf("1")], s="max", t="max(1,b)", c="done")], s="min", t="max(1,b)", c="done")
        right = N("", [lf("3"), N("", [lf("2", True), lf("a")], s="max", t="a", c="done"), lf("4")], s="min", t="3", c="done")
        root = N("", [left, mid, right], s="max", t="3", c="sol")
    else:
        left = N("", [N("", [lf("d", c="cut"), lf("1", c="cut")], s="max", c="cut"), lf("4", c="cut"), N("", [lf("c")], s="max")], s="min")
        mid = N("", [N("", [lf("3", c="cut")], s="max", c="cut"), N("", [lf("b"), lf("1")], s="max")], s="min")
        right = N("", [lf("3"), N("", [lf("2", c="cut"), lf("a")], s="max"), lf("4")], s="min")
        root = N("", [left, mid, right], s="max")
    w, h, body = tree(root, dx=44, dy=82 if ans else 70, r=13, pad=26, top=26)
    return svg(w, h, body, "Summer 2025 game tree")


@fig("q6_252", "Summer 2025 Q6: MAX at the root, then MIN, then MAX. The unknown leaves are a, b, c, d; children are visited from right to left. The red dashed branches are the highlighted ones that must be pruned.")
def _q6_252():
    return _q6_tree(False)


@fig("q6_252_ans", "The answer: with a >= 4, b <= 3, c <= 3 (d anything) alpha-beta, visiting right to left, prunes exactly the red branches. Values under the nodes are the minimax values; the root is 3.")
def _q6_252_ans():
    return _q6_tree(True)


# ------------------------------------------------------------------ build hook ----
def render(name):
    fn, cap = FIGS[name]
    c = f"<figcaption>{esc(cap)}</figcaption>" if cap else ""
    return f'<figure class="vis">{fn()}{c}</figure>'
