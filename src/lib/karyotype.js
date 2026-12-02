// @ts-nocheck -- numeric geometry ported verbatim from the design export
// (HelixEd-Redesign.dc.html); typing it adds noise without catching anything.
/**
 * Karyotype hero: chromosome SVG generator, DNA canvas renderer, and the
 * gene/locus data shown in the HelixEd home hero.
 * See src/lib/components/home/KaryotypeHero.svelte and UI-REDESIGN-PLAN.md A2.
 */

// ---- B-DNA geometry: right-handed, 10.5 base pairs per turn, major/minor grooves ----
var SEQ = "ATGCGATCCGTAAGCTTGCAATGCGTACGGATCCATGCAAGTCGATCGGCTAGCTAACGTGCATCGATGGCATTACGGATCGCTAGCAATCGGCATGCTAGGCTAACGATCGTAGCATGCATCGGATCCGTAGCTAGCATCGATGCATGCTAGTCGATCGACTGACTGCATCGTAGCATGCGATCCGTAAGCTTGCAATGCGTACGGATCCATGCAAGTCGATCGG";
var PAIR = { A: "T", T: "A", G: "C", C: "G" };
var BASE_COL = { A: "#16c47f", T: "#ffb020", G: "#3b82f6", C: "#f43f5e" };
var BP_PER_TURN = 10.5;
var GROOVE = 2.53; // ~145 degrees between the two backbones: the gap on one side is the minor groove, the other the major groove

