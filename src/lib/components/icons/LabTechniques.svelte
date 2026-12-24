<!--
    Reference icon component (UI-REDESIGN-PLAN.md §1.3). Every icon in this
    folder follows this exact shape: only the <path>s, the motion class and
    its keyframes differ.

    Glyph: Phosphor duotone (MIT), https://phosphoricons.com
    Motion: pendulum wobble from the base.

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
        <svg width={size} height={size} viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" focusable="false">
            <path d="M208,216H48a8,8,0,0,1-6.86-12.12l30.48-50.8h0c13.23-2.48,32-1.41,56.37,10.92,32.25,16.33,54.75,12.91,67.5,7.65h0l19.34,32.23A8,8,0,0,1,208,216Z" opacity="0.2" />
            <path d="M221.69,199.77,160,96.92V40h8a8,8,0,0,0,0-16H88a8,8,0,0,0,0,16h8V96.92L34.31,199.77A16,16,0,0,0,48,224H208a16,16,0,0,0,13.72-24.23ZM110.86,103.25A7.93,7.93,0,0,0,112,99.14V40h32V99.14a7.93,7.93,0,0,0,1.14,4.11L183.36,167c-12,2.37-29.07,1.37-51.75-10.11-15.91-8.05-31.05-12.32-45.22-12.81ZM48,208l28.54-47.58c14.25-1.73,30.31,1.85,47.82,10.72,19,9.61,35,12.88,48,12.88a69.89,69.89,0,0,0,19.55-2.7L208,208Z" />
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
        .animated .g {
            transform-origin: 50% 90%;
            animation: wob 2.6s ease-in-out infinite;
            animation-delay: var(--icon-delay);
        }
    }

    @keyframes wob {
        0%, 100% { transform: rotate(0); }
        25% { transform: rotate(-7deg); }
        75% { transform: rotate(7deg); }
    }
</style>
