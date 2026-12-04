<!--
    Small stroke glyphs (Phosphor-derived, from the HelixEd course page design).
    Props: name, size (px, default 20).
-->
<script lang="ts">
    export let name: "calendar" | "clock" | "video" | "cap" | "file" | "back" | "help" | "book" | "repeat" = "calendar";
    export let size = 20;
</script>

<svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">
    {#if name === "calendar"}
        <rect x="40" y="40" width="176" height="176" rx="8" /><line x1="176" y1="24" x2="176" y2="56" /><line x1="80" y1="24" x2="80" y2="56" /><line x1="40" y1="88" x2="216" y2="88" />
    {:else if name === "clock"}
        <circle cx="128" cy="128" r="96" /><polyline points="128 72 128 128 184 128" />
    {:else if name === "video"}
        <rect x="24" y="64" width="160" height="128" rx="8" /><polyline points="184 112 232 80 232 176 184 144" />
    {:else if name === "cap"}
        <polygon points="8 96 128 32 248 96 128 160 8 96" /><polyline points="192 240 192 128 128 96" /><path d="M224,113.1v54.6a8,8,0,0,1-2,5.4C210.8,185.7,178.9,216,128,216s-82.8-30.3-94-42.9a8,8,0,0,1-2-5.4V113.1" />
    {:else if name === "file"}
        <path d="M200,224H56a8,8,0,0,1-8-8V40a8,8,0,0,1,8-8h96l56,56V216A8,8,0,0,1,200,224Z" /><polyline points="152 32 152 88 208 88" /><line x1="96" y1="136" x2="160" y2="136" /><line x1="96" y1="168" x2="160" y2="168" />
    {:else if name === "back"}
        <line x1="216" y1="128" x2="40" y2="128" /><polyline points="112 56 40 128 112 200" />
    {:else if name === "book"}
        <path d="M128 88a32 32 0 0 1 32-32h72v144h-72a32 32 0 0 0-32 32" /><path d="M24 200h72a32 32 0 0 1 32 32V88a32 32 0 0 0-32-32H24Z" />
    {:else if name === "repeat"}
        <polyline points="200 32 232 64 200 96" /><path d="M24,128V112a48,48,0,0,1,48-48H232" /><polyline points="56 224 24 192 56 160" /><path d="M232,128v16a48,48,0,0,1-48,48H24" />
    {:else if name === "help"}
        <circle cx="128" cy="128" r="96" /><path d="M128,144v-8c17.7,0,32-12.5,32-28s-14.3-28-32-28-32,12.5-32,28" /><circle cx="128" cy="180" r="4" fill="currentColor" />
    {/if}
</svg>
