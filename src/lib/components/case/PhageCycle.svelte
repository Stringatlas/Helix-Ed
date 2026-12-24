<script lang="ts">
    /** Four steps of a phage killing a bacterium. The reader picks the step. */
    const steps = [
        { name: "Land", text: "The phage locks onto a bacterium it recognizes. It ignores human cells and most other bacteria." },
        { name: "Inject", text: "It pushes its DNA through the bacterium’s wall." },
        { name: "Copy", text: "The bacterium is forced to build new phages." },
        { name: "Burst", text: "The bacterium breaks open. The new phages go looking for more." },
    ];
    let step = 0;

    // Where the new phages sit inside the cell, and where the burst throws them.
    const young = [
        { x: 190, y: 128, bx: 92, by: 74, r: -40 },
        { x: 235, y: 152, bx: 128, by: 196, r: -110 },
        { x: 280, y: 126, bx: 280, by: 44, r: 10 },
        { x: 325, y: 152, bx: 424, by: 194, r: 115 },
        { x: 368, y: 130, bx: 462, by: 78, r: 50 },
    ];
</script>

<svg viewBox="0 0 560 230" role="img" aria-label="Step {step + 1}, {steps[step].name}. {steps[step].text}">
    <defs>
        <g id="phage">
            <polygon points="0,-24 11,-18 11,-6 0,0 -11,-6 -11,-18" />
            <path d="M0 0V15M0 15L-10 11L-14 22M0 15L10 11L14 22" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
        </g>
    </defs>
    <g class="cell" class:burst={step === 3}>
        <rect x="140" y="88" width="280" height="104" rx="52" />
        <path class="dna" d="M196 168c16-14 28 12 44-2s28 12 44-2 28 12 44-2 24 8 34 0" />
    </g>
    <path class="viral" class:in={step === 1} d="M280 84v22c0 12 14 8 14 18s-20 6-20 16" />
    {#each young as p, i}
        <g class="p new" class:show={step >= 2} style="transform: translate({step === 3 ? p.bx : p.x}px, {step === 3 ? p.by : p.y}px) rotate({step === 3 ? p.r : 0}deg) scale({step === 3 ? 1 : 0.7}); transition-delay: {i * 60}ms"><use href="#phage" /></g>
    {/each}
    <g class="p" class:gone={step === 3} style="transform: translate(280px, {step === 0 ? 62 : 66}px)"><use href="#phage" /></g>
</svg>

<div class="steps" role="group" aria-label="Steps">
    {#each steps as s, i}
        <button type="button" class:on={step === i} aria-pressed={step === i} on:click={() => (step = i)}>{i + 1}. {s.name}</button>
    {/each}
</div>
<p class="text" aria-live="polite">{steps[step].text}</p>

<style lang="scss">
    svg {
        display: block;
        width: 100%;
        max-height: 260px;
    }

    .cell rect {
        fill: rgba(138, 143, 232, 0.2);
        stroke: #8a8fe8;
        stroke-width: 3;
        transition: stroke-dasharray 0.4s ease, opacity 0.4s ease;
    }

    .dna {
        fill: none;
        stroke: #8a8fe8;
        stroke-width: 3;
        stroke-linecap: round;
        opacity: 0.7;
    }

    .burst {
        rect {
            stroke-dasharray: 34 26;
            opacity: 0.55;
        }

        .dna {
            opacity: 0;
        }
    }

    .viral {
        fill: none;
        stroke: $dk-accent;
        stroke-width: 3;
        stroke-linecap: round;
        stroke-dasharray: 80;
        stroke-dashoffset: 80;
        transition: stroke-dashoffset 0.6s ease;

        &.in {
            stroke-dashoffset: 0;
        }
    }

    .p {
        fill: #2fb84f;
        stroke: #2fb84f;
        transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease;

        &.gone,
        &.new {
            opacity: 0;
        }

        &.show {
            opacity: 1;
        }
    }

    .steps {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 8px;
        margin-top: 12px;

        @media (max-width: 480px) {
            grid-template-columns: repeat(2, 1fr);
        }
    }

    button {
        @include case-choice;
    }

    .text {
        min-height: 52px;
        margin: 14px 0 0;
        font-size: 16px;
        line-height: 1.6;
    }
</style>
