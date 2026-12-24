<script lang="ts">
    /**
     * A candlestick chart on the move: green bars closed higher than they
     * opened, red bars lower, and the newest one is still changing. The prices
     * are made up. Fills its parent, which must be positioned. It draws only
     * while on screen, goes faster while `lively`, and is a still picture when
     * animations are turned off.
     */
    import { onMount } from "svelte";

    export let lively = false;

    const UP = "#2fdc50";
    const DOWN = "#ff4b4b";
    let canvas: HTMLCanvasElement;

    /** The same "random" number from 0 to 1 every time for a given bar. */
    const chance = (n: number) => {
        const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
        return v - Math.floor(v);
    };
    /** Closing price of bar `i`, from about 0 to 1. */
    const close = (i: number) => 0.5 + 0.2 * Math.sin(i * 0.23) + 0.1 * Math.sin(i * 0.61 + 1) + 0.24 * (chance(i) - 0.5);

    function chart(c: CanvasRenderingContext2D, w: number, h: number, t: number) {
        const gap = 20;
        const wide = 12;
        const now = w - 56; // where the newest bar starts
        const y = (price: number) => h * (0.9 - 0.8 * price);

        c.lineWidth = 1;
        c.strokeStyle = "rgba(60, 255, 90, 0.1)";
        for (const at of [0.25, 0.5, 0.75]) {
            c.beginPath();
            c.moveTo(0, Math.round(h * at) + 0.5);
            c.lineTo(w, Math.round(h * at) + 0.5);
            c.stroke();
        }

        const bars = t * 0.75 + 100;
        const newest = Math.floor(bars);
        const age = bars - newest;
        let price = 0;
        let color = UP;
        for (let i = newest - Math.ceil(now / gap) - 1; i <= newest; i++) {
            const open = close(i - 1);
            let last = close(i);
            let reach = 1;
            if (i === newest) {
                // Still trading: it wanders, then settles on its closing price.
                last = open + (last - open) * age + 0.09 * Math.sin(age * 14) * (1 - age);
                reach = age;
                price = last;
            }
            const high = Math.max(open, last) + 0.09 * chance(i + 0.3) * reach;
            const low = Math.min(open, last) - 0.09 * chance(i + 0.6) * reach;
            const x = now - (bars - i) * gap + gap / 2;
            color = last >= open ? UP : DOWN;
            c.fillStyle = color;
            c.fillRect(x - 0.75, y(high), 1.5, y(low) - y(high));
            const top = y(Math.max(open, last));
            c.beginPath();
            c.roundRect(x - wide / 2, top, wide, Math.max(2, y(Math.min(open, last)) - top), 1.5);
            c.fill();
        }

        // The current price, as a dashed line with a tag at the edge.
        c.strokeStyle = color;
        c.globalAlpha = 0.6;
        c.setLineDash([4, 4]);
        c.beginPath();
        c.moveTo(0, y(price));
        c.lineTo(w - 44, y(price));
        c.stroke();
        c.setLineDash([]);
        c.globalAlpha = 1;
        c.fillStyle = color;
        c.beginPath();
        c.roundRect(w - 44, y(price) - 10, 38, 20, 4);
        c.fill();
        c.fillStyle = "#04210c";
        c.font = "700 12px Montserrat, sans-serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText((20 + price * 20).toFixed(1), w - 25, y(price) + 0.5);
    }

    onMount(() => {
        const c = canvas.getContext("2d");
        if (!c) return;
        const box = canvas.parentElement!;
        const still = window.matchMedia("(prefers-reduced-motion: reduce)");
        let raf = 0;
        let last = 0;
        let seen = false;
        let speed = 1;
        let t = 0.6;

        function draw() {
            const w = box.clientWidth;
            const h = box.clientHeight;
            const scale = Math.min(window.devicePixelRatio || 1, 2);
            if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
                canvas.width = Math.round(w * scale);
                canvas.height = Math.round(h * scale);
            }
            c!.setTransform(scale, 0, 0, scale, 0, 0);
            c!.clearRect(0, 0, w, h);
            chart(c!, w, h, t);
        }
        function loop(now: number) {
            raf = requestAnimationFrame(loop);
            const dt = now - last;
            if (dt < 14) return; // 60 a second is plenty on faster screens
            last = now;
            speed += ((lively ? 1.8 : 1) - speed) * 0.08;
            t += (Math.min(dt, 100) / 1000) * speed;
            draw();
        }
        function run() {
            cancelAnimationFrame(raf);
            if (seen && !still.matches) raf = requestAnimationFrame(loop);
            else draw();
        }
        const size = new ResizeObserver(draw);
        size.observe(box);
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
        inset: 0;
        width: 100%;
        height: 100%;
    }
</style>
