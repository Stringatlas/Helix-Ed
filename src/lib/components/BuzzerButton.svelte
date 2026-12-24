<script lang="ts">
    /**
     * A game-show buzzer to press: it goes down, lights up, shakes and plays a
     * joke sound, whose name shows below. Sounds are shuffled, so all of them
     * play before any repeats. It is silent until someone presses it. When
     * animations are turned off it still works, but doesn't shake.
     * Fills its parent, which must be positioned.
     */
    import { onDestroy } from "svelte";
    import { buzzerSounds, type BuzzerSound } from "$lib/buzzerSounds";

    const SHAKE = 550; // milliseconds
    let art: SVGSVGElement;
    let rings: HTMLElement;
    let held = false;
    let lit = false;
    let pressed = false;
    let name = "";
    let audio: AudioContext | undefined;
    let playing: GainNode | undefined;
    let timers: ReturnType<typeof setTimeout>[] = [];

    const loaded = new Map<BuzzerSound, AudioBuffer>();
    const version = (s: BuzzerSound) => (loaded.has(s) ? s.recording : s.made)!;

    let bag: BuzzerSound[] = [];
    function next(): BuzzerSound {
        if (!bag.length) {
            bag = buzzerSounds.filter((s) => s.made || loaded.has(s));
            for (let i = bag.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [bag[i], bag[j]] = [bag[j], bag[i]];
            }
            // The next one is taken from the end: don't repeat across shuffles.
            if (bag[bag.length - 1].name === name) bag.reverse();
        }
        return bag.pop()!;
    }

    /** Fetches the recordings, once someone has shown they want noise. */
    async function load(ctx: AudioContext) {
        for (const sound of buzzerSounds) {
            if (!sound.recording) continue;
            try {
                const file = await fetch(sound.recording.src);
                if (!file.ok) continue;
                loaded.set(sound, await ctx.decodeAudioData(await file.arrayBuffer()));
                // One that couldn't play until now joins the round under way.
                if (!sound.made) bag.splice(Math.floor(Math.random() * (bag.length + 1)), 0, sound);
            } catch {
                // Do without this one.
            }
        }
    }

    function play(sound: BuzzerSound) {
        try {
            if (!audio) {
                audio = new AudioContext();
                void load(audio);
            }
            void audio.resume();
            const now = audio.currentTime;
            // Pressing again cuts the last sound short, without a click.
            playing?.gain.setTargetAtTime(0, now, 0.01);
            playing = audio.createGain();
            playing.connect(audio.destination);
            playing.gain.value = version(sound).level;
            const recorded = loaded.get(sound);
            if (!recorded) return sound.made?.play(audio, playing, now + 0.005);
            const source = audio.createBufferSource();
            source.buffer = recorded;
            source.connect(playing);
            source.start(now + 0.005);
        } catch {
            // No sound here, but the button still works.
        }
    }

    function buzz() {
        const sound = next();
        name = sound.name;
        lit = pressed = true;
        timers.forEach(clearTimeout);
        timers = [setTimeout(() => (pressed = false), 180), setTimeout(() => (lit = false), version(sound).length * 1000)];
        play(sound);
        navigator.vibrate?.(120);
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const sides = [0, -4, 4, -4, 3, -3, 3, -2, 2, -1, 0];
        art.animate(
            sides.map((x) => ({ transform: `translateX(${x}px) rotate(${x * 0.25}deg)` })),
            { duration: SHAKE },
        );
        [...rings.children].forEach((ring, i) =>
            ring.animate(
                [
                    { transform: "scale(0.35)", opacity: 0.8 },
                    { transform: "scale(1.9)", opacity: 0 },
                ],
                { duration: 900, delay: i * 130, easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" },
            ),
        );
    }

    // A mouse buzzes on the way down, like the real thing. A finger buzzes on
    // the tap, so that scrolling past the button never sets it off.
    let byMouse = false;
    function down(e: PointerEvent) {
        if (e.button !== 0) return;
        held = true;
        byMouse = e.pointerType === "mouse";
        if (byMouse) buzz();
    }
    function click() {
        if (!byMouse) buzz();
        byMouse = false;
    }

    onDestroy(() => {
        timers.forEach(clearTimeout);
        void audio?.close();
    });
</script>

<svelte:window on:pointerup={() => (held = false)} on:pointercancel={() => (held = false)} />

<div class="stage" class:lit>
    <div class="rings" bind:this={rings} aria-hidden="true"><i></i><i></i><i></i></div>
    <button type="button" class:down={held || pressed} aria-label="Press the buzzer" on:pointerdown={down} on:click={click}>
        <svg bind:this={art} viewBox="0 0 240 160" aria-hidden="true">
            <defs>
                <radialGradient id="bz-floor"><stop offset="0.5" stop-color="#000" stop-opacity="0.6" /><stop offset="1" stop-color="#000" stop-opacity="0" /></radialGradient>
                <linearGradient id="bz-side">
                    <stop offset="0" stop-color="#070908" /><stop offset="0.2" stop-color="#4a514d" /><stop offset="0.36" stop-color="#1d211f" />
                    <stop offset="0.8" stop-color="#121514" /><stop offset="0.93" stop-color="#363c39" /><stop offset="1" stop-color="#0a0c0b" />
                </linearGradient>
                <linearGradient id="bz-top" x2="0.3" y2="1"><stop offset="0" stop-color="#4b524e" /><stop offset="1" stop-color="#1b1f1d" /></linearGradient>
                <linearGradient id="bz-ring">
                    <stop offset="0" stop-color="#6f7774" /><stop offset="0.22" stop-color="#f7faf8" /><stop offset="0.45" stop-color="#8d9592" />
                    <stop offset="0.72" stop-color="#d5dad8" /><stop offset="1" stop-color="#5b625f" />
                </linearGradient>
                <radialGradient id="bz-dome" cx="0.5" cy="0.5" r="0.72" fx="0.36" fy="0.2">
                    <stop offset="0" stop-color="#ff7a68" /><stop offset="0.35" stop-color="#e8211c" /><stop offset="0.72" stop-color="#a90c10" /><stop offset="1" stop-color="#5a0407" />
                </radialGradient>
                <radialGradient id="bz-lit" cx="0.5" cy="0.6" r="0.65">
                    <stop offset="0" stop-color="#fff0dc" /><stop offset="0.4" stop-color="#ff8a5c" /><stop offset="1" stop-color="#ff2a1c" />
                </radialGradient>
                <linearGradient id="bz-shine" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.85" /><stop offset="1" stop-color="#fff" stop-opacity="0.05" /></linearGradient>
                <!-- The dome sinks into the well, so it is hidden below the well's front edge. -->
                <clipPath id="bz-well"><path d="M0 -20H240V104H177A57 15.5 0 0 1 63 104H0Z" /></clipPath>
            </defs>
            <ellipse cx="120" cy="138" rx="112" ry="20" fill="url(#bz-floor)" />
            <path d="M36 110V130A84 23 0 0 0 204 130V110Z" fill="url(#bz-side)" />
            <ellipse cx="120" cy="110" rx="84" ry="23" fill="url(#bz-top)" stroke="#6a726e" stroke-width="0.8" />
            <path d="M54 103V109A66 18 0 0 0 186 109V103Z" fill="url(#bz-ring)" />
            <ellipse cx="120" cy="103" rx="66" ry="18" fill="url(#bz-ring)" stroke="#fff" stroke-opacity="0.5" stroke-width="0.6" />
            <ellipse cx="120" cy="104" rx="57" ry="15.5" fill="#160304" />
            <g clip-path="url(#bz-well)">
                <g class="dome">
                    <path d="M65 103C65 56 90 34 120 34S175 56 175 103A55 15 0 0 1 65 103Z" fill="url(#bz-dome)" />
                    <path class="glow" d="M65 103C65 56 90 34 120 34S175 56 175 103A55 15 0 0 1 65 103Z" fill="url(#bz-lit)" />
                    <path d="M80 74C84 53 100 42 118 41C128 41 130 46 121 49C106 53 96 62 91 76C88 84 78 84 80 74Z" fill="url(#bz-shine)" />
                    <path d="M165 82C167 90 167 97 166 103" fill="none" stroke="#ffb0a0" stroke-opacity="0.45" stroke-width="3" stroke-linecap="round" />
                </g>
            </g>
        </svg>
    </button>
    <p class="hint" aria-live="polite">{name || "Go on, buzz in"}</p>
</div>

<style lang="scss">
    .stage {
        position: absolute;
        inset: 0;
        display: grid;
        place-items: center;
    }

    // Red light on the wall behind, only while it buzzes.
    .stage::before {
        content: "";
        position: absolute;
        inset: 0;
        background: radial-gradient(ellipse 60% 90% at 50% 50%, rgba(255, 50, 30, 0.38), transparent);
        opacity: 0;
        transition: opacity 0.25s;
    }

    .stage.lit::before {
        opacity: 1;
        transition-duration: 0.04s;
    }

    .rings {
        position: absolute;
        inset: 0;
        display: grid;
        place-items: center;
        pointer-events: none;

        i {
            grid-area: 1 / 1;
            width: 220px;
            height: 220px;
            border: 2px solid #ff5a48;
            border-radius: 50%;
            opacity: 0;
        }
    }

    button {
        position: relative;
        width: 232px;
        margin-top: -22px;
        padding: 0;
        border: 0;
        border-radius: 24px;
        background: none;
        cursor: pointer;
        touch-action: manipulation;
        user-select: none;
        -webkit-user-select: none;
        -webkit-tap-highlight-color: transparent;

        &:focus-visible {
            outline: 2px solid $dk-accent;
            outline-offset: -4px;
        }
    }

    svg {
        display: block;
        width: 100%;
        height: auto;
    }

    .dome {
        transition: transform 0.16s cubic-bezier(0.3, 1.6, 0.6, 1);
    }

    button:hover .dome {
        transform: translateY(2px);
    }

    button.down .dome {
        transform: translateY(20px);
        transition: transform 0.05s ease-out;
    }

    .glow {
        opacity: 0;
        transition: opacity 0.25s;

        .lit & {
            opacity: 1;
            transition-duration: 0.04s;
        }
    }

    .hint {
        position: absolute;
        bottom: 12px;
        margin: 0;
        font-size: 14px;
        font-weight: 600;
        color: $dk-muted;
        pointer-events: none;
    }
</style>
