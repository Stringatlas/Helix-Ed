<script lang="ts">
    import { onMount, onDestroy } from "svelte";
    import { MW, MH, HUB, PIN_DATA, type Pin } from "./schoolPins";
    import type { State, City, Water, Road } from "./schoolMapData";

    /* eslint-disable @typescript-eslint/no-explicit-any */

    // ---- static, SSR-safe derived data (pure computation) -----------------
    // Zoom each school needs: close for clusters (Bay Area, Seattle), wider for lone schools.
    const PINS: Pin[] = PIN_DATA.map((p) => ({ ...p, z: 1, st: p.c.split(", ").pop() as string }));
    PINS.forEach((p, i) => {
        let nd = 1e9;
        PINS.forEach((q, k) => {
            if (k !== i) nd = Math.min(nd, Math.hypot(p.x - q.x, p.y - q.y));
        });
        nd = Math.min(nd, Math.hypot(p.x - HUB.x, p.y - HUB.y) || 1e9);
        p.z = Math.max(2.6, Math.min(110, 140 / nd));
        if (p.c.indexOf("San Jose") >= 0 || p.c.indexOf("Palo Alto") >= 0) p.z = Math.min(200, p.z * 1.8); // South Bay: extra close
    });
    const SCOUNT: Record<string, number> = {};
    let SMAX = 1;
    PINS.forEach((p) => {
        SCOUNT[p.st] = (SCOUNT[p.st] || 0) + 1;
        SMAX = Math.max(SMAX, SCOUNT[p.st]);
    });

    // ---- reactive UI state -------------------------------------------------
    let idx = 0;
    let showCard = false;
    let cardX = 0;
    let cardY = 0;
    let narrow = false;
    let explore = false;
    let paused = false;
    let reduceMotion = false;
    let listOpen = false;
    let ready = false;

    $: cur = PINS[idx];

    let canvas: HTMLCanvasElement;
    let wrap: HTMLDivElement;
    let teardown: (() => void) | null = null;
    let destroyed = false;

    // Handles into the imperative map engine (set in onMount).
    let api = {
        enter: () => {},
        exit: () => {},
        reset: () => {},
        pick: (_i: number) => {},
        step: (_d: number) => {},
        toggle: () => {}
    };

    function toggleList() {
        listOpen = !listOpen;
    }

    onMount(() => {
        init();
    });

    onDestroy(() => {
        destroyed = true;
        if (teardown) teardown();
    });

    async function init() {
        const data = await import("./schoolMapData");
        if (destroyed || !canvas) return;
        teardown = start(data.STATES, data.CITIES, data.WATER, data.ROADS);
    }

    function start(STATES: State[], CITIES: City[], WATER: Water[], ROADS: Road[]) {
        const cv = canvas;
        const cx = cv.getContext("2d") as CanvasRenderingContext2D;
        const FONT = "Montserrat, sans-serif";

        // ---------------- geometry ----------------
        function inPoly(P: number[][], x: number, y: number) {
            let c = false;
            for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
                const a = P[i], b = P[j];
                if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
            }
            return c;
        }
        const MASKS: Record<number, any> = {};
        function spans(P: number[][], y: number) {
            const xs: number[] = [];
            for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
                const a = P[i], b = P[j];
                if (a[1] > y !== b[1] > y) xs.push(((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]);
            }
            return xs.sort((u, v) => u - v);
        }
        // land dots for grid octave o (step 12 / 2^o map units), filled by scanline
        function mask(o: number) {
            if (MASKS[o]) return MASKS[o];
            const st = 12 / Math.pow(2, o), nx = Math.ceil(MW / st) + 1, ny = Math.ceil(MH / st) + 1, m = new Uint8Array(nx * ny);
            for (let j = 0; j < ny; j++) {
                const y = j * st;
                for (let si = 0; si < STATES.length; si++) {
                    let L: number[] = [];
                    for (let ri = 0; ri < STATES[si].r.length; ri++) L = L.concat(spans(STATES[si].r[ri], y));
                    L.sort((u, v) => u - v);
                    for (let k = 0; k + 1 < L.length; k += 2)
                        for (let i = Math.max(0, Math.ceil(L[k] / st)); i * st < L[k + 1] && i < nx; i++) m[j * nx + i] = 1;
                }
            }
            return (MASKS[o] = { st, nx, ny, m });
        }
        function ctrl(a: any, b: any) {
            const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
            let nx = -dy / d, ny = dx / d;
            if (ny > 0) { nx = -nx; ny = -ny; }
            const k = 0.22;
            return { x: (a.x + b.x) / 2 + nx * d * k, y: (a.y + b.y) / 2 + ny * d * k };
        }
        function bez(a: any, c: any, b: any, t: number) {
            const u = 1 - t;
            return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y };
        }
        function easeIO(t: number) {
            return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        }

        const STB: Record<string, any> = {};
        STATES.forEach((S) => {
            const b = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
            S.r.forEach((R) =>
                R.forEach((q) => {
                    b.x0 = Math.min(b.x0, q[0]); b.x1 = Math.max(b.x1, q[0]);
                    b.y0 = Math.min(b.y0, q[1]); b.y1 = Math.max(b.y1, q[1]);
                })
            );
            STB[S.a] = b;
        });

        // ---------------- engine state ----------------
        let deep = false, hAlpha = 0, hShown = -1, lastHover = -1e9, cycStart = 0, wasCycling = false, lastNow = 0;
        let etween: any = null, selSt: string | null = null, mouse: { x: number; y: number } | null = null, hoverPin = -1, hoverSt: string | null = null;
        let raf = 0, visible = false, lastTs = 0, pickTimer: any = 0, warmTimer: any = 0;
        let cam = { x: HUB.x, y: HUB.y, z: 40 };
        let holdStart: number | null = null, holdZ = 1, leg: any = null, tail: any = null, prevIdx = -1, holdUntil = 0;
        const reduce = (() => {
            try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; }
        })();
        reduceMotion = reduce;
        if (reduce) paused = true;

        function clampCam(c: any) {
            // only keep the centre over the map; forcing the view inside the map edges made the camera lurch sideways when zoomed out
            return { x: Math.max(0, Math.min(MW, c.x)), y: Math.max(0, Math.min(MH, c.y)), z: c.z };
        }
        function toScreen(p: any, c: any, cw: number, ch: number) {
            const s = (cw / MW) * c.z;
            return { x: (p.x - c.x) * s + cw / 2, y: (p.y - c.y) * s + ch / 2 };
        }
        function calcHover(c: any, cw: number, ch: number, s: number) {
            hoverPin = -1; hoverSt = null;
            if (!mouse) return;
            let bd = 12;
            PINS.forEach((p, i) => {
                if (selSt && p.st !== selSt) return;
                const P = toScreen(p, c, cw, ch), d = Math.hypot(P.x - mouse!.x, P.y - mouse!.y);
                if (d < bd) { bd = d; hoverPin = i; }
            });
            if (hoverPin < 0) {
                const wx = (mouse.x - cw / 2) / s + c.x, wy = (mouse.y - ch / 2) / s + c.y;
                for (let si = 0; si < STATES.length; si++) {
                    const SS = STATES[si];
                    if (SS.r.some((R) => inPoly(R, wx, wy))) { hoverSt = SS.a; break; }
                }
            }
        }

        // ---------------- loop control ----------------
        function schedule() {
            if (!raf) raf = requestAnimationFrame(loop);
        }
        function shift(d: number) {
            // after being offscreen/hidden, slide every timeline forward so the tour resumes where it stopped
            if (leg && leg.t0 != null) leg.t0 += d;
            if (tail) tail.t0 += d;
            if (etween) etween.t0 += d;
            if (holdUntil) holdUntil += d;
            if (holdStart != null) holdStart += d;
            cycStart += d; lastHover += d;
        }

        function flyTo(x: number, y: number, z: number) {
            if (reduce) { cam = { x, y, z }; etween = null; schedule(); return; }
            etween = { x0: cam.x, y0: cam.y, z0: cam.z, x1: x, y1: y, z1: z, t0: performance.now(), dur: 1100 };
            schedule();
        }
        function focusState(a: string) {
            const b = STB[a];
            if (!b) return;
            selSt = a; deep = false;
            const bw = Math.max(1, b.x1 - b.x0), bh = Math.max(1, b.y1 - b.y0);
            flyTo((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, Math.max(1.2, Math.min(60, Math.min(MW / (bw * 1.35), MH / (bh * 1.35)))));
        }
        function resetView() { selSt = null; deep = false; flyTo(MW / 2, MH / 2, 0.9); }
        function enterExplore() {
            explore = true; leg = null; tail = null; holdUntil = 0; holdStart = null; selSt = null; showCard = false;
            flyTo(MW / 2, MH / 2, 0.9);
        }
        function exitExplore() {
            explore = false; etween = null; selSt = null; paused = reduce;
            go(idx, performance.now());
        }
        function placeCard() {
            const cw = cv.offsetWidth, ch = cv.offsetHeight;
            narrow = cw < 560;
            const p = toScreen(PINS[idx], clampCam(cam), cw, ch);
            const right = p.x < cw - 300;
            cardX = right ? p.x + 22 : p.x - 282;
            cardY = Math.max(12, Math.min(ch - 120, p.y - 44));
        }
        function startLeg(to: number, now: number) {
            holdStart = null; tail = null;
            const a = { x: cam.x, y: cam.y }, b = PINS[to], from: any = prevIdx >= 0 ? PINS[prevIdx] : HUB;
            const hop = Math.max(0.25, Math.hypot(b.x - from.x, b.y - from.y));
            // every hop looks the same on screen: the zoom is set by the hop's length.
            // in flight the two schools sit about half a screen apart; on arrival the camera is twice as close.
            const nx = PINS[(to + 1) % PINS.length], hopOut = Math.max(0.25, Math.hypot(nx.x - b.x, nx.y - b.y));
            // short hops zoom in harder than long ones (power > 1), so local moves still read as real travel
            const zfor = (d: number) => Math.max(1, Math.min(1500, (MW * 0.5) / d * (d < 40 ? Math.pow(40 / d, 0.35) : 1)));
            const caF = / CA$/.test(b.c) ? 0.45 : 1, fIn = hop > 100, fOut = hopOut > 100, zo0 = zfor(hopOut);
            // a long hop (a flight) shouldn't set the landing zoom: use the zoom of the nearby school-to-school hops instead
            const zt = (fIn ? (fOut ? zfor(15) : zo0) : zfor(hop)) * caF, zo = fOut ? zt / caF : zo0;
            // land between the scale of the hop in and the hop out, then a bit closer
            const z1 = Math.max(8, Math.min(1200, Math.sqrt(zt * zo) * 2.2 * caF)), z0 = cam.z;
            // smooth zoom-and-pan path (van Wijk & Nuij): zooms out exactly as much as the distance needs, at an even perceived speed
            const rho = 1.42, w0 = MW / z0, w1 = MW / z1, dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, d1 = Math.sqrt(d2);
            let vw: any;
            if (d1 < 1e-6) vw = { flat: true, S: Math.log(w1 / w0) / rho };
            else {
                const b0 = (w1 * w1 - w0 * w0 + rho * rho * rho * rho * d2) / (2 * w0 * rho * rho * d1), b1 = (w1 * w1 - w0 * w0 - rho * rho * rho * rho * d2) / (2 * w1 * rho * rho * d1);
                const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
                vw = { r0, S: (r1 - r0) / rho };
            }
            vw.rho = rho; vw.w0 = w0; vw.dx = dx; vw.dy = dy; vw.d1 = d1;
            const dur = Math.max(2200, Math.min(6500, Math.abs(vw.S) * 1050));
            leg = {
                a, c: ctrl(a, b), b: { x: b.x, y: b.y }, z0, z1, vw, t0: now, dur,
                arcA: prevIdx >= 0 ? from : null, arcC: ctrl(from, b), to, fly: Math.hypot(b.x - from.x, b.y - from.y) > 100
            };
            idx = to; showCard = false;
        }
        function arrive(now: number) {
            holdUntil = now + 2800; prevIdx = leg.to;
            tail = leg.arcA ? { A: leg.arcA, C: leg.arcC, B: PINS[leg.to], t0: now, dur: 2400 } : null;
            leg = null;
            placeCard();
            showCard = true;
        }
        function go(i: number, now: number) {
            idx = (i + PINS.length) % PINS.length;
            if (reduce) {
                const p = PINS[idx];
                cam = { x: p.x, y: p.y, z: Math.min(p.z, 4) };
                prevIdx = idx; leg = { to: idx }; arrive(now); schedule();
                return;
            }
            startLeg(idx, now);
            schedule();
        }

        // ---------------- drawing ----------------
        function drawExplore(c: any, cw: number, ch: number, now: number) {
            const vis: number[] = [];
            PINS.forEach((p, i) => {
                const P = toScreen(p, c, cw, ch);
                if (P.x < 8 || P.x > cw - 8 || P.y < 8 || P.y > ch - 8) return;
                if (selSt && p.st !== selSt) return;
                vis.push(i);
            });
            // hover label fades in and out slowly; the routine one-at-a-time labels wait a moment after hovering ends, then fade back in
            const dt = Math.max(0, Math.min(100, now - lastNow)); lastNow = now;
            if (hoverPin >= 0) {
                hShown = hoverPin; lastHover = now;
                hAlpha = reduce ? 1 : Math.min(1, hAlpha + dt / 700);
            } else hAlpha = reduce ? 0 : Math.max(0, hAlpha - dt / 800);
            const cycOn = !reduce && hoverPin < 0 && hAlpha <= 0.01 && now - lastHover > 1800 && vis.length > 0;
            if (cycOn && !wasCycling) cycStart = now;
            wasCycling = cycOn;
            const cyc = cycOn ? vis[Math.floor((now - cycStart) / 3200) % vis.length] : -1;
            const ph = ((now - cycStart) % 3200) / 3200, fade = easeIO(Math.min(1, ph * 4, (1 - ph) * 4));
            function pill(lines: string[], x: number, y: number, alpha: number) {
                cx.save(); cx.globalAlpha = alpha;
                let w = 0, i;
                for (i = 0; i < lines.length; i++) {
                    cx.font = (i ? "500 12px " : "700 13px ") + FONT;
                    w = Math.max(w, cx.measureText(lines[i]).width);
                }
                const bw = w + 22, bh = lines.length * 18 + 10, bx = Math.max(6, Math.min(cw - bw - 6, x - bw / 2));
                let by = y - bh - 14;
                by = Math.max(6, Math.min(ch - bh - 6, by));
                cx.fillStyle = "rgba(2,16,7,0.92)"; cx.strokeStyle = "rgba(60,255,90,0.55)"; cx.lineWidth = 1;
                cx.beginPath(); cx.rect(bx, by, bw, bh); cx.fill(); cx.stroke();
                cx.textAlign = "left";
                for (i = 0; i < lines.length; i++) {
                    cx.font = (i ? "500 12px " : "700 13px ") + FONT;
                    cx.fillStyle = i ? "#3cff5a" : "#ffffff";
                    cx.fillText(lines[i], bx + 11, by + 19 + i * 18);
                }
                cx.restore();
            }
            vis.forEach((i) => {
                const p = PINS[i], P = toScreen(p, c, cw, ch), hv = i === hoverPin, cu = i === cyc;
                if (cu) {
                    cx.strokeStyle = "rgba(60,255,90," + (0.8 * (1 - ph)).toFixed(3) + ")"; cx.lineWidth = 2;
                    cx.beginPath(); cx.arc(P.x, P.y, 7 + ph * 16, 0, 6.2832); cx.stroke();
                }
                cx.fillStyle = "rgba(4,33,12,0.95)"; cx.beginPath(); cx.arc(P.x, P.y, hv ? 9 : cu ? 8 : 6, 0, 6.2832); cx.fill();
                cx.fillStyle = hv || cu ? "#3cff5a" : "#a7f3b5"; cx.beginPath(); cx.arc(P.x, P.y, hv ? 6.5 : cu ? 5.5 : 3.8, 0, 6.2832); cx.fill();
            });
            if (hAlpha > 0.01 && hShown >= 0) {
                const hp = PINS[hShown], HP = toScreen(hp, c, cw, ch);
                pill([hp.n, hp.c], HP.x, HP.y, easeIO(hAlpha));
            } else if (cyc >= 0) {
                const cp = PINS[cyc], CP = toScreen(cp, c, cw, ch);
                pill([cp.n, cp.c], CP.x, CP.y, fade);
            }
        }

        function draw(now: number) {
            const cw = cv.offsetWidth, ch = cv.offsetHeight;
            if (!cw) return;
            const D = Math.min(window.devicePixelRatio || 1, 3);
            if (cv.width !== Math.round(cw * D) || cv.height !== Math.round(ch * D)) {
                cv.width = Math.round(cw * D); cv.height = Math.round(ch * D);
            }
            cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, cw, ch);
            const T = (txt: string, x: number, y: number) => cx.fillText(txt, x, y);
            const c = clampCam(cam), s = (cw / MW) * c.z;
            if (explore) calcHover(c, cw, ch, s);
            // dot grid: anchored to the map; finer grid fades in as you zoom so dots stay evenly spaced
            const lz = Math.log2(c.z) - 1, o = Math.max(0, Math.min(5, Math.floor(lz))), f = lz < 0 ? 0 : Math.max(0, Math.min(1, lz - o));
            function dots(oc: number, alpha: number, skipCoarse: boolean) {
                if (alpha <= 0.01) return;
                const M = mask(oc), st = M.st;
                const x0 = c.x - cw / 2 / s, y0 = c.y - ch / 2 / s, x1 = c.x + cw / 2 / s, y1 = c.y + ch / 2 / s;
                const i0 = Math.max(0, Math.floor(x0 / st)), i1 = Math.min(M.nx - 1, Math.ceil(x1 / st)), j0 = Math.max(0, Math.floor(y0 / st)), j1 = Math.min(M.ny - 1, Math.ceil(y1 / st));
                cx.fillStyle = "rgba(124,252,138," + (0.26 * alpha).toFixed(3) + ")"; cx.beginPath();
                for (let j = j0; j <= j1; j++)
                    for (let i = i0; i <= i1; i++) {
                        if (!M.m[j * M.nx + i]) continue;
                        if (skipCoarse && i % 2 === 0 && j % 2 === 0) continue;
                        const X = (i * st - c.x) * s + cw / 2, Y = (j * st - c.y) * s + ch / 2;
                        cx.moveTo(X + 2.2, Y); cx.arc(X, Y, 2.2, 0, 6.2832);
                    }
                cx.fill();
            }
            function ring(R: number[][]) {
                cx.moveTo((R[0][0] - c.x) * s + cw / 2, (R[0][1] - c.y) * s + ch / 2);
                for (let q = 1; q < R.length; q++) cx.lineTo((R[q][0] - c.x) * s + cw / 2, (R[q][1] - c.y) * s + ch / 2);
                cx.closePath();
            }
            cx.beginPath(); STATES.forEach((S) => S.r.forEach(ring));
            cx.save(); cx.fillStyle = "rgba(40,150,210,0.10)"; cx.fillRect(0, 0, cw, ch); cx.restore();
            cx.fillStyle = "#06200d"; cx.fill("evenodd"); cx.fillStyle = "rgba(124,252,138,0.07)"; cx.fill("evenodd");
            if (explore) {
                STATES.forEach((S) => {
                    const n = SCOUNT[S.a] || 0, hv = hoverSt === S.a;
                    if (!n && !hv) return;
                    cx.beginPath(); S.r.forEach(ring);
                    if (n) {
                        let al = 0.16 + 0.62 * Math.sqrt(n / SMAX);
                        if (c.z > 2.5) al *= 0.45;
                        cx.fillStyle = "rgba(60,255,90," + al.toFixed(3) + ")"; cx.fill("evenodd");
                    }
                    if (hv) { cx.fillStyle = "rgba(255,255,255,0.08)"; cx.fill("evenodd"); }
                });
            }
            // highways: interstates once zoomed past the whole-country view, local roads near schools when close
            if (c.z > 2.5) {
                cx.lineJoin = "round"; cx.lineCap = "round";
                [1, 2].forEach((k) => {
                    if (k === 2 && c.z < 12) return;
                    cx.beginPath();
                    ROADS.forEach((R) => {
                        if (R.k !== k || (!R.h && c.z > 60)) return;
                        const P = R.p;
                        cx.moveTo((P[0][0] - c.x) * s + cw / 2, (P[0][1] - c.y) * s + ch / 2);
                        for (let q = 1; q < P.length; q++) cx.lineTo((P[q][0] - c.x) * s + cw / 2, (P[q][1] - c.y) * s + ch / 2);
                    });
                    cx.strokeStyle = k === 1 ? "rgba(255,196,110,0.5)" : "rgba(255,214,150,0.32)";
                    cx.lineWidth = k === 1 ? 1.2 : 0.9; cx.setLineDash(k === 1 ? [] : [4, 3]); cx.stroke(); cx.setLineDash([]);
                });
            }

            dots(o, 0.45, false); dots(o + 1, 0.45 * easeIO(f), true);
            cx.beginPath(); STATES.forEach((S) => S.r.forEach(ring));
            cx.strokeStyle = "rgba(120,255,140,0.8)"; cx.lineWidth = c.z > 12 ? 2.2 : 1.3; cx.lineJoin = "round"; cx.stroke();
            // state names: large states from the start, small eastern ones once zoomed in
            cx.textAlign = "center"; cx.font = "600 " + (c.z > 6 ? 15 : 11) + "px " + FONT;
            const SMALL: Record<string, number> = { DC: 1, RI: 1, DE: 1, CT: 1, NJ: 1, MA: 1, NH: 1, VT: 1, MD: 1 };
            STATES.forEach((S) => {
                if (SMALL[S.a] && c.z < 3) return;
                const L = { x: (S.l[0] - c.x) * s + cw / 2, y: (S.l[1] - c.y) * s + ch / 2 };
                if (L.x < -40 || L.x > cw + 40 || L.y < -20 || L.y > ch + 20) return;
                const cn = explore ? SCOUNT[S.a] : 0;
                cx.fillStyle = cn ? "rgba(255,255,255,0.95)" : "rgba(190,240,200," + (c.z > 6 ? 0.22 : 0.4) + ")";
                T(S.a, L.x, L.y + 4);
            });
            // water names, each shown in the zoom range where it reads best
            cx.textAlign = "center";
            WATER.forEach((w) => {
                if (c.z < w.z0 || c.z > w.z1) return;
                const P = { x: (w.x - c.x) * s + cw / 2, y: (w.y - c.y) * s + ch / 2 };
                if (P.x < -120 || P.x > cw + 120 || P.y < -20 || P.y > ch + 20) return;
                cx.font = "italic 500 " + w.f + "px " + FONT; cx.fillStyle = "rgba(130,205,240,0.62)"; cx.fillText(w.n, P.x, P.y);
            });
            // cities for orientation (big cities always, suburbs when close)
            cx.textAlign = "left"; cx.font = "500 11px " + FONT;
            const CL = [{ x: (HUB.x - c.x) * s + cw / 2, y: (HUB.y - c.y) * s + ch / 2 }].concat(PINS.map((p) => ({ x: (p.x - c.x) * s + cw / 2, y: (p.y - c.y) * s + ch / 2 })));
            const CL0 = CL.length - 1;
            CITIES.forEach((C) => {
                if (c.z < 2.5 && C.n !== "San Francisco") return;
                if ((C.t === 2 && c.z < 7) || (C.t === 3 && c.z < 25)) return;
                const P = { x: (C.x - c.x) * s + cw / 2, y: (C.y - c.y) * s + ch / 2 };
                if (P.x < -80 || P.x > cw + 10 || P.y < -10 || P.y > ch + 10) return;
                if (CL.some((q, qi) => (C.t === 2 || qi > CL0) && Math.abs(q.x - P.x) < 70 && Math.abs(q.y - P.y) < 16)) return;
                CL.push(P);
                cx.fillStyle = "rgba(255,255,255,0.55)"; cx.beginPath(); cx.arc(P.x, P.y, 2, 0, 6.2832); cx.fill();
                cx.fillStyle = "rgba(225,240,230,0.6)";
                const lft = CL.slice(0, CL0 + 1).some((q) => q.x - P.x > -4 && q.x - P.x < 80 && Math.abs(q.y - P.y) < 14);
                cx.textAlign = lft ? "right" : "left"; T(C.n, lft ? P.x - 6 : P.x + 5, P.y - 4);
            });
            if (!explore) {
                // spokes: Berkeley to every school
                const H = toScreen(HUB, c, cw, ch);
                PINS.forEach((p) => {
                    const k = ctrl(HUB, p), K = toScreen(k, c, cw, ch), P = toScreen(p, c, cw, ch);
                    cx.strokeStyle = "rgba(124,252,138,0.28)"; cx.lineWidth = 1.2; cx.setLineDash([3, 5]);
                    cx.beginPath(); cx.moveTo(H.x, H.y); cx.quadraticCurveTo(K.x, K.y, P.x, P.y); cx.stroke();
                });
                cx.setLineDash([]);
                // travel arc, drawn up to where the camera is
                if (leg && leg.arcA) {
                    const e = Math.max(0, Math.min(1, leg.u || 0));
                    cx.strokeStyle = "#3cff5a"; cx.lineWidth = 2.6; cx.lineCap = "round"; cx.beginPath();
                    for (let n = 0; n <= 48; n++) {
                        const q = toScreen(bez(leg.arcA, leg.arcC, PINS[leg.to], (e * n) / 48), c, cw, ch);
                        if (n) cx.lineTo(q.x, q.y); else cx.moveTo(q.x, q.y);
                    }
                    cx.stroke();
                    const hd = toScreen(bez(leg.arcA, leg.arcC, PINS[leg.to], e), c, cw, ch);
                    const e2 = e > 0.03 ? e - 0.03 : e + 0.03, pv = toScreen(bez(leg.arcA, leg.arcC, PINS[leg.to], e2), c, cw, ch);
                    const ang = Math.atan2(hd.y - pv.y, hd.x - pv.x) + (e > 0.03 ? 0 : Math.PI);
                    cx.save(); cx.translate(hd.x, hd.y); cx.rotate(ang); cx.lineJoin = "round"; cx.strokeStyle = "rgba(2,20,10,0.9)"; cx.lineWidth = 1.6; cx.fillStyle = "#eaffea";
                    if (leg.fly) {
                        const PL = [[12, 0], [4.5, -2], [-1, -11], [-4, -11], [-2.5, -2], [-8.5, -1.5], [-10.5, -5], [-13, -5], [-11.5, 0]];
                        cx.beginPath();
                        PL.forEach((q, qi) => { if (qi) cx.lineTo(q[0], q[1]); else cx.moveTo(q[0], q[1]); });
                        for (let qi2 = PL.length - 2; qi2 >= 1; qi2--) cx.lineTo(PL[qi2][0], -PL[qi2][1]);
                        cx.closePath(); cx.stroke(); cx.fill();
                    } else {
                        cx.fillRect(-10, -5, 20, 10); cx.strokeRect(-10, -5, 20, 10);
                        cx.fillStyle = "#0b3a1a"; cx.fillRect(2, -3.6, 4.5, 7.2); cx.fillRect(-7.5, -3.6, 3, 7.2);
                        cx.fillStyle = "#ffe08a"; cx.fillRect(9, -4, 1.4, 2); cx.fillRect(9, 2, 1.4, 2);
                    }
                    cx.restore();
                }
                // after landing, the trail is erased from its back end until it reaches the school
                if (tail) {
                    const u = easeIO(Math.min(1, (now - tail.t0) / tail.dur));
                    if (u < 1 && !reduce) {
                        cx.strokeStyle = "#3cff5a"; cx.lineWidth = 2.6; cx.lineCap = "round"; cx.beginPath();
                        for (let n2 = 0; n2 <= 48; n2++) {
                            const q2 = toScreen(bez(tail.A, tail.C, tail.B, u + ((1 - u) * n2) / 48), c, cw, ch);
                            if (n2) cx.lineTo(q2.x, q2.y); else cx.moveTo(q2.x, q2.y);
                        }
                        cx.stroke();
                    }
                }
                // hub
                cx.save(); cx.translate(H.x, H.y); cx.rotate(Math.PI / 4); cx.fillStyle = "#ffffff"; cx.fillRect(-5, -5, 10, 10); cx.restore();
                cx.font = "600 12px " + FONT; cx.fillStyle = "#ffffff"; cx.textAlign = "right"; T("Berkeley, CA · HelixEd", H.x - 12, H.y + 4);
            }
            // pins
            if (explore) drawExplore(c, cw, ch, now);
            else {
                const LBL = [toScreen(PINS[idx], c, cw, ch)];
                PINS.forEach((p, i) => {
                    const P = toScreen(p, c, cw, ch), on = i === idx;
                    if (on && !leg && !reduce) {
                        const ph = (now / 1600) % 1;
                        cx.strokeStyle = "rgba(60,255,90," + (0.9 * (1 - ph)).toFixed(3) + ")"; cx.lineWidth = 2;
                        cx.beginPath(); cx.arc(P.x, P.y, 7 + ph * 20, 0, 6.2832); cx.stroke();
                    }
                    cx.fillStyle = "rgba(4,33,12,0.9)"; cx.beginPath(); cx.arc(P.x, P.y, on ? 9 : 6.5, 0, 6.2832); cx.fill();
                    cx.fillStyle = on ? "#3cff5a" : "#a7f3b5"; cx.beginPath(); cx.arc(P.x, P.y, on ? 6.5 : 4.2, 0, 6.2832); cx.fill();
                    if (!on && c.z > 3 && !LBL.some((q) => Math.abs(q.x - P.x) < 150 && Math.abs(q.y - P.y) < 14)) {
                        LBL.push(P);
                        cx.font = "500 11px " + FONT; cx.textAlign = "left"; cx.fillStyle = "rgba(217,239,223,0.75)"; T(p.n, P.x + 9, P.y + 4);
                    }
                });
            }
            // mini country map (animation only): which school the tour is at
            if (!explore && c.z > 2.2) {
                const mw = Math.min(190, cw * 0.3), mh = (mw * MH) / MW, mx = 14, my = ch - mh - 14, ms = mw / MW;
                cx.fillStyle = "rgba(2,16,7,0.88)"; cx.strokeStyle = "rgba(60,255,90,0.35)"; cx.lineWidth = 1;
                cx.beginPath(); cx.rect(mx - 6, my - 6, mw + 12, mh + 12); cx.fill(); cx.stroke();
                cx.beginPath();
                STATES.forEach((S) =>
                    S.r.forEach((R) => {
                        cx.moveTo(mx + R[0][0] * ms, my + R[0][1] * ms);
                        for (let q = 1; q < R.length; q++) cx.lineTo(mx + R[q][0] * ms, my + R[q][1] * ms);
                        cx.closePath();
                    })
                );
                cx.fillStyle = "rgba(124,252,138,0.18)"; cx.fill("evenodd"); cx.strokeStyle = "rgba(160,255,175,0.3)"; cx.lineWidth = 0.6; cx.stroke();
                PINS.forEach((p, i) => {
                    cx.fillStyle = i === idx ? "#3cff5a" : "rgba(167,243,181,0.8)";
                    cx.beginPath(); cx.arc(mx + p.x * ms, my + p.y * ms, i === idx ? 2.6 : 1.6, 0, 6.2832); cx.fill();
                });
            }
        }

        function loop(ts: number) {
            raf = 0;
            const now = ts;
            if (lastTs && now - lastTs > 250) shift(now - lastTs);
            lastTs = now;
            if (explore) {
                if (etween) {
                    const te = Math.min(1, (now - etween.t0) / etween.dur), ee = easeIO(te);
                    cam = {
                        x: etween.x0 + (etween.x1 - etween.x0) * ee,
                        y: etween.y0 + (etween.y1 - etween.y0) * ee,
                        z: Math.exp(Math.log(etween.z0) + (Math.log(etween.z1) - Math.log(etween.z0)) * ee)
                    };
                    if (te >= 1) etween = null;
                }
            } else if (leg && leg.a) {
                const t = Math.min(1, (now - leg.t0) / leg.dur), V = leg.vw, sv = (0.5 - 0.5 * Math.cos(Math.PI * t)) * V.S;
                let u, w;
                if (V.flat) { u = t; w = V.w0 * Math.exp(V.rho * sv); }
                else {
                    const ch0 = Math.cosh(V.r0);
                    u = (V.w0 / (V.rho * V.rho * V.d1)) * (ch0 * Math.tanh(V.rho * sv + V.r0) - Math.sinh(V.r0));
                    w = (V.w0 * ch0) / Math.cosh(V.rho * sv + V.r0);
                }
                if (t >= 1) { u = 1; w = MW / leg.z1; }
                leg.u = u;
                // follow the arc: the straight-line centre plus the arc's bulge at the same fraction
                const mx = (leg.a.x + leg.b.x) / 2, my = (leg.a.y + leg.b.y) / 2, k2 = 2 * u * (1 - u);
                cam = { x: leg.a.x + u * V.dx + k2 * (leg.c.x - mx), y: leg.a.y + u * V.dy + k2 * (leg.c.y - my), z: MW / w };
                if (t >= 1) arrive(now);
            } else if (holdUntil && !reduce) {
                if (holdStart == null) { holdStart = now; holdZ = cam.z; }
                const hp = Math.min(1, (now - holdStart) / 2800);
                cam.z = holdZ * (1 + 0.08 * easeIO(hp));
                if (!paused && now > holdUntil && (!tail || now > tail.t0 + tail.dur)) { holdStart = null; go(idx + 1, now); }
            }
            draw(now);
            // Continuous animation only while visible and motion is allowed; otherwise redraw on demand.
            if (!reduce && visible) raf = requestAnimationFrame(loop);
        }

        // ---------------- interaction ----------------
        function onMove(ev: MouseEvent) {
            const r = cv.getBoundingClientRect();
            mouse = { x: ev.clientX - r.left, y: ev.clientY - r.top };
            if (reduce) schedule();
        }
        function onLeave() { mouse = null; if (reduce) schedule(); }
        function onClick(ev: MouseEvent) {
            const r = cv.getBoundingClientRect();
            mouse = { x: ev.clientX - r.left, y: ev.clientY - r.top };
            if (!explore) { enterExplore(); return; }
            const cc = clampCam(cam);
            calcHover(cc, cv.offsetWidth, cv.offsetHeight, (cv.offsetWidth / MW) * cc.z);
            if (deep) { resetView(); return; }
            if (hoverPin >= 0) {
                const hp = PINS[hoverPin];
                if (selSt === hp.st) { deep = true; flyTo(hp.x, hp.y, Math.min(400, Math.max(cam.z * 2.5, 20))); }
                else focusState(hp.st);
                return;
            }
            if (hoverSt) {
                if (!selSt) focusState(hoverSt);
                else if (selSt === hoverSt || !SCOUNT[selSt]) resetView();
                else focusState(hoverSt);
                return;
            }
            if (!selSt && !etween && cam.z < 0.95) { exitExplore(); return; }
            resetView();
        }
        cv.addEventListener("mousemove", onMove);
        cv.addEventListener("mouseleave", onLeave);
        cv.addEventListener("click", onClick);

        // Redraw (and re-place the card) when the canvas size changes.
        const ro = new ResizeObserver(() => {
            if (showCard && !explore) placeCard();
            schedule();
        });
        ro.observe(cv);

        // Run the animation loop only while the map is on screen.
        const io = new IntersectionObserver((entries) => {
            visible = entries.some((e) => e.isIntersecting);
            if (visible) schedule();
        });
        io.observe(wrap);

        // Fonts load after first paint; redraw once they are ready.
        try { (document as any).fonts?.ready.then(() => schedule()); } catch (e) { /* ignore */ }

        warmTimer = setTimeout(() => { for (let o = 1; o <= 6; o++) mask(o); }, 300); // warm up finer dot grids

        api = {
            enter: enterExplore,
            exit: exitExplore,
            reset: resetView,
            pick: (i: number) => {
                if (explore) {
                    const pp = PINS[i];
                    focusState(pp.st);
                    clearTimeout(pickTimer);
                    const fly = () => { if (explore) flyTo(pp.x, pp.y, Math.min(400, Math.max(cam.z * 2.5, 20))); };
                    if (reduce) fly(); else pickTimer = setTimeout(fly, 1200);
                    return;
                }
                paused = true;
                go(i, performance.now());
            },
            step: (d: number) => { paused = true; go(idx + d, performance.now()); },
            toggle: () => {
                if (reduce) return;
                paused = !paused;
                if (!paused) holdUntil = performance.now() + 600;
                schedule();
            }
        };

        ready = true;
        // start the tour
        prevIdx = -1;
        go(0, performance.now());

        return () => {
            cancelAnimationFrame(raf); raf = 0;
            clearTimeout(pickTimer); clearTimeout(warmTimer);
            cv.removeEventListener("mousemove", onMove);
            cv.removeEventListener("mouseleave", onLeave);
            cv.removeEventListener("click", onClick);
            ro.disconnect(); io.disconnect();
        };
    }
