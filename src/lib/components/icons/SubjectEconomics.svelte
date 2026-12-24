<!--
    Reference icon component (UI-REDESIGN-PLAN.md §1.3). Every icon in this
    folder follows this exact shape: only the <path>s, the motion class and
    its keyframes differ.

    Glyph: Custom / Phosphor-derived, from the HelixEd design
    Motion: trend line draws and fades.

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
        <svg width={size} height={size} viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <path d="M224,64V208H32V48H208A16,16,0,0,1,224,64Z" fill="currentColor" stroke="none" opacity="0.2" />
            <path d="M32,48V208H224" />
            <polyline class="trendLine" pathLength="100" points="40,176 96,120 128,152 194,86" />
            <polyline class="trendHead" points="160,72 200,72 200,112" />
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
        .animated .trendLine {
            stroke-dasharray: 100;
            animation: trendLine 3s ease-in-out infinite;
            animation-delay: var(--icon-delay);
        }

        .animated .trendHead {
            animation: trendHead 3s ease-in-out infinite;
            animation-delay: var(--icon-delay);
        }
    }

    @keyframes trendLine {
        0% { stroke-dashoffset: 100; opacity: 1; }
        50% { stroke-dashoffset: 0; opacity: 1; }
        85% { stroke-dashoffset: 0; opacity: 1; }
        100% { stroke-dashoffset: 0; opacity: 0; }
    }

    @keyframes trendHead {
        0%, 42% { opacity: 0; }
        52%, 85% { opacity: 1; }
        100% { opacity: 0; }
    }
</style>
