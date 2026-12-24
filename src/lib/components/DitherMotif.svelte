<script lang="ts" context="module">
    /** Light at a point: 0 is empty, 1 is solid. x runs 0 to `wide`, y runs 0 (top) to 1. */
    type Field = (x: number, y: number, t: number, wide: number) => number;

    const { sin, cos, abs, hypot, max, min, exp, PI } = Math;
    const ball = (dx: number, dy: number, r: number) => (r * r) / (dx * dx + dy * dy + 0.0004);
    /** The same, cut off so its tail doesn't sprinkle dots everywhere. */
    const dotAt = (dx: number, dy: number, r: number) => max(0, min(1, ball(dx, dy, r) - 0.16));
    /** Solid inside, falling off over `soft` outside. */
    const edge = (d: number, soft: number) => (d <= 0 ? 1 : max(0, 1 - d / soft));

    const fields: Record<string, Field> = {
        // Two waves adding up to a third.
        math: (x, y, t) => {
            const a = 0.5 + 0.17 * sin(x * 5 + t * 1.1) + 0.13 * sin(x * 8.5 - t * 1.6);
            const below = y > a ? 0.62 * (1 - (y - a) / 0.75) : 0;
            return max(edge(abs(y - a) - 0.022, 0.05), below);
        },
        // An atom: three tilted orbits, an electron on each.
        physics: (x, y, t, wide) => {
            const dx = x - wide / 2;
            const dy = y - 0.5;
            let v = dotAt(dx, dy, 0.08);
            for (let k = 0; k < 3; k++) {
                const c = cos((k * PI) / 3 + 0.3);
                const s = sin((k * PI) / 3 + 0.3);
                const u = (dx * c + dy * s) / 0.44;
                const w = (dy * c - dx * s) / 0.15;
                v = max(v, 0.5 * edge(abs(hypot(u, w) - 1) - 0.05, 0.16));
                const p = t * 1.5 + k * 2.1;
                v = max(v, dotAt(dx - (cos(p) * 0.44 * c - sin(p) * 0.15 * s), dy - (cos(p) * 0.44 * s + sin(p) * 0.15 * c), 0.046));
            }
            return v;
        },
        // Something fizzing: bubbles rising through a liquid.
        chemistry: (x, y, t, wide) => {
            const top = 0.4 + 0.03 * sin(x * 7 + t * 1.8) + 0.02 * sin(x * 13 - t * 2.3);
            let v = y > top ? 0.3 + 0.55 * (y - top) : 0;
            for (let k = 0; k < 8; k++) {
                const life = (t * (0.13 + (k % 3) * 0.035) + k * 0.37) % 1;
                const bx = wide * ((k * 0.381 + 0.09) % 1) + 0.03 * sin(t * 2 + k * 2);
                const by = 1.08 - life * 1.05;
                const r = 0.03 + 0.045 * ((k * 0.62) % 1);
                const d = hypot(x - bx, y - by);
                if (d < r) v = d > r - 0.022 ? 1 : v * 0.25;
            }
            return v;
        },
        // A cell dividing: chromosomes line up, are pulled apart, and the cell follows.
        biology: (x, y, t, wide) => {
            const p = 0.5 - 0.5 * cos(t * 0.6);
            const ease = (a: number, b: number) => {
                const u = min(1, max(0, (p - a) / (b - a)));
                return u * u * (3 - 2 * u);
            };
            const pulled = 0.25 * ease(0.12, 0.7);
            const apart = 0.225 * ease(0.35, 1);
            const dx = x - wide / 2;
            const dy = y - 0.5;
            // Each side's set trails behind the point it is pulled by, like a row of Vs.
            for (let k = 0; k < 4; k++) {
                const row = (k - 1.5) * 0.085 * (1 - 0.35 * ease(0.5, 1));
                const u = abs(dx) - pulled - 0.012;
                const w = dy - row - 0.006 * sin(t * 3 + k * 2);
                if (u < 0.022 && u > -0.05 && abs(abs(w) - max(0, -u) * 0.42) < 0.015) return 1;
            }
            const body = ball(dx - apart, dy, 0.205) + ball(dx + apart, dy, 0.205);
            if (body > 1) {
                if (body < 1.3) return 0.9;
                // The spindle that does the pulling.
                const reach = 1 - abs(dx) / 0.33;
                const fibre = reach > 0 && abs(dx) < pulled + 0.12 && abs(sin((dy / (reach + 0.12)) * 24)) < 0.22;
                return fibre ? 0.5 : 0.24;
            }
            return 0;
        },
        // A price that never sits still.
        economics: (x, y, t, wide) => {
            const n = 9;
            const slot = (x / wide) * n;
            const k = slot | 0;
            const f = slot - k;
            const h = 0.2 + 0.052 * k + 0.13 * sin(t * 0.9 + k * 1.3) * sin(t * 0.37 + k * 2.2);
            const y0 = 1 - h;
            if (f < 0.14 || f > 0.86 || y < y0) return 0;
            return y < y0 + 0.05 ? 1 : 0.68 - 0.5 * (y - y0);
        },
        // Bits streaming past.
        "computer science": (x, y, t) => {
            const row = (y * 8) | 0;
            const f = y * 8 - row;
            const dir = row & 1 ? 1 : -1;
            const s = x * 9 + dir * t * (0.7 + ((row * 0.618) % 1) * 1.3) + row * 17 + 400;
            const cell = s | 0;
            const g = s - cell;
            const r = abs(sin(cell * 12.9898 + row * 78.233) * 43758.5453) % 1;
            if (f < 0.2 || f > 0.8 || g < 0.12 || g > 0.88 || r < 0.42) return 0;
            return r > 0.86 ? 1 : 0.2 + r * 0.5;
        },
    };
    // A gentle ripple for any subject added later.
    const plain: Field = (x, y, t, wide) => 0.45 + 0.4 * sin(hypot(x - wide / 2, y - 0.5) * 16 - t * 1.5) * exp(-1.5 * hypot(x - wide / 2, y - 0.5));

    // The 8x8 Bayer matrix, as thresholds between 0 and 1.
    const bayer = Float32Array.from({ length: 64 }, (_, i) => {
        const x = i & 7;
        const y = i >> 3;
        let v = 0;
        for (let b = 0; b < 3; b++) v = (v << 2) | (((((x ^ y) >> b) & 1) << 1) | ((y >> b) & 1));
        return (v + 0.5) / 64;
    });
