<!--
    Reference icon component (UI-REDESIGN-PLAN.md §1.3). Every icon in this
    folder follows this exact shape: only the <path>s, the motion class and
    its keyframes differ.

    Glyph: Phosphor duotone (MIT), https://phosphoricons.com
    Motion: lift with a green glow pulse.

    Props
      size      px, default 24
      animated  idle motion on/off, default true (the global reduced-motion
                guard also stops it)
      delay     seconds; negative values start mid-cycle so a row of icons
                doesn't move in lockstep
      label     when set, the icon is announced as an image with this label;
                otherwise it is decorative (aria-hidden)
-->
<script lang="ts">
    export let size = 24;
    export let animated = true;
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
            <path d="M200,48v63.1c0,39.7-31.75,72.6-71.45,72.9A72,72,0,0,1,56,112V48Z" opacity="0.2" />
            <path d="M232,64H208V48a8,8,0,0,0-8-8H56a8,8,0,0,0-8,8V64H24A16,16,0,0,0,8,80V96a40,40,0,0,0,40,40h3.65A80.13,80.13,0,0,0,120,191.61V216H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16H136V191.58c31.94-3.23,58.44-25.64,68.08-55.58H208a40,40,0,0,0,40-40V80A16,16,0,0,0,232,64ZM48,120A24,24,0,0,1,24,96V80H48v32q0,4,.39,8Zm144-8.9c0,35.52-29,64.64-64,64.9a64,64,0,0,1-64-64V56H192ZM232,96a24,24,0,0,1-24,24h-.5a81.81,81.81,0,0,0,.5-8.9V80h24Z" />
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
            animation: shine 2.6s ease-in-out infinite;
            animation-delay: var(--icon-delay);
        }
    }

    @keyframes shine {
        0%, 100% { transform: translateY(0); filter: drop-shadow(0 0 0 rgba(60,255,90,0)); }
        50% { transform: translateY(-4px); filter: drop-shadow(0 0 8px rgba(60,255,90,.7)); }
    }
</style>
