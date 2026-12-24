<script lang="ts">
    /**
     * Light drawn as an ordered dither: a few flat greens in a fixed 8x8
     * pattern, instead of a blurred gradient. It drifts slowly, gathers under
     * the cursor, and sends out a ring wherever it is clicked or tapped, like a
     * buzzer going off.
     *
     * Fills its nearest positioned ancestor and listens there, so buttons and
     * the stag keep working. It draws only while on screen. With animations
     * turned off it is one still picture.
     */
    import { onMount } from "svelte";

    /** What the light sits behind: a selector inside the same parent. */
    export let behind: string;
    /** How far the light reaches, in multiples of the size of `behind`. */
    export let reach = 1.5;
    /** Dimmest to brightest. Below the first there is nothing at all. */
    export let colors = ["#06350f", "#0a5a1a", "#109430"];

    let canvas: HTMLCanvasElement;

    // The 8x8 Bayer matrix, as thresholds between 0 and 1.
    const bayer = Float32Array.from({ length: 64 }, (_, i) => {
        const x = i & 7;
        const y = i >> 3;
        let v = 0;
        for (let b = 0; b < 3; b++) v = (v << 2) | (((((x ^ y) >> b) & 1) << 1) | ((y >> b) & 1));
        return (v + 0.5) / 64;
    });

    // 0.62 + 0.38 sin(v), looked up: it is needed for every dot of every frame.
    const WAVE = Float32Array.from({ length: 1024 }, (_, i) => 0.62 + 0.38 * Math.sin((i / 1024) * Math.PI * 2));
    const TURN = (2.1 * 1024) / (Math.PI * 2);

    type Ring = { x: number; y: number; at: number };
    const RING_LIFE = 1500; // ms

    onMount(() => {
        const host = canvas.parentElement!;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        // Little-endian RGBA, so a dot is one write.
        const ink = [0, ...colors.map((c) => {
            const n = parseInt(c.slice(1), 16);
            return ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
        })];

        let dot = 4; // size of one dot, in CSS pixels
        let cols = 0;
        let rows = 0;
        let image: ImageData;
        let px: Uint32Array;
        let glow: Float32Array; // how much light reaches each dot
        let from: Int32Array; // the lit part of each row
        let to: Int32Array;
        const frame = window.matchMedia("(pointer: coarse)").matches ? 1000 / 24 : 1000 / 30;
        let raf = 0;
        let last = 0;
        let seen = false;
        let rings: Ring[] = [];
        let wasTouched = false;
        // The cursor's own light eases after it, and fades when it leaves.
        const hand = { x: 0, y: 0, tx: 0, ty: 0, on: 0, want: 0 };
        const still = window.matchMedia("(prefers-reduced-motion: reduce)");

        function measure() {
            const h = host.getBoundingClientRect();
            const s = host.querySelector(behind)?.getBoundingClientRect();
            if (!h.width || !h.height || !s?.width) {
                cols = canvas.width = 0; // nothing to light on this screen size
                return;
            }
            dot = h.width < 768 ? 3 : 4;
            cols = Math.ceil(h.width / dot);
            rows = Math.ceil(h.height / dot);
            canvas.width = cols;
            canvas.height = rows;
            canvas.style.width = `${cols * dot}px`;
            canvas.style.height = `${rows * dot}px`;
            image = ctx!.createImageData(cols, rows);
            px = new Uint32Array(image.data.buffer);
            glow = new Float32Array(cols * rows);
            from = new Int32Array(rows).fill(cols);
            to = new Int32Array(rows);
            const cx = (s.left + s.width / 2 - h.left) / dot;
            const cy = (s.top + s.height / 2 - h.top) / dot;
            const r = (Math.max(s.width, s.height) * reach) / dot;
            for (let y = 0, i = 0; y < rows; y++)
                for (let x = 0; x < cols; x++, i++) {
                    const d = Math.hypot(x - cx, y - cy) / r;
                    if (d >= 1) continue;
                    glow[i] = (1 - d * d) ** 2;
                    from[y] = Math.min(from[y], x);
                    to[y] = x + 1;
                }
            draw(performance.now());
        }

        function draw(now: number) {
            if (!cols) return;
            const t = still.matches ? 0 : now / 1000;
            // Three slow waves crossing. Each depends on one number, so a table per wave does.
            const a = Float32Array.from({ length: cols }, (_, x) => Math.sin(x * 0.075 + t * 0.5) * 0.5);
            const b = Float32Array.from({ length: rows }, (_, y) => Math.sin(y * 0.09 - t * 0.38));
            const c = Float32Array.from({ length: cols + rows }, (_, k) => Math.sin(k * 0.048 + t * 0.3));
            rings = rings.filter((r) => now - r.at < RING_LIFE);
            const top = colors.length;
            const handR = 90 / dot;

            const touched = hand.on > 0.01 || rings.length > 0;
            const live = rings.map((r) => {
                const age = (now - r.at) / RING_LIFE;
                return { x: r.x, y: r.y, r: 30 + 560 * (1 - (1 - age) ** 2), w: 16 + 46 * age, k: (1 - age) * 0.95 };
            });

            if (wasTouched || touched) px.fill(0);
            wasTouched = touched;
            for (let y = 0; y < rows; y++) {
                const by = (y & 7) << 3;
                const by0 = b[y];
                const end = touched ? cols : to[y];
                for (let x = touched ? 0 : from[y], i = y * cols + x; x < end; x++, i++) {
                    let v = glow[i];
                    if (v > 0) v *= WAVE[((a[x] + by0 + c[x + y]) * TURN) & 1023];
                    if (touched) {
                        const dx = (x - hand.x) / handR;
                        const dy = (y - hand.y) / handR;
                        const d = dx * dx + dy * dy;
                        if (d < 1) v += (1 - d) * (1 - d) * 0.42 * hand.on;
                        for (const r of live) {
                            const off = Math.abs(Math.sqrt((x - r.x) ** 2 + (y - r.y) ** 2) * dot - r.r) / r.w;
                            if (off < 1) v += (1 - off) * r.k;
                        }
                    }
                    v = Math.min(v, 0.999) * top;
                    const step = v | 0;
                    px[i] = ink[v - step > bayer[by | (x & 7)] ? step + 1 : step];
                }
            }
            ctx!.putImageData(image, 0, 0);
        }

        function loop(now: number) {
            raf = requestAnimationFrame(loop);
            if (now - last < frame - 2) return;
            last = now;
            hand.x += (hand.tx - hand.x) * 0.18;
            hand.y += (hand.ty - hand.y) * 0.18;
            hand.on += (hand.want - hand.on) * 0.1;
            draw(now);
        }
        function run() {
            cancelAnimationFrame(raf);
            if (seen && !still.matches) raf = requestAnimationFrame(loop);
            else draw(performance.now());
        }

        function spot(e: PointerEvent) {
            const h = canvas.getBoundingClientRect();
            return { x: (e.clientX - h.left) / dot, y: (e.clientY - h.top) / dot };
        }
        function onMove(e: PointerEvent) {
            const p = spot(e);
            if (hand.on < 0.05) Object.assign(hand, p);
            hand.tx = p.x;
            hand.ty = p.y;
            hand.want = 1;
        }
        function onDown(e: PointerEvent) {
            onMove(e);
            rings = [...rings.slice(-3), { ...spot(e), at: performance.now() }];
        }
        function onUp(e: PointerEvent) {
            if (e.type === "pointerleave" || e.pointerType !== "mouse") hand.want = 0;
        }

        const size = new ResizeObserver(measure);
        size.observe(host);
        const view = new IntersectionObserver(([e]) => {
            seen = e.isIntersecting;
            run();
        });
        view.observe(canvas);
        host.addEventListener("pointermove", onMove);
        host.addEventListener("pointerdown", onDown);
        for (const n of ["pointerup", "pointercancel", "pointerleave"] as const) host.addEventListener(n, onUp);
        still.addEventListener("change", run);

        return () => {
            cancelAnimationFrame(raf);
            size.disconnect();
            view.disconnect();
            host.removeEventListener("pointermove", onMove);
            host.removeEventListener("pointerdown", onDown);
            for (const n of ["pointerup", "pointercancel", "pointerleave"] as const) host.removeEventListener(n, onUp);
            still.removeEventListener("change", run);
        };
    });
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style lang="scss">
    canvas {
        position: absolute;
        left: 0;
        top: 0;
        pointer-events: none;
        image-rendering: pixelated;
    }
</style>