function clamp01(e) { return Math.max(0, Math.min(1, e)); }
function smooth(e) { e = clamp01(e); return e * e * (3 - 2 * e); }
function rgbaHex(hex, a) { var n = parseInt(hex.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")"; }
function tipFadeAt(t) { var e = clamp01(Math.min(t, 1 - t) / 0.12); return e * e * (3 - 2 * e); }

// o: { cx, cy, top, n, s, r, rot, tilt, sep(i) -> px, from, to }
function buildDNA(o) {
  var nodes = [], ct = Math.cos(o.tilt || 0), st = Math.sin(o.tilt || 0);
  function place(x, y) { var dx = x - o.cx, dy = y - o.cy; return { x: o.cx + dx * ct - dy * st, y: o.cy + dx * st + dy * ct }; }
  var from = o.from || 0, to = o.to == null ? o.n : o.to;
  for (var i = from; i < to; i++) {
    var y = o.top + i * o.s, th = -(i / BP_PER_TURN) * Math.PI * 2 + o.rot, th2 = th + GROOVE;
    var sep = o.sep ? o.sep(i) : 0;
    var ax = Math.sin(th) * o.r, bx = Math.sin(th2) * o.r;
    var a0 = place(o.cx + ax, y), b0 = place(o.cx + bx, y);
    var a = place(o.cx + ax - sep, y), b = place(o.cx + bx + sep, y);
    var base = SEQ[i % SEQ.length];
    nodes.push({ i: i, a: a, b: b, a0: a0, b0: b0, az: Math.cos(th), bz: Math.cos(th2), base: base, pair: PAIR[base], sep: sep });
  }
  nodes.pt = function (f, strand) {
    var y = o.top + f * o.s, th = -(f / BP_PER_TURN) * Math.PI * 2 + o.rot + (strand ? GROOVE : 0);
    var sep = o.sep ? o.sep(Math.round(f)) : 0, x = o.cx + Math.sin(th) * o.r + (strand ? sep : -sep);
    var p = place(x, y); p.z = Math.cos(th); return p;
  };
  return nodes;
}

// o: { alpha(i), strandA, strandB, glow(i) -> color or null, shadow(i), width }
// Styled after the original HelixEd hero helix: thin even strands, glowing spheres, green-to-white rungs.
function drawDNA(ctx, nodes, o) {
  var A = [0, 224, 0], B = [16, 185, 129], C = [0, 255, 65], w = o.width || 1, items = [];
  function rgb(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function hexRgb(h) { var n = parseInt(h.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  nodes.forEach(function (n, k) {
    var al = o.alpha ? o.alpha(n.i) : 1;
    if (al <= 0.01) return;
    var g = o.glow ? o.glow(n.i) : null, gc = g ? hexRgb(g) : null;
    items.push({ d: (n.az + n.bz) / 2 - 0.02, kind: "rung", n: n, al: al, gc: gc });
    items.push({ d: n.az, kind: "node", p: n.a, z: n.az, al: al, c: gc || A, glow: gc || C });
    items.push({ d: n.bz, kind: "node", p: n.b, z: n.bz, al: al, c: gc || B, glow: gc || A });
    var next = nodes[k + 1];
    if (next && nodes.pt) {
      var SUB = 8;
      [0, 1].forEach(function (strand) {
        var prev = nodes.pt(n.i, strand);
        for (var s = 1; s <= SUB; s++) {
          var cur = nodes.pt(n.i + s / SUB, strand);
          items.push({ d: (prev.z + cur.z) / 2 - 0.01, kind: "bb", p: prev, q: cur, al: al, c: gc || (strand ? B : A) });
          prev = cur;
        }
      });
    }
  });
  items.sort(function (p, q) { return p.d - q.d; });
  ctx.lineCap = "round";
  items.forEach(function (it) {
    var nd = (it.d + 1) / 2;
    if (it.kind === "rung") {
      var n = it.n, a = (0.3 + 0.7 * nd) * it.al, mx = (n.a.x + n.b.x) / 2, my = (n.a.y + n.b.y) / 2;
      ctx.lineWidth = (1.6 + 1.6 * nd) * w;
      ctx.strokeStyle = rgb(hexRgb(BASE_COL[n.base]), a); ctx.beginPath(); ctx.moveTo(n.a.x, n.a.y); ctx.lineTo(mx, my); ctx.stroke();
      ctx.strokeStyle = rgb(hexRgb(BASE_COL[n.pair]), a); ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(n.b.x, n.b.y); ctx.stroke();
      if (nd > 0.45) { ctx.fillStyle = "rgba(255,255,255," + a * 0.9 + ")"; ctx.beginPath(); ctx.arc(mx, my, 1.4 * nd * w, 0, Math.PI * 2); ctx.fill(); }
    } else if (it.kind === "bb") {
      ctx.strokeStyle = rgb(it.c, (0.35 + 0.5 * nd) * it.al); ctx.lineWidth = 2.4 * w;
      ctx.beginPath(); ctx.moveTo(it.p.x, it.p.y); ctx.lineTo(it.q.x, it.q.y); ctx.stroke();
    } else {
      var p = it.p, a2 = (0.35 + 0.65 * nd) * it.al, r = 4.2 * (0.65 + 0.45 * nd) * w;
      var go = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 4.5);
      go.addColorStop(0, rgb(it.glow, a2 * 0.45)); go.addColorStop(0.5, rgb(it.c, a2 * 0.15)); go.addColorStop(1, rgb(it.c, 0));
      ctx.fillStyle = go; ctx.beginPath(); ctx.arc(p.x, p.y, r * 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = rgb(it.c, Math.min(1, a2 * 1.15)); ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255," + a2 * 0.9 + ")"; ctx.beginPath(); ctx.arc(p.x - r * 0.25, p.y - r * 0.25, r * 0.35, 0, Math.PI * 2); ctx.fill();
    }
  });
}

function fitCanvas(canvas, ctx) {
  var W = canvas.offsetWidth, H = canvas.offsetHeight, DPR = 2;
  if (!W || !H) return null;
  if (canvas.width !== W * DPR || canvas.height !== H * DPR) { canvas.width = W * DPR; canvas.height = H * DPR; }
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  return { W: W, H: H };
}

// Words cycled by the typed hero headline.
var WORDS = ["engineers","doctors","chemists","inventors","educators","physicists","analysts","scientists","astronomers","biologists","roboticists","economists","mathematicians","programmers","researchers","innovators","entrepreneurs","developers"];

// Darker version of a light gene color, for text on the white zoom panel.
// WCAG contrast helpers: text needs 4.5:1, graphic edges need 3:1 against what is next to them.
function lum(hex) {
  var n = parseInt(hex.slice(1), 16);
  return [n >> 16, n >> 8 & 255, n & 255].map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); })
    .reduce(function (acc, v, i) { return acc + v * [0.2126, 0.7152, 0.0722][i]; }, 0);
}
function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
// Mix a color toward the darkest brand green until it reaches the target contrast against every background given.
function darkenTo(hex, bgs, target) {
  var n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255], out = hex;
  for (var t = 0; t <= 1.0001; t += 0.04) {
    out = "#" + c.map(function (v, i) { return ("0" + Math.round(v * (1 - t) + [4, 33, 12][i] * t).toString(16)).slice(-2); }).join("");
    if (bgs.every(function (bg) { return contrast(out, bg) >= target; })) return out;
  }
  return out;
}
function mixHex(a, b, t) {
  var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
  return "#" + [16, 8, 0].map(function (sh) { var v = Math.round((x >> sh & 255) * (1 - t) + (y >> sh & 255) * t); return ("0" + v.toString(16)).slice(-2); }).join("");
}
// Text color for a gene name on the white zoom panel (at least 4.5:1).
function inkOf(hex) { return darkenTo(hex, ["#ffffff"], 4.5); }
// One replicated chromosome in the classic X shape (modeled on a 3D render): two sister chromatids
// cross at the centromere; each arm curves outward and widens toward a rounded, club-like telomere.
function chromosomeSVG(o) {
  var W = o.W, H = o.H, cy = o.cy, cx = W / 2, tube = o.tube;
  var WC = o.wc || W * 0.16, WE = o.we || W * 0.36, N = o.n || 200, GLOW_ONLY = !!o.glowOnly, BI = o.bandK == null ? 1 : o.bandK;
  function arm(s, dir) {
    var yEnd = dir < 0 ? WE / 2 + 2 : H - WE / 2 - 2, span = Math.abs(yEnd - cy), S = W / 2 - WE / 2 - 2;
    var P = [[cx + s * W * 0.03, cy], [cx + s * W * 0.15, cy + dir * W * 0.14], [cx + s * S * 1.02, cy + dir * span * 0.42], [cx + s * S, yEnd]];
    var pts = [];
    for (var i = 0; i <= N; i++) {
      var t = i / N, u = 1 - t;
      var x = u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0];
      var y = u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1];
      var dx = 3 * u * u * (P[1][0] - P[0][0]) + 6 * u * t * (P[2][0] - P[1][0]) + 3 * t * t * (P[3][0] - P[2][0]);
      var dy = 3 * u * u * (P[1][1] - P[0][1]) + 6 * u * t * (P[2][1] - P[1][1]) + 3 * t * t * (P[3][1] - P[2][1]);
      var L = Math.hypot(dx, dy) || 1, k = Math.min(1, t / 0.55), sm = k * k * (3 - 2 * k);
      pts.push({ x: x, y: y, tx: dx / L, ty: dy / L, w: WC + (WE - WC) * (0.85 * sm + 0.15 * t) });
    }
    return { pts: pts, dir: dir };
  }
  function shape(a, f, i0, i1, cap) {
    var L = [], R = [], P = a.pts;
    function at(t) { // centerline sample at a fractional index, so band edges land exactly where asked
      var k = Math.min(P.length - 2, Math.floor(t)), u = t - k, p0 = P[k], p1 = P[k + 1];
      return { x: p0.x + (p1.x - p0.x) * u, y: p0.y + (p1.y - p0.y) * u, tx: p0.tx + (p1.tx - p0.tx) * u, ty: p0.ty + (p1.ty - p0.ty) * u, w: p0.w + (p1.w - p0.w) * u };
    }
    var idxs = [i0]; for (var i = Math.floor(i0) + 1; i < i1; i++) idxs.push(i); if (i1 !== i0) idxs.push(i1);
    idxs.forEach(function (t) {
      var q = t === Math.round(t) ? P[t] : at(t), h = q.w * f / 2;
      L.push([q.x - q.ty * h, q.y + q.tx * h]); R.push([q.x + q.ty * h, q.y - q.tx * h]);
    });
    var out = L.slice();
    if (cap) { // rounded telomere
      var e = P[i1], h = e.w * f / 2, a0 = Math.atan2(e.tx, -e.ty);
      for (var j = 1; j < 12; j++) { var an = a0 - Math.PI * j / 12; out.push([e.x + Math.cos(an) * h, e.y + Math.sin(an) * h]); }
    }
    out = out.concat(R.reverse());
    if (cap && i0 === 0) { // rounded inner end, hidden inside the centromere
      var b = P[0], hb = b.w * f / 2, b0 = Math.atan2(-b.tx, b.ty);
      for (var m = 1; m < 8; m++) { var bn = b0 - Math.PI * m / 8; out.push([b.x + Math.cos(bn) * hb, b.y + Math.sin(bn) * hb]); }
    }
    return "M" + out.map(function (v) { return v[0].toFixed(1) + "," + v[1].toFixed(1); }).join(" L") + " Z";
  }
  function idx(a, y) { // fractional index along the centerline where it reaches a given height
    var P = a.pts;
    for (var i = 0; i < P.length - 1; i++) {
      var y0 = P[i].y, y1 = P[i + 1].y;
      if ((y - y0) * (y - y1) <= 0 && y0 !== y1) return i + (y - y0) / (y1 - y0);
    }
    return Math.abs(P[0].y - y) < Math.abs(P[P.length - 1].y - y) ? 0 : P.length - 1;
  }
  var arms = [];
  [-1, 1].forEach(function (s) { [-1, 1].forEach(function (dir) { arms.push(arm(s, dir)); }); });
  function f(d, fill, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (extra || "") + '/>'; }
  function sh(x, y) { return ' transform="translate(' + x + ',' + y + ')"'; }
  var base = "", mid = "", light = "", marks = "", sheen = "", defs = "";
  arms.forEach(function (a) {
    if (!GLOW_ONLY) base += f(shape(a, 1, 0, N, true), tube[0]);
    if (!GLOW_ONLY) mid += f(shape(a, 0.84, 0, N, true), tube[1], sh(-W * 0.012, 0));
    if (!GLOW_ONLY) light += f(shape(a, 0.46, 0, N, true), tube[2], sh(-W * 0.04, -1) + ' opacity="0.55"');
    function band(yTop, hPx, fill, edge, wf, xf) {
      var m = yTop + hPx / 2; if ((m < cy) !== (a.dir < 0)) return;
      var i0 = idx(a, yTop), i1 = idx(a, yTop + hPx); if (i0 > i1) { var t = i0; i0 = i1; i1 = t; }
      if (i1 - i0 < 0.05 || i1 > N) return;
      marks += f(shape(a, wf || 0.94, i0, i1, false), fill, (edge ? ' stroke="' + edge + '" stroke-width="1.5" stroke-linejoin="round"' : "") + (xf || ""));
    }
    if (BI > 0 && !GLOW_ONLY) o.bands.forEach(function (b) { band(b[0] / 100 * H, b[1] / 100 * H, "rgba(" + o.band + "," + Math.min(0.8, b[2] * 1.05 * BI) + ")"); });
    // Gene bands are shaded the same way as the chromosome tube: a deeper shade along the chromatid's sides,
    // the true color across the middle and a lighter strip where the tube catches the light. The shading follows
    // the curve of the arm, so the band reads as part of the chromosome rather than a sticker on top.
    o.genes.forEach(function (g) {
      if (g.on && GLOW_ONLY) { // selected gene: a soft glow in its own color that fades in, following the band's shape
        var gid = "glw" + g.col.slice(1);
        if (defs.indexOf(gid) < 0) defs += '<filter id="' + gid + '" x="-60%" y="-300%" width="220%" height="700%"><feGaussianBlur stdDeviation="4.5"/></filter>';
        marks += '<g class="glowIn">';
        band(g.y - 11, 22, g.col, null, 1.25, ' filter="url(#' + gid + ')" opacity="0.9"');
        band(g.y - 9.5, 19, g.col, null, 1.05, ' filter="url(#' + gid + ')" opacity="0.8"');
        marks += '</g>';
      }
      if (GLOW_ONLY) return;
      // A hairline darker rim,
      // then the true color, then the same highlight strip as the tube.
      var deep = mixHex(g.col, "#04210c", 0.42), lite = mixHex(g.col, "#ffffff", 0.5);
      // The band stays inside the chromosome's own dark edge; its rim is a hairline (about 0.6px).
      band(g.y - 8.6, 17.2, deep, null, 0.86, sh(-W * 0.012, 0) + ' opacity="0.7"');
      band(g.y - 8, 16, g.col, null, 0.83, sh(-W * 0.012, 0));
      band(g.y - 8, 16, lite, null, 0.46, sh(-W * 0.04, -1) + ' opacity="0.55"');
    });
    if (!GLOW_ONLY) sheen += f(shape(a, 0.4, 0, N, true), "#ffffff", sh(-W * 0.04, -1) + ' opacity="0.07"') + f(shape(a, 0.1, Math.round(N / 24), N, true), "#ffffff", sh(-W * 0.07, -1.5) + ' opacity="0.22"');
  });
  return '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" style="overflow:visible;display:block"><defs>' + defs + '</defs>' + base + mid + light + marks + sheen + '</svg>';
}

