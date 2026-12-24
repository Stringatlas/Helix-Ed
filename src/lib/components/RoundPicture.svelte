<script lang="ts">
    /**
     * A moving picture of one round: "buzzer" is a row of players where one
     * buzzes in first, "price" is a share price on the move. Fills its parent,
     * which must be positioned. It draws only while on screen, goes faster
     * while `lively`, and is a still picture when animations are turned off.
     */
    import { onMount } from "svelte";

    export let picture: "buzzer" | "price";
    export let lively = false;

    const BRIGHT = "#3cff5a";
    const line = (alpha: number) => `rgba(60, 255, 90, ${alpha})`;
    let canvas: HTMLCanvasElement;

    /** One buzzer seen from the side: a button on a box. `down` is how far it is pressed. */
    function drawBuzzer(c: CanvasRenderingContext2D, x: number, floor: number, u: number, down: number, lit: boolean) {
        const top = floor - 0.2 * u;
        const cap = (0.15 - 0.08 * down) * u;
        c.strokeStyle = line(lit ? 1 : 0.55);
        c.beginPath();
        c.roundRect(x - 0.13 * u, top - cap, 0.26 * u, cap + 0.04 * u, [0.09 * u, 0.09 * u, 0, 0].map((r) => Math.min(r, cap)));
        c.fillStyle = lit ? BRIGHT : "#0f5a23";
        c.fill();
        c.stroke();
        c.beginPath();
        c.moveTo(x - 0.17 * u, top);
        c.lineTo(x + 0.17 * u, top);
        c.lineTo(x + 0.22 * u, floor);
        c.lineTo(x - 0.22 * u, floor);
        c.closePath();
        c.fillStyle = "#07300f";
        c.fill();
        c.stroke();
        c.beginPath();
        c.arc(x, floor - 0.1 * u, 0.025 * u, 0, Math.PI * 2);
        c.fillStyle = lit ? BRIGHT : line(0.3);
        c.fill();
    }

    const TURN = 2.4; // seconds between buzzes
    function buzzer(c: CanvasRenderingContext2D, w: number, h: number, t: number) {
        const n = Math.max(3, Math.round(w / (h * 0.68)));
        const turn = Math.floor(t / TURN);
        const age = t / TURN - turn;
        // Any order will do, as long as nobody buzzes twice in a row.
        const first = (turn * 2 + Math.floor(turn / n)) % n;
        const floor = h * 0.72;
        const at = (k: number) => ((k + 0.5) * w) / n;
        for (const late of [0, 0.09, 0.18]) {
            const a = (age - late) / 0.75;
            if (a <= 0 || a >= 1) continue;
            c.beginPath();
            c.arc(at(first), floor - 0.2 * h, h * (0.2 + 1.5 * (1 - (1 - a) ** 2)), 0, Math.PI * 2);
            c.strokeStyle = line((1 - a) * 0.6);
            c.stroke();
        }
        for (let k = 0; k < n; k++) {
            const down = k === first ? Math.max(0, 1 - Math.abs(age - 0.05) / 0.12) : 0;
            drawBuzzer(c, at(k), floor, h, down, k === first && age < 0.7);
        }
    }

    function price(c: CanvasRenderingContext2D, w: number, h: number, t: number) {
        c.lineWidth = 1;
        c.strokeStyle = line(0.12);
        for (const y of [0.25, 0.5, 0.75]) {
            c.beginPath();
            c.moveTo(0, Math.round(h * y) + 0.5);
            c.lineTo(w, Math.round(h * y) + 0.5);
            c.stroke();
        }
        const now = w - h * 0.3;
        const value = (x: number) => {
            const s = (x / h) * 1.05 + t * 0.32;
            return h * (0.52 - (x / w - 0.5) * 0.36 + 0.12 * Math.sin(s * 2.1) + 0.07 * Math.sin(s * 4.7 + 1) + 0.022 * Math.sin(s * 11.3));
        };
        c.beginPath();
        c.moveTo(0, value(0));
        for (let x = 2; x < now; x += 2) c.lineTo(x, value(x));
        c.lineTo(now, value(now));
        c.lineWidth = 3;
        c.strokeStyle = BRIGHT;
        c.stroke();
        c.lineTo(now, h);
        c.lineTo(0, h);
        c.closePath();
        c.fillStyle = line(0.1);
        c.fill();
        const beat = (t * 0.7) % 1;
        c.beginPath();
        c.arc(now, value(now), 7 + 16 * beat, 0, Math.PI * 2);
        c.lineWidth = 2;
        c.strokeStyle = line((1 - beat) * 0.7);
        c.stroke();
        c.beginPath();
        c.arc(now, value(now), 7, 0, Math.PI * 2);
        c.fillStyle = BRIGHT;
        c.fill();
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
        let t = TURN * 1.2; // a good still picture of both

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
            c!.lineWidth = 2;
            c!.lineJoin = "round";
            (picture === "buzzer" ? buzzer : price)(c!, w, h, t);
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
