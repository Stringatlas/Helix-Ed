<script lang="ts" context="module">
    /** Light at a point: 0 is empty, 1 is solid. x runs 0 to `wide`, y runs 0 (top) to 1. */
    type Field = (x: number, y: number, t: number, wide: number) => number;

    const { sin, abs, hypot, max, min, exp } = Math;
    const fields: Record<string, Field> = {
        // A row of players. One buzzes in first, and the ring goes out over the rest.
        buzzer: (x, y, t, wide) => {
            const n = max(3, Math.round(wide / 0.62));
            const turn = Math.floor(t / 1.15);
            const age = t / 1.15 - turn;
            const first = Math.floor((abs(sin(turn * 12.9898 + 4)) * 43758.5453) % n);
            const at = (k: number) => ((k + 0.5) * wide) / n;
            const k = min(n - 1, Math.floor((x / wide) * n));
            const press = k === first ? max(0, 1 - age * 2.2) : 0;
            const d = hypot(x - at(k), y - 0.5);
            const r = 0.15 - 0.025 * press;
            if (d < r) return k === first && age < 0.8 ? 1 : d > r - 0.03 ? 0.8 : 0.2;
            const ring = abs(hypot(x - at(first), y - 0.5) - 0.16 - age * 1.5);
            return max(0, 1 - ring / (0.05 + 0.12 * age)) * (1 - age) * 0.95;
        },
        // A share price, always moving.
        price: (x, y, t, wide) => {
            const now = wide * 0.9;
            const line = (at: number) => {
                const s = at * 1.1 + t * 0.45;
                return 0.55 - (at / wide - 0.5) * 0.34 + 0.13 * sin(s * 2.1) + 0.08 * sin(s * 4.7 + 1) + 0.035 * sin(s * 12.3);
            };
            const end = hypot(x - now, y - line(now));
            if (end < 0.05) return 1;
            const halo = abs(end - 0.1 - 0.03 * sin(t * 5)) < 0.014 ? 1 : 0;
            if (x > now) return halo;
            const y0 = line(x);
            if (abs(y - y0) < 0.026) return 1;
            return max(halo, y > y0 ? 0.55 * (1 - (y - y0) / 0.62) : 0);
        },
    };
    // A gentle ripple for anything else.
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
     * A small moving picture of one round of the competition, drawn as an ordered dither in
     * one flat colour. Fills its parent, which must be positioned. It moves
     * slowly, and at full speed while `lively`. It draws only while on screen,
     * and is a still picture when animations are turned off.
     */
    import { onMount } from "svelte";

    export let picture: string;
    export let color: string;
    export let lively = false;

    const DOT = 3; // CSS pixels
    const FRAME = 1000 / 30;
    let canvas: HTMLCanvasElement;

    onMount(() => {
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const field = fields[picture] ?? plain;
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
        let t = 2.6; // a good still picture of both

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