</script>

<script lang="ts">
    /**
     * A small moving picture of a school subject, drawn as an ordered dither in
     * one flat colour. Fills its parent, which must be positioned. It moves
     * slowly, and at full speed while `lively`. It draws only while on screen,
     * and is a still picture when animations are turned off.
     */
    import { onMount } from "svelte";

    export let subject: string;
    export let color: string;
    export let lively = false;

    const DOT = 3; // CSS pixels
    const FRAME = 1000 / 30;
    let canvas: HTMLCanvasElement;

    onMount(() => {
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const field = fields[subject.toLowerCase()] ?? plain;
        const n = parseInt(color.slice(1), 16);
        const ink = ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; // little-endian RGBA
        const still = window.matchMedia("(prefers-reduced-motion: reduce)");
        let cols = 0;
        let rows = 0;
        let image: ImageData;
        let px: Uint32Array;
        let raf = 0;
        let last = 0;
        let seen = false;
        let speed = 0.45;
        let t = 2.6; // a good still picture for every subject

        function draw() {
            if (!cols) return;
            const wide = cols / rows;
            for (let y = 0, i = 0; y < rows; y++)
                for (let x = 0; x < cols; x++, i++)
                    px[i] = field((x + 0.5) / rows, (y + 0.5) / rows, t, wide) > bayer[((y & 7) << 3) | (x & 7)] ? ink : 0;
            ctx!.putImageData(image, 0, 0);
        }
        function loop(now: number) {
            raf = requestAnimationFrame(loop);
            const dt = now - last;
            if (dt < FRAME - 2) return;
            last = now;
            speed += ((lively ? 1.7 : 0.45) - speed) * 0.12;
            t += (min(dt, 100) / 1000) * speed;
            draw();
        }
        function run() {
            cancelAnimationFrame(raf);
            if (seen && !still.matches) raf = requestAnimationFrame(loop);
            else draw();
        }

        const size = new ResizeObserver(() => {
            const w = canvas.parentElement!.clientWidth;
            const h = canvas.parentElement!.clientHeight;
            if (!w || !h) return;
            cols = Math.ceil(w / DOT);
            rows = Math.ceil(h / DOT);
            canvas.width = cols;
            canvas.height = rows;
            canvas.style.width = `${cols * DOT}px`;
            canvas.style.height = `${rows * DOT}px`;
            image = ctx.createImageData(cols, rows);
            px = new Uint32Array(image.data.buffer);
            draw();
        });
        size.observe(canvas.parentElement!);
        const view = new IntersectionObserver(([e]) => {
            seen = e.isIntersecting;
            run();
        });
        view.observe(canvas);
        still.addEventListener("change", run);
        return () => {
            cancelAnimationFrame(raf);
            size.disconnect();
            view.disconnect();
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
        image-rendering: pixelated;
    }
</style>
