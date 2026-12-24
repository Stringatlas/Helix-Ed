<!--
    Reference icon component (UI-REDESIGN-PLAN.md §1.3). Every icon in this
    folder follows this exact shape: only the <path>s, the motion class and
    its keyframes differ.

    Glyph: Phosphor duotone (MIT), https://phosphoricons.com
    Motion: gentle rise and settle.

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
            <path d="M224,56V176a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8H216A8,8,0,0,1,224,56Z" opacity="0.2" />
            <path d="M216,40H136V24a8,8,0,0,0-16,0V40H40A16,16,0,0,0,24,56V176a16,16,0,0,0,16,16H79.36L57.75,219a8,8,0,0,0,12.5,10l29.59-37h56.32l29.59,37a8,8,0,1,0,12.5-10l-21.61-27H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,136H40V56H216V176ZM104,120v24a8,8,0,0,1-16,0V120a8,8,0,0,1,16,0Zm32-16v40a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm32-16v56a8,8,0,0,1-16,0V88a8,8,0,0,1,16,0Z" />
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
            animation: rise 2.4s ease-in-out infinite;
            animation-delay: var(--icon-delay);
        }
    }

    @keyframes rise {
        0%, 100% { transform: translate(0,0); }
        50% { transform: translate(2px,-4px); }
    }
</style>
