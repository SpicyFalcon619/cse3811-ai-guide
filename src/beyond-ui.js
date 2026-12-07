/* Visualisers for local search, CSPs and game trees. They register into
   window.EXTRA_WIDGETS, which ui.js merges into its widget table. */
(function () {
  var W = window.EXTRA_WIDGETS = {};

  /* Title-band plates, drawn in the same line style as the rest of the guide. */
  var landPlate = (function () {
    var pts = [], w = 500;
    for (var i = 0; i <= 50; i++) { var x = i / 50; pts.push([20 + x * (w - 40), 190 - 40 * Math.exp(-Math.pow((x - .15) / .08, 2)) - 120 * Math.exp(-Math.pow((x - .72) / .1, 2)) - 70 * Math.exp(-Math.pow((x - .42) / .07, 2))]); }
    return '<svg class="ill" viewBox="0 0 520 220" role="img" aria-label="A state-space landscape"><g class="d"><path style="--i:0" d="M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L') + '"/><path class="t" style="--i:1" d="M20 196 H500"/></g>' +
      '<g class="f"><circle class="fo" cx="89" cy="152" r="7"/><text class="s" x="89" y="132" text-anchor="middle">local max</text><text class="s ox" x="352" y="56" text-anchor="middle">global max</text><text class="s" x="214" y="105" text-anchor="middle">local max</text><text class="s" x="260" y="214" text-anchor="middle">state</text></g></svg>';
  })();
  var auPos = { WA: [70, 115], NT: [170, 50], SA: [190, 140], Q: [290, 60], NSW: [310, 150], V: [250, 200], T: [330, 210] };
  var auCol = { WA: 'B', NT: 'G', SA: 'R', Q: 'B', NSW: 'G', V: 'B', T: 'R' };
  var auE = [['WA', 'NT'], ['WA', 'SA'], ['NT', 'SA'], ['NT', 'Q'], ['SA', 'Q'], ['SA', 'NSW'], ['SA', 'V'], ['Q', 'NSW'], ['NSW', 'V']];
  var cspPlate = '<svg class="ill" viewBox="0 0 380 240" role="img" aria-label="The map of Australia as a constraint graph"><g class="d">' + auE.map(function (e, i) { var a = auPos[e[0]], b = auPos[e[1]]; return '<path style="--i:' + i + '" d="M' + a[0] + ' ' + a[1] + ' L' + b[0] + ' ' + b[1] + '"/>'; }).join('') + '</g><g class="f">' +
    Object.keys(auPos).map(function (v) { var p = auPos[v]; return '<circle class="pc c' + auCol[v] + '" cx="' + p[0] + '" cy="' + p[1] + '" r="21"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" text-anchor="middle" class="pl">' + v + '</text>'; }).join('') + '</g></svg>';
  var gamePlate = (function () {
    var o = '<svg class="ill" viewBox="0 0 520 215" role="img" aria-label="A small game tree"><g class="d">', i = 0, L = [[3, 12, 8], [2, 4, 6], [14, 5, 2]];
    L.forEach(function (g, a) { var mx = 100 + a * 160; o += '<path style="--i:' + (i++) + '" d="M260 56 L' + mx + ' 92"/>'; g.forEach(function (v, b) { o += '<path class="t' + (a === 1 && b > 0 ? ' o' : '') + '" style="--i:' + (i++) + '" d="M' + mx + ' 124 L' + (mx - 45 + b * 45) + ' 172"/>'; }); });
    o += '</g><g class="f"><path class="tri" d="M260 20 L281 56 L239 56Z"/><text x="260" y="50" text-anchor="middle" class="pl">3</text>';
    L.forEach(function (g, a) { var mx = 100 + a * 160, mv = Math.min.apply(null, g); o += '<path class="tri" d="M' + mx + ' 126 L' + (mx + 20) + ' 92 L' + (mx - 20) + ' 92Z"/><text x="' + mx + '" y="108" text-anchor="middle" class="pl">' + mv + '</text>'; g.forEach(function (v, b) { var x = mx - 45 + b * 45; o += '<rect class="lf' + (a === 1 && b > 0 ? ' pr' : '') + '" x="' + (x - 14) + '" y="172" width="28" height="28" rx="2"/><text x="' + x + '" y="191" text-anchor="middle" class="pl">' + v + '</text>'; }); });
    return o + '<text class="s ox" x="500" y="30" text-anchor="end">pruned: 4, 6</text></g></svg>';
  })();
  window.EXTRA_PLATES = {
    local: [landPlate, 'A landscape of states. Height is the score; local search only feels the ground next to it.'],
    hill: [landPlate, 'Hill climbing stops on the first peak it reaches, which is not always the highest.'],
    anneal: [landPlate, 'Accepting a few downhill steps early lets annealing leave the small hills.'],
    csp: [cspPlate, 'Deck 05, slide 10. Variables are nodes, constraints are edges; Tasmania stands alone.'],
    backtrack: [cspPlate, 'One variable per level, skip clashing values, back up at a dead end.'],
    filtering: [cspPlate, 'Cross values off neighbours&rsquo; domains to find dead ends early.'],
    ordering: [cspPlate, 'MRV starts at SA, the region with the most neighbours.'],
    games: [gamePlate, 'MAX moves at the top, MIN below. Values flow up from the leaves.'],
    minimax: [gamePlate, 'The textbook tree: MIN values 3, 2, 2, so MAX plays the left move for 3.'],
    alphabeta: [gamePlate, 'Once B shows a 2, MAX already prefers A&rsquo;s 3: the 4 and 6 are never looked at.']
  };
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var ICON = {
    reset: '<svg viewBox="0 0 24 24"><path d="M4 4v6h6"/><path d="M4.5 15a8 8 0 1 0 2-8.5L4 10"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>'
  };
  function seg(name, label, opts, val) {
    return '<div class="seg" data-seg="' + name + '" role="group" aria-label="' + label + '">' + opts.map(function (o) { return '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (o[0] === val) + '">' + o[1] + '</button>'; }).join('') + '</div>';
  }
  function fmt(x) { return x === null || x === undefined ? '' : x === Infinity ? '+&infin;' : x === -Infinity ? '&minus;&infin;' : String(x); }

  /* A step-through frame shared by the game-tree and CSP visualisers. */
  function Stepper(el, o) {
    var self = this; this.el = el; this.o = o; this.i = 0; this.timer = null;
    el.classList.add('sim', 'xsim');
    el.innerHTML = '<div class="sim-top">' + o.top + '</div>' +
      '<div class="ctrl"><button class="btn" type="button" data-c="reset">' + ICON.reset + 'Restart</button><button class="btn" type="button" data-c="prev">' + ICON.prev + 'Back</button><button class="btn pri" type="button" data-c="next">Next' + ICON.next + '</button><button class="btn" type="button" data-c="play">Play</button><input type="range" min="0" value="0" data-c="range" aria-label="Step"><span class="cnt" data-c="cnt"></span></div>' +
      '<div class="sim-body"><div class="viz"><div class="dock" aria-label="Step controls"><div class="dock-in"><button class="btn pri" type="button" data-d="next" title="Next step">Next' + ICON.next + '</button><button class="btn" type="button" data-d="prev" title="Back one step">' + ICON.prev + 'Back</button><button class="btn" type="button" data-d="reset" title="Restart">' + ICON.reset + 'Start</button><span class="dcnt" data-c="dcnt"></span></div></div><div class="canvas" data-c="canvas"></div><div class="legend">' + (o.legend || '') + '</div></div><div class="side" data-c="side"></div></div>';
    this.c = {}; $$('[data-c]', el).forEach(function (x) { self.c[x.dataset.c] = x; });
    $$('[data-seg]', el).forEach(function (s) {
      s.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; $$('button', s).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); o.opt[s.dataset.seg] = b.dataset.v; self.run(); });
    });
    $$('select[data-sel]', el).forEach(function (s) { s.addEventListener('change', function () { o.opt[s.dataset.sel] = s.value; self.run(); }); });
    this.c.next.addEventListener('click', function () { self.stop(); self.go(self.i + 1); });
    $$('[data-d]', el).forEach(function (d) { d.addEventListener('click', function () { self.c[d.dataset.d].click(); }); });
    this.c.prev.addEventListener('click', function () { self.stop(); self.go(self.i - 1); });
    this.c.reset.addEventListener('click', function () { self.stop(); self.go(0); });
    this.c.play.addEventListener('click', function () { if (self.timer) self.stop(); else self.play(); });
    this.c.range.addEventListener('input', function () { self.stop(); self.go(+this.value); });
    el.tabIndex = -1;
    el.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); self.c.next.click(); } if (e.key === 'ArrowLeft') { e.preventDefault(); self.c.prev.click(); } });
    this.run();
  }
  Stepper.prototype.run = function () { this.stop(); this.R = this.o.compute(this.o.opt); this.c.range.max = this.R.steps.length - 1; this.go(0); };
  Stepper.prototype.go = function (i) {
    var n = this.R.steps.length; this.i = Math.max(0, Math.min(n - 1, i));
    var s = this.R.steps[this.i];
    this.c.canvas.innerHTML = this.o.draw(this.R, s, this.i);
    this.c.side.innerHTML = this.o.side(this.R, s, this.i);
    this.c.range.value = this.i; this.c.cnt.textContent = 'step ' + this.i + ' / ' + (n - 1);
    this.c.prev.disabled = this.i === 0; this.c.next.disabled = this.i >= n - 1;
    var me = this; $$('[data-d]', this.el).forEach(function (d) { d.disabled = d.dataset.d === 'next' ? me.c.next.disabled : d.dataset.d === 'prev' ? me.c.prev.disabled : me.i === 0; });
    this.c.dcnt.textContent = this.i + ' / ' + (n - 1);
    var say = $('.say', this.c.side); if (say) { say.classList.remove('flash'); void say.offsetWidth; say.classList.add('flash'); }
  };
  Stepper.prototype.play = function () {
    var self = this; this.c.play.textContent = 'Pause';
    this.timer = setInterval(function () { if (self.i >= self.R.steps.length - 1) self.stop(); else self.go(self.i + 1); }, 900);
  };
  Stepper.prototype.stop = function () { if (this.timer) clearInterval(this.timer); this.timer = null; if (this.c) this.c.play.textContent = 'Play'; };

  /* ---------------- game trees: minimax and alpha-beta ---------------- */
  var KIND_NAME = { enter: 'ENTER', leaf: 'LEAF', update: 'UPDATE', prune: 'PRUNE', 'return': 'RETURN', done: 'ANSWER' };
  function drawGame(R, s, mode) {
    var N = R.nodes, leaves = N.filter(function (n) { return n.leaf; }), depth = Math.max.apply(null, N.map(function (n) { return n.depth; }));
    var gap = mode === 'ab' ? 58 : 48, Wd = Math.max(560, 60 + (leaves.length - 1) * gap), H = 70 + depth * 112 + 40;
    var X = {}, Y = {};
    leaves.forEach(function (n, i) { X[n.id] = 30 + i * (Wd - 60) / Math.max(1, leaves.length - 1); });
    for (var d = depth; d >= 0; d--) N.forEach(function (n) { if (n.depth === d && !n.leaf) X[n.id] = n.kids.reduce(function (a, k) { return a + X[k]; }, 0) / n.kids.length; });
    N.forEach(function (n) { Y[n.id] = 60 + n.depth * 112; });
    var o = '<svg class="gtree" viewBox="0 0 ' + Wd + ' ' + H + '" style="min-width:' + Math.min(Wd, 900) + 'px" role="img" aria-label="Game tree">';
    N.forEach(function (n) {
      n.kids.forEach(function (k) {
        var cut = s.cut[k], seen = s.st[k].s !== 'idle' && s.st[k].s !== 'pruned';
        o += '<line class="gedge' + (cut ? ' cut' : seen ? ' seen' : '') + '" x1="' + X[n.id] + '" y1="' + (Y[n.id] + 16) + '" x2="' + X[k] + '" y2="' + (Y[k] - 16) + '"/>';
        if (cut) { var mx = (X[n.id] + X[k]) / 2, my = (Y[n.id] + Y[k]) / 2; o += '<path class="gx" d="M' + (mx - 7) + ' ' + (my - 7) + 'l14 14M' + (mx + 7) + ' ' + (my - 7) + 'l-14 14"/>'; }
      });
    });
    N.forEach(function (n) {
      var t = s.st[n.id], x = X[n.id], y = Y[n.id], cls = 'gnode ' + n.kind + ' ' + t.s + (s.cur === n.id ? ' cur' : '');
      o += '<g class="' + cls + '">';
      if (n.leaf) o += '<rect x="' + (x - 16) + '" y="' + (y - 16) + '" width="32" height="32" rx="3"/><text x="' + x + '" y="' + (y + 1) + '">' + n.value + '</text>';
      else {
        o += n.kind === 'max' ? '<path d="M' + x + ' ' + (y - 19) + 'L' + (x + 21) + ' ' + (y + 16) + 'L' + (x - 21) + ' ' + (y + 16) + 'Z"/>' : '<path d="M' + x + ' ' + (y + 19) + 'L' + (x + 21) + ' ' + (y - 16) + 'L' + (x - 21) + ' ' + (y - 16) + 'Z"/>';
        o += '<text x="' + x + '" y="' + (y + (n.kind === 'max' ? 6 : -4)) + '">' + (t.v === null || !isFinite(t.v) ? '' : t.v) + '</text>';
        // the teacher's box: v, alpha, beta
        var bw = mode === 'ab' ? 3 : 1, cw = 26, bx = x - (bw * cw) / 2, by = y - 50;
        if (t.s !== 'idle' && t.s !== 'pruned') {
          o += '<g class="vbox">';
          var cells = mode === 'ab' ? [t.v, t.a, t.b] : [t.v];
          cells.forEach(function (c, i) { o += '<rect x="' + (bx + i * cw) + '" y="' + by + '" width="' + cw + '" height="18"/><text x="' + (bx + i * cw + cw / 2) + '" y="' + (by + 10) + '">' + fmt(c) + '</text>'; });
          o += '</g>';
        }
        o += '<text class="glabel" x="' + (x + 26) + '" y="' + (y + 4) + '">' + n.label + '</text>';
      }
      o += '</g>';
    });
    return o + '</svg>';
  }
  W.gametree = function (el) {
    var opt = { tree: el.dataset.tree || 'deck', mode: el.dataset.mode || 'ab' };
    var trees = (el.dataset.trees || 'deck,practice,aima').split(',');
    el._st = new Stepper(el, {
      opt: opt,
      top: seg('mode', 'Algorithm', [['mm', 'Minimax'], ['ab', 'Alpha-beta']], opt.mode) +
        '<label class="f">TREE <select data-sel="tree" aria-label="Tree">' + trees.map(function (t) { return '<option value="' + t + '"' + (t === opt.tree ? ' selected' : '') + '>' + GAMES[t].name + '</option>'; }).join('') + '</select></label>',
      legend: '<span><i class="lg-max"></i>MAX node</span><span><i class="lg-min"></i>MIN node</span><span><i style="border-color:var(--W);background:var(--Wbg)"></i>working on it</span><span><i style="border-color:var(--A);background:var(--Abg)"></i>finished</span><span><i style="border-color:var(--R);border-style:dashed"></i>pruned</span>',
      compute: function (o) { return gameRun(GAMES[o.tree].tree, o.mode, GAMES[o.tree].rootMin); },
      draw: function (R, s) { return drawGame(R, s, opt.mode); },
      side: function (R, s, i) {
        var c = s.cur !== null ? s.st[s.cur] : null, n = s.cur !== null ? R.nodes[s.cur] : null;
        var regs = '<div class="regs"><div class="reg"><span>Node</span><b>' + (n ? (n.leaf ? 'leaf' : n.kind.toUpperCase() + ' ' + n.label) : '-') + '</b></div><div class="reg"><span>v</span><b>' + (c ? fmt(c.v) || '-' : '-') + '</b></div>' +
          (opt.mode === 'ab' ? '<div class="reg"><span>&alpha; (best for MAX)</span><b>' + (c && !n.leaf ? fmt(c.a) : '-') + '</b></div><div class="reg"><span>&beta; (best for MIN)</span><b>' + (c && !n.leaf ? fmt(c.b) : '-') + '</b></div>' : '') + '</div>';
        var cls = s.kind === 'done' ? ' goal' : s.kind === 'prune' ? ' bad' : '';
        var ans = s.done ? '<div class="readbox"><b class="k">EXAM ANSWER</b><p>Root value <b>' + R.value + '</b>; best move <b>' + R.best + '</b>.' + (opt.mode === 'ab' ? ' Pruned leaves: ' + (R.pruned.length ? R.pruned.join(', ') : 'none') + '.' : '') + '</p></div>' : '';
        return '<div class="say' + cls + '"><span class="kind">STEP ' + i + ' &middot; ' + KIND_NAME[s.kind] + '</span><p>' + s.text + '</p>' + ans + '</div>' + regs +
          '<p class="xnote">' + (opt.mode === 'ab' ? 'Each box reads <b>v | &alpha; | &beta;</b>, the same as the boxes on the deck slides.' : 'Each box holds the node&rsquo;s value v so far.') + '</p>';
      }
    });
  };

  /* ---------------- CSP: map colouring ---------------- */
  var CNAME = { R: 'red', G: 'green', B: 'blue' };
  var ORDERS = { tricky: ['NSW', 'WA', 'Q', 'V', 'SA', 'NT', 'T'], plain: ['WA', 'NT', 'Q', 'NSW', 'V', 'SA', 'T'] };
  function drawCSP(P, s) {
    var o = '<svg class="cspg" viewBox="0 0 380 340" role="img" aria-label="Constraint graph">';
    P.edges.forEach(function (e) { var a = P.pos[e[0]], b = P.pos[e[1]]; o += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>'; });
    P.vars.forEach(function (v) {
      var p = P.pos[v], val = s.A[v], cls = 'cv' + (val ? ' c' + val : '') + (s.cur === v ? ' cur' : '') + (s.wipe === v ? ' wipe' : '');
      o += '<g class="' + cls + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="27"/><text x="' + p[0] + '" y="' + (p[1] + 1) + '">' + v + '</text>' + (P.custom && val ? '<text class="cval" x="' + p[0] + '" y="' + (p[1] + 40) + '">' + val + '</text>' : '') + '</g>';
    });
    return o + '</svg>';
  }
  W.csp = function (el) {
    var P = CSPS.aus, opt = { filter: el.dataset.filter || 'none', varOrder: el.dataset.var || 'fixed', valOrder: el.dataset.val || 'fixed', order: 'tricky' };
    el._setP = function (Q) { P = Q; opt.order = 'custom'; var sel = $('select[data-sel="order"]', el); if (sel) { if (!sel.querySelector('option[value="custom"]')) { var op = document.createElement('option'); op.value = 'custom'; op.textContent = 'Your order (as listed)'; sel.appendChild(op); } sel.value = 'custom'; } el._st.run(); };
    el._st = new Stepper(el, {
      opt: opt,
      top: seg('filter', 'Filtering', [['none', 'Backtracking only'], ['fc', 'Forward checking'], ['ac3', 'Arc consistency']], opt.filter) +
        seg('varOrder', 'Variable order', [['fixed', 'Fixed order'], ['mrv', 'MRV']], opt.varOrder) +
        seg('valOrder', 'Value order', [['fixed', 'R, G, B'], ['lcv', 'LCV']], opt.valOrder) +
        '<label class="f">ORDER <select data-sel="order" aria-label="Fixed variable order"><option value="tricky">NSW, WA, Q, V, SA, NT, T</option><option value="plain">WA, NT, Q, NSW, V, SA, T</option></select></label>',
      legend: '<span><i style="background:var(--cR);border-color:var(--cR)"></i>red</span><span><i style="background:var(--cG);border-color:var(--cG)"></i>green</span><span><i style="background:var(--cB);border-color:var(--cB)"></i>blue</span><span><i style="border-color:var(--hl)"></i>variable being decided</span><span><i style="border-color:var(--R);border-style:dashed"></i>domain wiped out</span>',
      compute: function (o) { return cspRun(P, { filter: o.filter, varOrder: o.varOrder, valOrder: o.valOrder, order: o.order === 'custom' ? P.vars : ORDERS[o.order] }); },
      draw: function (R, s) { return drawCSP(P, s); },
      side: function (R, s, i) {
        var rows = P.vars.map(function (v) {
          return '<tr class="' + (s.cur === v ? 'cur' : '') + (s.wipe === v ? ' wipe' : '') + '"><th>' + v + '</th>' + P.vals.map(function (c) {
            var inD = s.D[v].indexOf(c) >= 0, asg = s.A[v] === c;
            return '<td class="' + (asg ? 'asg c' + c : inD ? 'c' + c + ' live' : 'gone') + '">' + c + '</td>';
          }).join('') + '<td class="dv">' + (s.A[v] ? '= ' + (CNAME[s.A[v]] || s.A[v]) : '') + '</td></tr>';
        }).join('');
        var cls = s.kind === 'done' ? ' goal' : (s.kind === 'wipe' || s.kind === 'back' || s.kind === 'fail') ? ' bad' : '';
        return '<div class="say' + cls + '"><span class="kind">STEP ' + i + ' &middot; ' + s.kind.toUpperCase() + '</span><p>' + s.text + '</p></div>' +
          '<div><div class="panel-h"><span>Domains (crossed out = removed)</span><b>' + R.fails + ' dead ends in total</b></div><div class="scroll"><table class="dtab"><tbody>' + rows + '</tbody></table></div></div>';
      }
    });
  };

  /* ---------------- 8-queens: the heuristic and hill climbing ---------------- */
  W.queens = function (el) {
    var b = (el.dataset.board || '4,5,6,3,4,5,6,5').split(',').map(Number), moves = 0, msg = '';
    el.classList.add('qwrap');
    function rnd() { return b.map(function () { return Math.floor(Math.random() * 8); }); }
    function best() {
      var nb = queensNeighbours(b), m = Infinity, at = null;
      nb.forEach(function (col, c) { col.forEach(function (h, r) { if (h !== null && h < m) { m = h; at = [c, r]; } }); });
      return { h: m, at: at, nb: nb };
    }
    function render() {
      var h = queensH(b), B = best(), cells = '';
      for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
        var q = b[c] === r, v = B.nb[c][r];
        cells += '<button type="button" class="sq' + ((r + c) % 2 ? ' dk' : '') + (q ? ' q' : '') + (!q && v === B.h ? ' min' : '') + '" data-c="' + c + '" data-r="' + r + '" aria-label="Column ' + (c + 1) + ' row ' + (r + 1) + (q ? ', queen' : ', h ' + v) + '">' + (q ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18h16l1-10-5 4-4-7-4 7-5-4z"/><path d="M5 21h14"/></svg>' : v) + '</button>';
      }
      var state = h === 0 ? 'Solved: no queen attacks another.' : B.h < h ? 'Best neighbour has h = ' + B.h + ' (highlighted). Hill climbing would move there.' : B.h === h ? 'No neighbour is better, but some are equal: a <b>plateau</b>. Plain hill climbing stops here; sideways moves could continue.' : 'Every neighbour is worse: a <b>local minimum</b> of h. Hill climbing is stuck. Try a random restart.';
      el.innerHTML = '<div class="qboard" role="grid" aria-label="8-queens board">' + cells + '</div><div class="qside"><div class="regs"><div class="reg"><span>h now (attacking pairs)</span><b>' + h + '</b></div><div class="reg"><span>best neighbour h</span><b>' + B.h + '</b></div><div class="reg"><span>moves made</span><b>' + moves + '</b></div></div>' +
        '<div class="say' + (h === 0 ? ' goal' : B.h >= h ? ' bad' : '') + '"><span class="kind">STATE</span><p>' + (msg ? msg + ' ' : '') + state + '</p></div>' +
        '<div class="qbtns"><button class="btn pri" type="button" data-q="step"' + (B.h >= h ? ' disabled' : '') + '>Hill-climb one step</button><button class="btn" type="button" data-q="restart">Random restart</button></div>' +
        '<p class="xnote">Each empty square shows h if that column&rsquo;s queen moved there. Click any square to move a queen yourself.</p></div>';
      msg = '';
    }
    el.addEventListener('click', function (e) {
      var s = e.target.closest('.sq'); if (s) { var c = +s.dataset.c, r = +s.dataset.r; if (b[c] !== r) { b[c] = r; moves++; } render(); return; }
      var q = e.target.closest('[data-q]'); if (!q) return;
      if (q.dataset.q === 'step') { var B = best(); if (B.h < queensH(b)) { msg = 'Moved column ' + (B.at[0] + 1) + ' to row ' + (B.at[1] + 1) + '.'; b[B.at[0]] = B.at[1]; moves++; } }
      if (q.dataset.q === 'restart') { b = rnd(); moves = 0; msg = 'New random board.'; }
      render();
    });
    render();
  };

  /* ---------------- a one-dimensional landscape: hill climbing and annealing ---------------- */
  var LAND = (function () {
    var a = [];
    for (var x = 0; x < 60; x++) {
      var y = 10 + 9 * Math.exp(-Math.pow((x - 8) / 4, 2)) + 22 * Math.exp(-Math.pow((x - 44) / 5, 2)) + 14 * Math.exp(-Math.pow((x - 27) / 3.5, 2));
      a.push(Math.round(y));
    }
    for (var i = 15; i <= 20; i++) a[i] = 12; // a plateau
    return a;
  })();
  W.landscape = function (el) {
    var mode = el.dataset.mode || 'hill', x = 5, T = 20, path = [x], log = [], timer = null, done = false;
    var G = Math.max.apply(null, LAND), Wd = 600, H = 230, sx = (Wd - 40) / (LAND.length - 1), sy = 170 / G;
    function px(i) { return 20 + i * sx; } function py(v) { return H - 30 - v * sy; }
    function classify() {
      var v = LAND[x], l = LAND[x - 1], r = LAND[x + 1];
      if (v === G) return 'the <b>global maximum</b>';
      if ((l === undefined || l <= v) && (r === undefined || r <= v)) return (l === v || r === v) ? 'a <b>plateau</b> (flat: neighbours are equal)' : 'a <b>local maximum</b>: both neighbours are lower, but it is not the highest peak';
      return 'a slope';
    }
    function step() {
      if (done) return;
      if (mode === 'hill') {
        var l = LAND[x - 1], r = LAND[x + 1], v = LAND[x], bx = x;
        if (l !== undefined && l > LAND[bx]) bx = x - 1;
        if (r !== undefined && r > LAND[bx]) bx = x + 1;
        if (bx === x) { done = true; log.unshift('No neighbour is higher (' + (l === undefined ? '-' : l) + ' and ' + (r === undefined ? '-' : r) + ' vs ' + v + '). Stop at ' + classify() + '.'); }
        else { log.unshift('Step ' + path.length + ': neighbours ' + (l === undefined ? '-' : l) + ' and ' + (r === undefined ? '-' : r) + '. Move to the higher one: ' + v + ' &#8594; ' + LAND[bx] + '.'); x = bx; path.push(x); }
      } else {
        if (T < 0.05) { done = true; log.unshift('Temperature is close to 0: stop at height ' + LAND[x] + ', ' + classify() + '.'); return; }
        var nx = Math.max(0, Math.min(LAND.length - 1, x + (Math.random() < .5 ? -1 : 1) * (1 + Math.floor(Math.random() * 2))));
        var dE = LAND[nx] - LAND[x], line = 'Step ' + path.length + ': T = ' + T.toFixed(2) + '. Random neighbour at height ' + LAND[nx] + ', &Delta;E = ' + dE + '. ';
        if (dE > 0) { line += 'Better: always move.'; x = nx; }
        else { var p = Math.exp(dE / T), rr = Math.random(); line += 'Worse or equal: p = e<sup>' + dE + '/' + T.toFixed(2) + '</sup> = ' + p.toFixed(2) + ', random r = ' + rr.toFixed(2) + (rr < p ? ' &lt; p: <b>accept</b> the downhill move.' : ' &ge; p: reject, stay.'); if (rr < p) x = nx; }
        path.push(x); log.unshift(line); T *= 0.93;
      }
    }
    function render() {
      var o = '<svg class="land" viewBox="0 0 ' + Wd + ' ' + H + '" role="img" aria-label="State-space landscape">';
      o += '<path class="area" d="M' + px(0) + ' ' + (H - 30) + LAND.map(function (v, i) { return ' L' + px(i) + ' ' + py(v); }).join('') + ' L' + px(LAND.length - 1) + ' ' + (H - 30) + 'Z"/>';
      o += '<path class="trail" d="M' + path.map(function (i) { return px(i) + ' ' + (py(LAND[i]) - 10); }).join(' L') + '"/>';
      o += '<text class="lt" x="' + px(44) + '" y="' + (py(G) - 14) + '">global max</text><text class="lt" x="' + px(27) + '" y="' + (py(LAND[27]) - 14) + '">local max</text><text class="lt" x="' + px(9) + '" y="' + (py(LAND[8]) - 14) + '">local max</text><text class="lt" x="' + px(17.5) + '" y="' + (py(12) - 10) + '">plateau</text>';
      o += '<circle class="me" cx="' + px(x) + '" cy="' + (py(LAND[x]) - 10) + '" r="8"/>';
      o += '<text class="ax" x="20" y="' + (H - 8) + '">state &#8594; (click to place the climber)</text><text class="ax" x="' + (Wd - 20) + '" y="' + (H - 8) + '" text-anchor="end">height = objective value</text></svg>';
      el.innerHTML = '<div class="sim-top">' + seg('m', 'Method', [['hill', 'Hill climbing'], ['sa', 'Simulated annealing']], mode) + '</div>' +
        '<div class="lwrap">' + o + '<div class="side"><div class="regs"><div class="reg"><span>height now</span><b>' + LAND[x] + '</b></div><div class="reg"><span>moves</span><b>' + (path.length - 1) + '</b></div>' + (mode === 'sa' ? '<div class="reg"><span>temperature T</span><b>' + T.toFixed(2) + '</b></div>' : '') + '</div>' +
        '<div class="qbtns"><button class="btn pri" type="button" data-l="step"' + (done ? ' disabled' : '') + '>Step</button><button class="btn" type="button" data-l="run"' + (done ? ' disabled' : '') + '>' + (timer ? 'Pause' : 'Run') + '</button><button class="btn" type="button" data-l="reset">Reset</button></div>' +
        '<ol class="llog">' + log.slice(0, 6).map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ol></div></div>';
      el.classList.add('sim', 'xsim');
    }
    function reset(nx) { x = nx === undefined ? x : nx; T = 20; path = [x]; log = []; done = false; if (timer) { clearInterval(timer); timer = null; } }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-seg] button'); if (b) { mode = b.dataset.v; reset(); render(); return; }
      var l = e.target.closest('[data-l]');
      if (l) {
        if (l.dataset.l === 'step') step();
        if (l.dataset.l === 'reset') reset(5);
        if (l.dataset.l === 'run') {
          if (timer) { clearInterval(timer); timer = null; }
          else timer = setInterval(function () { step(); if (done) { clearInterval(timer); timer = null; } render(); }, mode === 'sa' ? 160 : 450);
        }
        render(); return;
      }
      var sv = e.target.closest('svg.land');
      if (sv) { var r = sv.getBoundingClientRect(), i = Math.round(((e.clientX - r.left) / r.width * Wd - 20) / sx); if (i >= 0 && i < LAND.length) { reset(i); render(); } }
    });
    render();
  };

  /* ---------------- the lab: click-to-build game trees and CSPs ---------------- */
  function escH(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function parseTree(txt) {
    var t;
    try { t = JSON.parse(txt); } catch (e) { throw new Error('Write the tree as nested lists of numbers, for example [[3, 12, 8], [2, 4, 6]]. Check the brackets and commas.'); }
    if (!Array.isArray(t)) throw new Error('The root must be a list, for example [[3, 5], [2, 9]].');
    (function chk(n, d) {
      if (typeof n === 'number') { if (!isFinite(n)) throw new Error('Every leaf must be a number.'); return; }
      if (!Array.isArray(n) || !n.length) throw new Error('Every inner node needs at least one child: a number, or another list.');
      if (d > 6) throw new Error('Keep the tree at most 6 levels deep.');
      n.forEach(function (c) { chk(c, d + 1); });
    })(t, 0);
    return t;
  }
  function countLeaves(a) { return typeof a === 'number' ? 1 : a.reduce(function (s, c) { return s + countLeaves(c); }, 0); }
  function stageShell(el, bar, how, foot) {
    el.innerHTML = '<div class="card ged"><div class="ged-bar">' + bar + '</div><div class="ged-main"><div class="ged-stage" data-g="stage"></div><div class="ged-side"><div class="ged-insp" data-g="insp"></div></div></div>' +
      '<div class="ged-text" data-g="textwrap" hidden><textarea data-g="ta" aria-label="As text" spellcheck="false" rows="4"></textarea><div class="ged-btns"><button class="btn" type="button" data-g="apply">Apply text</button><span class="ged-hint">' + how + '</span></div></div>' +
      '<div class="ged-foot">' + foot + '<span class="ged-msg" data-g="msg" role="status"></span></div></div>';
    var G = {}; Array.prototype.forEach.call(el.querySelectorAll('[data-g]'), function (x) { G[x.dataset.g] = x; });
    return G;
  }

  /* ----- game tree editor ----- */
  W.gamelab = function (el) {
    var uid = 0, S = { root: null, rootMin: false, sel: null, tool: 'select', text: false };
    var EX = [['p253', 'Fall 2025 Q5'], ['p261', 'Spring 2026 Q5'], ['p262', 'Summer 2026 Q5 (MIN root)'], ['aima', 'Textbook tree'], ['deck', 'Deck slides 22-41'], ['practice', 'Deck slide 42'], ['@blank', 'Blank tree']];
    var G = stageShell(el,
      '<div class="seg" data-g="tool" role="group" aria-label="Tool"><button type="button" data-v="select" title="Select a node">Select</button><button type="button" data-v="add" title="Click a node to give it a child">Add child</button><button type="button" data-v="del" title="Click a node to delete it and everything below it">Delete</button></div>' +
      '<div class="seg" data-g="root" role="group" aria-label="Root player"><button type="button" data-v="max">Root is MAX</button><button type="button" data-v="min">Root is MIN</button></div>' +
      '<label class="f">START FROM <select data-g="example" aria-label="Start from an example"><option value="">Choose&hellip;</option>' + EX.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join('') + '</select></label>' +
      '<button class="btn" type="button" data-g="textbtn" aria-expanded="false">Edit as text</button>',
      'Nested lists: a number is a leaf, a list is a node. Example: <code>[[3, 5], [2, 9]]</code>.',
      '<button class="btn pri" type="button" data-g="run">Jump to the simulator</button>');
    el.insertAdjacentHTML('beforeend', '<div data-sim></div>');
    var sim = el.querySelector('[data-sim]');

    function mk(v, kids) { return { id: ++uid, v: v, k: kids || [] }; }
    function fromArr(a) { return typeof a === 'number' ? mk(a) : mk(0, a.map(fromArr)); }
    function toArr(n) { return n.k.length ? n.k.map(toArr) : n.v; }
    function find(id) { var r = null; (function go(n, p) { if (n.id === id) r = { n: n, p: p }; n.k.forEach(function (c) { go(c, n); }); })(S.root, null); return r; }
    function load(key) {
      uid = 0; S.sel = null;
      if (key === '@blank') { S.root = mk(0, [mk(0), mk(0)]); S.rootMin = false; return; }
      S.root = fromArr(GAMES[key].tree); S.rootMin = !!GAMES[key].rootMin;
    }
    function layout() {
      var pos = {}, li = 0, maxd = 0;
      (function go(n, d) {
        maxd = Math.max(maxd, d);
        if (!n.k.length) pos[n.id] = [li++, d];
        else { n.k.forEach(function (c) { go(c, d + 1); }); pos[n.id] = [(pos[n.k[0].id][0] + pos[n.k[n.k.length - 1].id][0]) / 2, d]; }
      })(S.root, 0);
      var gap = 64, W2 = Math.max(560, li * gap + 40), H = maxd * 100 + 90, P = {}, off = (W2 - (li - 1) * gap) / 2;
      Object.keys(pos).forEach(function (id) { P[id] = [off + pos[id][0] * gap, 46 + pos[id][1] * 100, pos[id][1]]; });
      return { P: P, W: W2, H: H, leaves: li, depth: maxd };
    }
    function kind(n, d) { return n.k.length ? ((d + (S.rootMin ? 1 : 0)) % 2 ? 'min' : 'max') : 'leaf'; }
    function draw() {
      var L = layout(), o = '<svg class="ged-svg tool-' + S.tool + '" viewBox="0 0 ' + L.W + ' ' + L.H + '" role="application" aria-label="Game tree canvas">';
      (function ed(n) { n.k.forEach(function (c) { var a = L.P[n.id], b = L.P[c.id]; o += '<line class="gl" x1="' + a[0] + '" y1="' + (a[1] + 14) + '" x2="' + b[0] + '" y2="' + (b[1] - 16) + '"/>'; ed(c); }); })(S.root);
      (function nd(n) {
        var p = L.P[n.id], kd = kind(n, p[2]), x = p[0], y = p[1];
        o += '<g class="gn ' + kd + (n.id === S.sel ? ' sel' : '') + '" data-n="' + n.id + '">';
        if (kd === 'max') o += '<path d="M' + x + ' ' + (y - 22) + ' L' + (x + 25) + ' ' + (y + 14) + ' L' + (x - 25) + ' ' + (y + 14) + 'Z"/><text class="nt" x="' + x + '" y="' + (y + 4) + '">MAX</text>';
        else if (kd === 'min') o += '<path d="M' + (x - 25) + ' ' + (y - 14) + ' L' + (x + 25) + ' ' + (y - 14) + ' L' + x + ' ' + (y + 22) + 'Z"/><text class="nt" x="' + x + '" y="' + (y - 5) + '">MIN</text>';
        else o += '<rect x="' + (x - 16) + '" y="' + (y - 16) + '" width="32" height="32" rx="5"/><text class="nv" x="' + x + '" y="' + (y + 1) + '">' + n.v + '</text>';
        o += '</g>'; n.k.forEach(nd);
      })(S.root);
      G.stage.innerHTML = o + '</svg>';
      return L;
    }
    function panel() {
      var f = S.sel && find(S.sel), p = G.insp;
      if (!f) { p.innerHTML = '<div class="ged-title">How to build</div><ol class="ged-how"><li><b>Add child</b>, then click a node to give it another child. Double-click a node works in any tool.</li><li><b>Select</b> a leaf to type its value, or a node to move it left or right (children are visited left to right).</li><li>Levels alternate MAX and MIN from the root. Choose who is at the root above.</li><li>The simulator below follows every change.</li></ol>'; return; }
      var n = f.n, isLeaf = !n.k.length, d = layout().P[n.id][2], kd = kind(n, d), sibs = f.p ? f.p.k : [n], ix = sibs.indexOf(n);
      p.innerHTML = '<div class="ged-title">' + (isLeaf ? 'Leaf' : kd.toUpperCase() + ' node') + '</div>' +
        (isLeaf ? '<label>Utility for MAX <input type="number" data-p="val" value="' + n.v + '" step="1" aria-label="Leaf value"></label>' : '<p class="ged-hint">' + n.k.length + ' child' + (n.k.length > 1 ? 'ren' : '') + '. ' + (kd === 'max' ? 'Takes the largest child.' : 'Takes the smallest child.') + '</p>') +
        '<div class="ged-btns"><button class="btn" type="button" data-p="child">Add child</button>' + (f.p ? '<button class="btn" type="button" data-p="left"' + (ix === 0 ? ' disabled' : '') + '>Move left</button><button class="btn" type="button" data-p="right"' + (ix === sibs.length - 1 ? ' disabled' : '') + '>Move right</button><button class="btn" type="button" data-p="del">Delete</button>' : '') + '</div>';
    }
    var timer = null;
    function sync(silent) {
      var L = draw(), arr = toArr(S.root), msg = '';
      if (!S.root.k.length) msg = 'Add at least one child to the root.';
      else if (L.leaves > 40) msg = 'Use at most 40 leaves so that the picture stays readable.';
      else if (L.depth > 6) msg = 'Keep the tree at most 6 levels deep.';
      G.msg.textContent = msg || 'Ready: ' + L.leaves + ' leaves, ' + (S.rootMin ? 'MIN' : 'MAX') + ' at the root.'; G.msg.classList.toggle('bad', !!msg);
      if (document.activeElement !== G.ta) G.ta.value = msg ? '' : JSON.stringify(arr);
      Array.prototype.forEach.call(el.querySelectorAll('[data-g=root] button'), function (b) { b.setAttribute('aria-pressed', String((b.dataset.v === 'min') === S.rootMin)); });
      Array.prototype.forEach.call(el.querySelectorAll('[data-g=tool] button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === S.tool)); });
      if (msg || silent) return;
      clearTimeout(timer);
      timer = setTimeout(function () {
        GAMES.custom = { name: 'Your tree', tree: arr, rootMin: S.rootMin };
        var st = sim._st, sl = sim.querySelector('select[data-sel="tree"]'); st.o.opt.tree = 'custom'; if (sl) sl.value = 'custom'; st.run();
      }, 150);
    }
    function addChild(n) { var first = !n.k.length; n.k.push(mk(first ? n.v : 0)); return n.k[n.k.length - 1]; }
    G.stage.addEventListener('pointerdown', function (ev) {
      var g = ev.target.closest('[data-n]'); if (!g) { S.sel = null; panel(); draw(); return; }
      var f = find(+g.dataset.n); if (!f) return;
      if (S.tool === 'add') { var c = addChild(f.n); S.sel = c.id; }
      else if (S.tool === 'del') { if (f.p) { f.p.k.splice(f.p.k.indexOf(f.n), 1); S.sel = null; } }
      else S.sel = f.n.id;
      panel(); sync();
    });
    G.stage.addEventListener('dblclick', function (ev) { var g = ev.target.closest('[data-n]'); if (!g) return; var f = find(+g.dataset.n); if (f) { S.sel = addChild(f.n).id; panel(); sync(); } });
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b || !el.contains(b) || b.closest('[data-sim]')) return;
      var tool = b.closest('[data-g=tool]'), root = b.closest('[data-g=root]'), pa = b.dataset.p, g = b.dataset.g;
      if (tool) { S.tool = b.dataset.v; sync(true); return; }
      if (root) { S.rootMin = b.dataset.v === 'min'; panel(); sync(); return; }
      if (g === 'textbtn') { S.text = !S.text; G.textwrap.hidden = !S.text; b.setAttribute('aria-expanded', String(S.text)); b.classList.toggle('on', S.text); return; }
      if (g === 'apply') { try { var t = parseTree(G.ta.value); uid = 0; S.root = fromArr(t); S.sel = null; panel(); sync(); } catch (e) { G.msg.textContent = e.message; G.msg.classList.add('bad'); } return; }
      if (g === 'run') { sim.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      var f = S.sel && find(S.sel); if (!f || !pa) return;
      if (pa === 'child') S.sel = addChild(f.n).id;
      else if (pa === 'del' && f.p) { f.p.k.splice(f.p.k.indexOf(f.n), 1); S.sel = null; }
      else if (pa === 'left' || pa === 'right') { var a = f.p.k, i = a.indexOf(f.n), j = i + (pa === 'left' ? -1 : 1); if (a[j]) { a[i] = a[j]; a[j] = f.n; } }
      panel(); sync();
    });
    el.addEventListener('input', function (ev) {
      var t = ev.target; if (t.dataset.p === 'val') { var f = S.sel && find(S.sel); if (f) { f.n.v = isFinite(+t.value) && t.value !== '' ? +t.value : 0; sync(); } }
    });
    el.addEventListener('change', function (ev) { var t = ev.target; if (t.dataset && t.dataset.g === 'example' && t.value) { load(t.value); t.value = ''; panel(); sync(); } });
    load('p253'); GAMES.custom = { name: 'Your tree', tree: toArr(S.root), rootMin: false };
    sim.dataset.tree = 'custom'; sim.dataset.mode = 'ab'; sim.dataset.trees = 'custom,p253,p261,p262,aima,deck,practice';
    W.gametree(sim); panel(); sync(true);
  };

  /* ----- CSP editor ----- */
  W.csplab = function (el) {
    var VW = 380, VH = 340, R = 24, NAMES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    var S = { vals: ['R', 'G', 'B'], nodes: {}, order: [], edges: [], tool: 'select', sel: null, selE: -1, from: null, drag: null, text: false };
    var EX = [['aus', 'Map of Australia'], ['tri', 'Triangle, three colours'], ['tri2', 'Triangle, two colours (no solution)'], ['time', 'Exam timetable (AI, CA, SE)'], ['k4', 'Four mutual neighbours, three colours (no solution)'], ['blank', 'Blank canvas']];
    var G = stageShell(el,
      '<div class="seg" data-g="tool" role="group" aria-label="Tool"><button type="button" data-v="select" title="Select and drag">Select</button><button type="button" data-v="node" title="Click empty space to add a variable">Add variable</button><button type="button" data-v="edge" title="Click two variables to add a not-equal constraint">Add constraint</button></div>' +
      '<label class="f">VALUES <input type="text" class="valin" data-g="vals" value="R G B" maxlength="30" aria-label="Values every variable may take"></label>' +
      '<label class="f">START FROM <select data-g="example" aria-label="Start from an example"><option value="">Choose&hellip;</option>' + EX.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join('') + '</select></label>' +
      '<button class="btn" type="button" data-g="textbtn" aria-expanded="false">Edit as text</button>',
      'One variable per line as <code>WA: R G B</code>, then a blank line, then constraints as <code>WA != NT</code>.',
      '<button class="btn" type="button" data-g="layout">Auto-layout</button><button class="btn" type="button" data-g="clear">Clear</button><button class="btn pri" type="button" data-g="run">Jump to the simulator</button>');
    el.insertAdjacentHTML('beforeend', '<div data-sim></div>');
    var sim = el.querySelector('[data-sim]');
    sim.dataset.filter = 'fc'; sim.dataset.var = 'fixed'; sim.dataset.val = 'fixed';
    W.csp(sim);

    function freeName() { for (var i = 0; i < NAMES.length; i++) if (!S.nodes[NAMES[i]]) return NAMES[i]; var n = 1; while (S.nodes['X' + n]) n++; return 'X' + n; }
    function addNode(x, y, name, dom) {
      name = name || freeName();
      S.nodes[name] = { x: Math.round(Math.max(R, Math.min(VW - R, x))), y: Math.round(Math.max(R + 6, Math.min(VH - R - 18, y))), dom: (dom || S.vals).slice() };
      if (S.order.indexOf(name) < 0) S.order.push(name); return name;
    }
    function hasEdge(a, b) { return S.edges.some(function (e) { return (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a); }); }
    function circle() { var n = S.order.length; S.order.forEach(function (v, i) { var a = 2 * Math.PI * i / n - Math.PI / 2; S.nodes[v].x = Math.round(190 + (n > 1 ? 120 : 0) * Math.cos(a)); S.nodes[v].y = Math.round(165 + 115 * Math.sin(a)); }); }
    function load(key) {
      S.nodes = {}; S.order = []; S.edges = []; S.sel = null; S.selE = -1; S.from = null;
      if (key === 'blank') { S.vals = ['R', 'G', 'B']; return; }
      if (key === 'aus') {
        S.vals = ['R', 'G', 'B']; var P = CSPS.aus;
        P.vars.forEach(function (v) { addNode(P.pos[v][0], P.pos[v][1] * 0.93 + 5, v); }); S.edges = P.edges.map(function (e) { return e.slice(); }); return;
      }
      if (key === 'tri' || key === 'tri2') { S.vals = key === 'tri' ? ['R', 'G', 'B'] : ['R', 'G']; addNode(190, 50, 'A'); addNode(80, 240, 'B'); addNode(300, 240, 'C'); S.edges = [['A', 'B'], ['A', 'C'], ['B', 'C']]; return; }
      if (key === 'time') { S.vals = ['9', '11', '2']; addNode(70, 150, 'AI'); addNode(190, 150, 'CA'); addNode(310, 150, 'SE'); S.edges = [['AI', 'CA'], ['CA', 'SE']]; return; }
      if (key === 'k4') { S.vals = ['R', 'G', 'B']; ['A', 'B', 'C', 'D'].forEach(function (v) { addNode(0, 0, v); }); circle(); S.edges = [['A', 'B'], ['A', 'C'], ['A', 'D'], ['B', 'C'], ['B', 'D'], ['C', 'D']]; }
    }
    function problem() {
      if (S.order.length < 2) return 'Add at least two variables: choose Add variable, then click the canvas.';
      if (S.order.length > 9) return 'Use at most 9 variables so that the picture stays readable.';
      if (!S.edges.length) return 'Add a constraint: choose Add constraint, then click two variables.';
      for (var i = 0; i < S.order.length; i++) if (!S.nodes[S.order[i]].dom.length) return S.order[i] + ' has no values left. Tick at least one value for it.';
      return null;
    }
    function toText() { return S.order.map(function (v) { return v + ': ' + S.nodes[v].dom.join(' '); }).join('\n') + '\n\n' + S.edges.map(function (e) { return e[0] + ' != ' + e[1]; }).join('\n'); }
    function fromText(txt) {
      var parts = txt.split(/\r?\n\s*\r?\n/), dl = (parts[0] || '').split(/\r?\n/), cl = (parts.slice(1).join('\n') || '').split(/[\r\n;]+/), nodes = {}, order = [], vals = [];
      for (var i = 0; i < dl.length; i++) {
        var ln = dl[i].trim(); if (!ln) continue;
        var m = ln.match(/^([A-Za-z0-9_]+)\s*[:=]\s*(.+)$/); if (!m) return 'Write each variable like  WA: R G B';
        if (nodes[m[1]]) return 'The variable ' + m[1] + ' is listed twice.';
        var vs = m[2].replace(/[{},]/g, ' ').split(/\s+/).filter(Boolean); vs = vs.filter(function (x, k) { return vs.indexOf(x) === k; });
        nodes[m[1]] = { x: 0, y: 0, dom: vs }; order.push(m[1]); vs.forEach(function (x) { if (vals.indexOf(x) < 0) vals.push(x); });
      }
      var edges = [];
      for (var j = 0; j < cl.length; j++) {
        var c = cl[j].trim(); if (!c) continue;
        var q = c.match(/^([A-Za-z0-9_]+)\s*(?:!=|≠|<>|-|,)\s*([A-Za-z0-9_]+)$/); if (!q) return 'Write each constraint like  WA != NT';
        if (!nodes[q[1]] || !nodes[q[2]]) return 'The constraint "' + c + '" uses a variable that is not listed.';
        if (q[1] !== q[2] && !edges.some(function (e) { return (e[0] === q[1] && e[1] === q[2]) || (e[0] === q[2] && e[1] === q[1]); })) edges.push([q[1], q[2]]);
      }
      if (vals.length > 8) return 'Use at most 8 different values in total.';
      S.nodes = nodes; S.order = order; S.edges = edges; S.vals = vals; S.sel = null; S.selE = -1; circle(); return null;
    }
    function pt(e) { var r = G.stage.firstChild.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * VW, (e.clientY - r.top) / r.height * VH]; }
    function draw() {
      var o = '<svg class="ged-svg tool-' + S.tool + '" viewBox="0 0 ' + VW + ' ' + VH + '" role="application" aria-label="Constraint graph canvas">';
      S.edges.forEach(function (e, i) { var a = S.nodes[e[0]], b = S.nodes[e[1]]; if (!a || !b) return; o += '<g class="ged-e' + (i === S.selE ? ' sel' : '') + '" data-e="' + i + '"><line class="hit" x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"/><line class="ln" x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"/></g>'; });
      S.order.forEach(function (k) {
        var n = S.nodes[k];
        o += '<g class="ged-n' + (k === S.sel ? ' sel' : '') + (k === S.from ? ' from' : '') + '" data-n="' + escH(k) + '"><circle cx="' + n.x + '" cy="' + n.y + '" r="' + R + '"/><text class="nm" x="' + n.x + '" y="' + (n.y + 1) + '" style="font-size:' + (k.length > 3 ? 11 : 15) + 'px">' + escH(k) + '</text><text class="hv" x="' + n.x + '" y="' + (n.y + R + 13) + '">{' + escH(n.dom.join(',')) + '}</text></g>';
      });
      if (!S.order.length) o += '<text class="empty" x="' + VW / 2 + '" y="' + VH / 2 + '">Click anywhere to add your first variable</text>';
      G.stage.innerHTML = o + '</svg>';
    }
    function build() {
      var pos = {}, dom = {}; S.order.forEach(function (v) { pos[v] = [S.nodes[v].x, S.nodes[v].y]; dom[v] = S.vals.filter(function (x) { return S.nodes[v].dom.indexOf(x) >= 0; }); });
      return { name: 'Your problem', custom: true, vars: S.order.slice(), pos: pos, vals: S.vals.slice(), dom: dom, edges: S.edges.map(function (e) { return e.slice(); }) };
    }
    var timer = null;
    function changed(skipText) {
      draw(); var p = problem();
      G.msg.textContent = p || 'Ready: ' + S.order.length + ' variables, ' + S.edges.length + ' constraints.'; G.msg.classList.toggle('bad', !!p);
      if (!skipText && document.activeElement !== G.ta) G.ta.value = toText();
      Array.prototype.forEach.call(el.querySelectorAll('[data-g=tool] button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === S.tool)); });
      var vi = el.querySelector('[data-g=vals]'); if (document.activeElement !== vi) vi.value = S.vals.join(' ');
      if (p) return; clearTimeout(timer); timer = setTimeout(function () { sim._setP(build()); }, 200);
    }
    function panel() {
      var p = G.insp;
      if (S.sel && S.nodes[S.sel]) {
        var n = S.nodes[S.sel];
        p.innerHTML = '<div class="ged-title">Variable</div><label>Name <input type="text" data-p="name" value="' + escH(S.sel) + '" maxlength="6" aria-label="Variable name"></label><div class="ged-title">Domain</div><div class="doms">' +
          S.vals.map(function (x) { return '<label class="chk"><input type="checkbox" data-d="' + escH(x) + '"' + (n.dom.indexOf(x) >= 0 ? ' checked' : '') + '> ' + escH(x) + '</label>'; }).join('') + '</div><div class="ged-btns"><button class="btn" type="button" data-p="del">Delete variable</button></div>';
      } else if (S.selE >= 0 && S.edges[S.selE]) {
        var e = S.edges[S.selE]; p.innerHTML = '<div class="ged-title">Constraint</div><p class="ged-hint">' + escH(e[0]) + ' &ne; ' + escH(e[1]) + '</p><div class="ged-btns"><button class="btn" type="button" data-p="del">Delete constraint</button></div>';
      } else p.innerHTML = '<div class="ged-title">How to build</div><ol class="ged-how"><li><b>Add variable</b>, then click the canvas. Double-click works in any tool.</li><li><b>Add constraint</b>, then click two variables: they must take different values.</li><li>Select a variable to rename it or tick which values are in its domain.</li><li>Type the values every variable may use in the VALUES box above.</li><li>The simulator below follows every change. Pick the filtering and orderings there.</li></ol>';
    }
    function select(id, ei) { S.sel = id; S.selE = ei === undefined ? -1 : ei; panel(); draw(); }
    G.stage.addEventListener('pointerdown', function (ev) {
      var nEl = ev.target.closest('[data-n]'), eEl = ev.target.closest('[data-e]'), p = pt(ev);
      if (nEl) {
        var id = nEl.dataset.n;
        if (S.tool === 'edge') {
          if (!S.from) { S.from = id; select(id); }
          else if (S.from !== id) { if (!hasEdge(S.from, id)) S.edges.push([S.from, id]); S.from = null; select(null, S.edges.length - 1); changed(); }
          return;
        }
        select(id); S.drag = { id: id, dx: S.nodes[id].x - p[0], dy: S.nodes[id].y - p[1], moved: false };
        try { G.stage.setPointerCapture(ev.pointerId); } catch (x) { /* older browsers */ }
      } else if (eEl) select(null, +eEl.dataset.e);
      else if (S.tool === 'node') { var nm = addNode(p[0], p[1]); select(nm); changed(); }
      else { S.from = null; select(null); }
    });
    G.stage.addEventListener('pointermove', function (ev) { if (!S.drag) return; var p = pt(ev), n = S.nodes[S.drag.id]; if (!n) return; n.x = Math.round(Math.max(R, Math.min(VW - R, p[0] + S.drag.dx))); n.y = Math.round(Math.max(R + 6, Math.min(VH - R - 18, p[1] + S.drag.dy))); S.drag.moved = true; draw(); });
    function endDrag() { if (S.drag) { var m = S.drag.moved; S.drag = null; if (m) changed(); } }
    G.stage.addEventListener('pointerup', endDrag); G.stage.addEventListener('pointercancel', endDrag);
    G.stage.addEventListener('dblclick', function (ev) { if (ev.target.closest('[data-n],[data-e]')) return; var p = pt(ev), nm = addNode(p[0], p[1]); select(nm); changed(); });
    el.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b || !el.contains(b) || b.closest('[data-sim]')) return;
      var tool = b.closest('[data-g=tool]'), g = b.dataset.g, pa = b.dataset.p;
      if (tool) { S.tool = b.dataset.v; S.from = null; changed(true); return; }
      if (g === 'layout') { circle(); changed(); }
      else if (g === 'clear') { load('blank'); panel(); changed(); }
      else if (g === 'textbtn') { S.text = !S.text; G.textwrap.hidden = !S.text; b.setAttribute('aria-expanded', String(S.text)); b.classList.toggle('on', S.text); G.ta.value = toText(); }
      else if (g === 'apply') { var err = fromText(G.ta.value); if (err) { G.msg.textContent = err; G.msg.classList.add('bad'); } else { panel(); changed(); } }
      else if (g === 'run') sim.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else if (pa === 'del') {
        if (S.sel) { delete S.nodes[S.sel]; S.order = S.order.filter(function (v) { return v !== S.sel; }); S.edges = S.edges.filter(function (e) { return e[0] !== S.sel && e[1] !== S.sel; }); S.sel = null; }
        else if (S.selE >= 0) { S.edges.splice(S.selE, 1); S.selE = -1; }
        panel(); changed();
      }
    });
    el.addEventListener('input', function (ev) {
      var t = ev.target;
      if (t.dataset.g === 'vals') {
        var nv = t.value.replace(/[{},]/g, ' ').split(/\s+/).filter(Boolean); nv = nv.filter(function (x, k) { return nv.indexOf(x) === k; }).slice(0, 8);
        if (!nv.length) return;
        var added = nv.filter(function (x) { return S.vals.indexOf(x) < 0; });
        S.order.forEach(function (v) { S.nodes[v].dom = S.nodes[v].dom.filter(function (x) { return nv.indexOf(x) >= 0; }).concat(added); });
        S.vals = nv; panel(); changed(); return;
      }
      if (t.dataset.p === 'name' && S.sel) {
        var nm = t.value.trim();
        if (/^[A-Za-z0-9_]{1,6}$/.test(nm) && (nm === S.sel || !S.nodes[nm])) {
          if (nm !== S.sel) { S.nodes[nm] = S.nodes[S.sel]; delete S.nodes[S.sel]; S.order[S.order.indexOf(S.sel)] = nm; S.edges.forEach(function (e) { if (e[0] === S.sel) e[0] = nm; if (e[1] === S.sel) e[1] = nm; }); S.sel = nm; changed(); }
        }
      }
    });
    el.addEventListener('change', function (ev) {
      var t = ev.target;
      if (t.dataset && t.dataset.d !== undefined && S.sel) { var n = S.nodes[S.sel], x = t.dataset.d, i = n.dom.indexOf(x); if (t.checked && i < 0) n.dom.push(x); else if (!t.checked && i >= 0) n.dom.splice(i, 1); changed(); }
      else if (t.dataset && t.dataset.g === 'example' && t.value) { load(t.value); t.value = ''; panel(); changed(); }
    });
    load('aus'); panel(); changed();
  };
})();
