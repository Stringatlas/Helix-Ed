<!--
    Reference icon component (UI-REDESIGN-PLAN.md §1.3). Every icon in this
    folder follows this exact shape: only the <path>s, the motion class and
    its keyframes differ.

    Glyph: Custom / Phosphor-derived, from the HelixEd design
    Motion: pointer wave and chalk drawing.

    Props
      size      px, default 24
      animated  idle motion on/off, default false (the global reduced-motion
                guard also stops it)
      delay     seconds; negative values start mid-cycle so a row of icons
                doesn't move in lockstep
      label     when set, the icon is announced as an image with this label;
                otherwise it is decorative (aria-hidden)
-->
<script lang="ts">
    export let size = 24;
    export let animated = false;
    export let delay = 0;
    export let label: string | undefined = undefined;
</script>

<span
    class="icon"
    class:animated
    style="--icon-delay: {delay}s"
    role={label ? "img" : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : "true"}
>
    <span class="g">
        <svg width={size} height={size} viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" style="overflow: visible" aria-hidden="true" focusable="false">
            <rect x="40" y="48" width="176" height="152" rx="8" fill="currentColor" stroke="none" opacity="0.2" />
            <path d="M152,216H208a16,16,0,0,0,16-16V56a16,16,0,0,0-16-16H48A16,16,0,0,0,32,56V108" />
            <path class="chalk1" pathLength="100" d="M76,96H192" />
            <path class="chalk2" pathLength="100" d="M168,128H192" />
            <circle cx="76" cy="160" r="29" />
            <path d="M20,236A56,50,0,0,1,132,236" />
            <line class="pointerStick" x1="118" y1="194" x2="180" y2="104" />
        </svg>
    </span>
</span>

<style>
    .icon {
        display: inline-flex;
        line-height: 0;
    }

    .g {
        display: flex;
    }

    @media (prefers-reduced-motion: no-preference) {
        .animated .pointerStick {
            transform-box: view-box;
            transform-origin: 118px 194px;
            animation: pointerWave 8s ease-in-out infinite;
            animation-delay: var(--icon-delay);
        }

        .animated .chalk1, .animated .chalk2 {
            stroke-dasharray: 100;
            stroke-dashoffset: 100;
        }

        .animated .chalk1 {
            animation: chalk1 8s linear infinite;
            animation-delay: var(--icon-delay);
        }

        .animated .chalk2 {
            animation: chalk2 8s linear infinite;
            animation-delay: var(--icon-delay);
        }
    }

    @keyframes pointerWave {
        0%, 6% { transform: rotate(0); }
        9% { transform: rotate(-26deg); }
        12% { transform: rotate(14deg); }
        15% { transform: rotate(-26deg); }
        18% { transform: rotate(14deg); }
        21% { transform: rotate(-26deg); }
        24% { transform: rotate(14deg); }
        27% { transform: rotate(-18deg); }
        30%, 55% { transform: rotate(0); }
        58% { transform: rotate(-26deg); }
        61% { transform: rotate(14deg); }
        64% { transform: rotate(-26deg); }
        67% { transform: rotate(14deg); }
        70% { transform: rotate(-26deg); }
        73% { transform: rotate(14deg); }
        76% { transform: rotate(-18deg); }
        79%, 100% { transform: rotate(0); }
    }

    @keyframes chalk1 {
        0%, 12% { stroke-dashoffset: 100; }
        21%, 61% { stroke-dashoffset: 0; }
        70%, 100% { stroke-dashoffset: -100; }
    }

    @keyframes chalk2 {
        0%, 18% { stroke-dashoffset: 100; }
        27%, 64% { stroke-dashoffset: 0; }
        76%, 100% { stroke-dashoffset: -100; }
    }
</style>