// Final palette from the design ("final" in its PALETTES): light-green Education
// arm, green Competition arm, no grey G-bands (bandK 0).
var ARM_EDU = { title: "#15803d", tube: ["#5b886b", "#98c3a5", "#cae2cd"], band: "4,52,20" };
var ARM_COMP = { title: "#15803d", tube: ["#2c6f42", "#67ae79", "#a7d9b3"], band: "4,52,20" };
var GENE_COLS = {
  math: "#ff4d6d", physics: "#f77f00", chem: "#ffba08", bio: "#1d4ed8", econ: "#7209b7",
  buzz: "#22c55e", case: "#14b8a6", div: "#0ea5e9", work: "#3b82f6"
};

var CHROMS = [
  { num: "CHROMOSOME 1", title: "Education", locusPre: "1", H: 420, cen: 0.44, bands: [[3.5,2.5,.26],[8,3,.16],[15.5,4,.32],[20.5,2,.18],[30.5,3.5,.3],[36,1.8,.16],[47,5,.4],[52.5,3,.2],[59.5,4,.32],[65.5,2.5,.18],[70.5,3,.28],[79,4,.3],[84,2,.16],[93,3,.26]],
    genes: [
      { key: "math", name: "Math", pos: 12, col: "#16a34a", band: "p31", desc: "Intro math, one of our summer courses taught by university student volunteers." },
      { key: "physics", name: "Physics", pos: 27, col: "#2563eb", band: "p21", desc: "Intro physics, taught every summer by university student volunteers." },
      { key: "chem", name: "Chemistry", pos: 55, col: "#ea580c", band: "q12", desc: "Intro chemistry, taught every summer by university student volunteers." },
      { key: "bio", name: "Biology", pos: 74, col: "#c026d3", band: "q31", desc: "Intro biology, taught every summer by university student volunteers." },
      { key: "econ", name: "Economics", pos: 89, col: "#4f46e5", band: "q41", desc: "Intro economics, taught by university student volunteers." }
    ] },
  { num: "CHROMOSOME 2", title: "Competition", locusPre: "2", H: 300, cen: 0.42, bands: [[4.5,3,.26],[10.5,2,.16],[21,4,.32],[28,2.5,.18],[34.5,2,.2],[45,5,.38],[55.5,4,.3],[62.5,2,.16],[75.5,3.5,.3],[81.5,2,.16],[91.5,3,.26]],
    genes: [
      { key: "buzz", name: "Buzzer round", pos: 15, col: "#0891b2", band: "p22", desc: "BioBrawl's Science Bowl-style round: apply what you know, not just recall it." },
      { key: "case", name: "Biotech case", pos: 50, col: "#ca8a04", band: "q13", desc: "Teams pitch a real biotech investment and defend it in a live judge Q&A." },
      { key: "div", name: "Divisions", pos: 69, col: "#7c3aed", band: "q24", desc: "BioBrawl has two divisions: one for middle school teams and one for high school teams." },
      { key: "work", name: "Workshops", pos: 87, col: "#059669", band: "q32", desc: "Optional workshops for every registered BioBrawl team." }
    ] }
];
CHROMS[0].arm = ARM_EDU; CHROMS[1].arm = ARM_COMP;
CHROMS.forEach(function (c) {
  c.bandK = 0;
  c.genes.forEach(function (g) { g.col = GENE_COLS[g.key] || g.col; g.ink = inkOf(g.col); });
});

// Every gene in display order (auto-cycle walks this list).
var ORDER = [];
CHROMS.forEach(function (c, ci) { c.genes.forEach(function (g) { ORDER.push({ ci: ci, g: g }); }); });

// Seasonal hero buttons. BioBrawl season runs from the end of summer courses until the last BioBrawl event.
var SUMMER_COURSES_END = "08-31"; // month-day summer courses wrap up  [CONFIRM DATE]
var BIOBRAWL_END = "01-24";       // month-day of the last BioBrawl event (2027 presentations end Jan 24)
function inBiobrawlSeason(d) {
  var md = ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  return md > SUMMER_COURSES_END || md <= BIOBRAWL_END;
}

export { CHROMS, ORDER, WORDS, buildDNA, drawDNA, fitCanvas, tipFadeAt, chromosomeSVG, inBiobrawlSeason };