</script>

<div class="map-wrap" bind:this={wrap}>
    <div class="stage">
        <div class="mapbox">
            <!-- svelte-ignore a11y-no-interactive-element-to-noninteractive-role -->
            <canvas bind:this={canvas} role="img" aria-label="Map of participating schools. Click to explore by state."></canvas>
        </div>
        {#if showCard}
            <div
                class="mcard"
                class:inflow={narrow}
                role="status"
                style={narrow ? undefined : `left: ${Math.round(cardX)}px; top: ${Math.round(cardY)}px`}
            >
                <p class="city">{cur.c}</p>
                <p class="name">{cur.n}</p>
            </div>
        {/if}
    </div>

    <div class="controls">
        {#if !explore}
            <button type="button" class="ib" aria-label="Previous school" disabled={!ready} on:click={() => api.step(-1)}>
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6" /></svg>
            </button>
            {#if !reduceMotion}
                <button type="button" class="ib" aria-label={paused ? "Play tour" : "Pause tour"} disabled={!ready} on:click={() => api.toggle()}>
                    {#if paused}
                        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                    {:else}
                        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>
                    {/if}
                </button>
            {/if}
            <button type="button" class="ib" aria-label="Next school" disabled={!ready} on:click={() => api.step(1)}>
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6" /></svg>
            </button>
            <span class="counter" aria-hidden="true">{idx + 1} of {PINS.length}</span>
            <button type="button" class="txt" disabled={!ready} on:click={() => api.enter()}>Explore by state</button>
        {:else}
            <button type="button" class="txt" on:click={() => api.reset()}>Reset view</button>
            <button type="button" class="txt" on:click={() => api.exit()}>Back to tour</button>
        {/if}
        <button type="button" class="txt list-toggle" aria-expanded={listOpen} aria-controls="school-list" on:click={toggleList}>
            {listOpen ? "Hide school list" : "Show all schools"}
        </button>
    </div>

    {#if listOpen}
        <ol id="school-list" class="list">
            {#each PINS as p, i}
                <li>
                    <button type="button" class="row" aria-current={!explore && i === idx ? "true" : undefined} class:on={!explore && i === idx} on:click={() => api.pick(i)}>
                        <span class="rn">{p.n}</span>
                        <span class="rc">{p.c}</span>
                    </button>
                </li>
            {/each}
        </ol>
    {/if}
</div>

<style lang="scss">
    .map-wrap {
        max-width: var(--content-max);
        margin: 0 auto;
        padding: 0 6%;
        text-align: left;
        display: flex;
        flex-direction: column;
        gap: 16px;
        box-sizing: border-box;

        @media (max-width: $mobile-width) {
            padding: 0 16px;
        }
    }

    .stage {
        position: relative;
    }

    .mapbox {
        position: relative;
        width: 100%;
        aspect-ratio: 960 / 528;
        overflow: hidden;
        border-radius: 16px;
        background: rgba(2, 16, 7, 0.35);
        border: 1px solid rgba(0, 224, 0, 0.18);
    }

    canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        display: block;
        cursor: pointer;
    }

    .mcard {
        position: absolute;
        width: 260px;
        box-sizing: border-box;
        padding: 14px 16px;
        border-radius: 12px;
        background: rgba(2, 16, 7, 0.92);
        border: 1px solid rgba(60, 255, 90, 0.45);
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
        z-index: 4;
        animation: cardIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;

        &.inflow {
            position: static;
            width: 100%;
            margin-top: 12px;
        }

        p {
            margin: 0;
        }

        .city {
            margin-bottom: 4px;
            font-size: 14px;
            font-weight: 600;
            color: $dk-accent;
        }

        .name {
            font-size: 18px;
            line-height: 1.3;
            font-weight: 700;
            color: $dk-text;
        }
    }

    .controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
    }

    .ib {
        width: 44px;
        height: 44px;
        border-radius: 999px;
        border: 1px solid rgba(0, 224, 0, 0.45);
        background: transparent;
        color: $dk-body;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;

        &:hover:not(:disabled) {
            background: rgba(60, 255, 90, 0.08);
        }

        &:disabled {
            opacity: 0.5;
            cursor: default;
        }
    }

    .txt {
        min-height: 44px;
        padding: 0 18px;
        border-radius: 999px;
        border: 1px solid rgba(0, 224, 0, 0.45);
        background: transparent;
        color: $dk-body;
        font: inherit;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;

        &:hover:not(:disabled) {
            background: rgba(60, 255, 90, 0.08);
        }

        &:disabled {
            opacity: 0.5;
            cursor: default;
        }
    }

    .list-toggle {
        margin-left: auto;

        @media (max-width: $mobile-width) {
            margin-left: 0;
        }
    }

    .ib:focus-visible,
    .txt:focus-visible,
    .row:focus-visible {
        outline: 2px solid $dk-accent;
        outline-offset: 2px;
    }

    .counter {
        padding: 0 6px;
        font-size: 14px;
        font-variant-numeric: tabular-nums;
        color: $dk-muted;
    }

    .list {
        list-style: none;
        margin: 0;
        padding: 12px;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
        gap: 4px;
        background: $dk-card;
        border: 1px solid $dk-card-border;
        border-radius: 16px;
    }

    .row {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 2px;
        width: 100%;
        text-align: left;
        padding: 10px 12px;
        border: 0;
        border-radius: 8px;
        font: inherit;
        cursor: pointer;
        background: transparent;
        color: $dk-body;
        transition: background-color 0.2s cubic-bezier(0.22, 1, 0.36, 1), color 0.2s cubic-bezier(0.22, 1, 0.36, 1);

        &:hover {
            background: rgba(60, 255, 90, 0.08);
        }

        &.on {
            background: rgba(60, 255, 90, 0.14);
            color: $dk-text;
        }

        .rn {
            font-size: 15px;
            font-weight: 600;
        }

        .rc {
            font-size: 13px;
            color: #93b59b;
        }
    }

    @keyframes cardIn {
        from {
            opacity: 0;
            transform: translateY(6px);
        }
        to {
            opacity: 1;
            transform: none;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .mcard {
            animation: none;
        }
    }
</style>
