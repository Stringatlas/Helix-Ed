<script lang="ts">
    export let name:
        | "trophy" | "team" | "help" | "doc" | "adduser" | "calendar" | "receipt"
        | "grad" | "video" | "mail" | "check" | "chevron"
        | "medal" | "mic" | "flask" | "college" | "briefcase" | "book";
    export let size = 24;
    export let stroke = 16;
</script>

<svg aria-hidden="true" width={size} height={size} viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width={stroke} stroke-linecap="round" stroke-linejoin="round">
    {#if name === "trophy"}
        <path d="M56,56V112a72,72,0,0,0,144,0V56Z" /><line x1="96" y1="224" x2="160" y2="224" /><line x1="128" y1="184" x2="128" y2="224" /><path d="M200,128h8a32,32,0,0,0,32-32V80a8,8,0,0,0-8-8H200" /><path d="M56,128H48A32,32,0,0,1,16,96V80a8,8,0,0,1,8-8H56" />
    {:else if name === "team"}
        <circle cx="88" cy="108" r="52" /><path d="M155.4,57.9A52,52,0,1,1,169.5,160" /><path d="M16,197.4a88,88,0,0,1,144,0" /><path d="M169.5,160a87.9,87.9,0,0,1,72,37.4" />
    {:else if name === "help"}
        <circle cx="128" cy="128" r="96" /><path d="M128,144v-8c17.7,0,32-12.5,32-28s-14.3-28-32-28-32,12.5-32,28" /><circle cx="128" cy="180" r="4" fill="currentColor" />
    {:else if name === "doc"}
        <path d="M200,224H56a8,8,0,0,1-8-8V40a8,8,0,0,1,8-8h96l56,56V216A8,8,0,0,1,200,224Z" /><polyline points="152 32 152 88 208 88" /><line x1="96" y1="136" x2="160" y2="136" /><line x1="96" y1="168" x2="160" y2="168" />
    {:else if name === "adduser"}
        <circle cx="108" cy="100" r="60" /><path d="M24,200c20.7-24.5,49.6-40,84-40s63.3,15.5,84,40" /><line x1="200" y1="112" x2="248" y2="112" /><line x1="224" y1="88" x2="224" y2="136" />
    {:else if name === "calendar"}
        <rect x="40" y="40" width="176" height="176" rx="8" /><line x1="176" y1="24" x2="176" y2="56" /><line x1="80" y1="24" x2="80" y2="56" /><line x1="40" y1="88" x2="216" y2="88" />
    {:else if name === "receipt"}
        <line x1="80" y1="104" x2="176" y2="104" /><line x1="80" y1="136" x2="176" y2="136" /><path d="M32,208V56a8,8,0,0,1,8-8H216a8,8,0,0,1,8,8V208l-32-16-32,16-32-16L96,208,64,192Z" />
    {:else if name === "grad"}
        <polygon points="16 104 128 48 240 104 128 160 16 104" /><polyline points="64 128 64 192 128 224 192 192 192 128" />
    {:else if name === "video"}
        <rect x="24" y="64" width="160" height="128" rx="8" /><polyline points="184 112 232 80 232 176 184 144" />
    {:else if name === "mail"}
        <rect x="32" y="48" width="192" height="160" rx="8" /><polyline points="32 56 128 136 224 56" />
    {:else if name === "check"}
        <polyline points="40 144 96 200 224 72" />
    {:else if name === "chevron"}
        <polyline points="64 96 128 160 192 96" />
    {:else if name === "medal"}
        <circle cx="128" cy="160" r="64" /><polyline points="96 32 128 96 160 32" /><polyline points="40 32 96 104" /><polyline points="216 32 160 104" />
    {:else if name === "mic"}
        <rect x="88" y="24" width="80" height="144" rx="40" /><line x1="128" y1="200" x2="128" y2="232" /><path d="M200,128a72,72,0,0,1-144,0" />
    {:else if name === "flask"}
        <path d="M104,32V93.8a8,8,0,0,1-1.1,4.1L41.4,200a16,16,0,0,0,13.7,24H200.9a16,16,0,0,0,13.7-24L153.1,97.9a8,8,0,0,1-1.1-4.1V32" /><line x1="88" y1="32" x2="168" y2="32" />
    {:else if name === "college"}
        <polygon points="8 96 128 32 248 96 128 160 8 96" /><path d="M56,121.6V184c0,8,32,32,72,32s72-24,72-32V121.6" />
    {:else if name === "briefcase"}
        <rect x="32" y="72" width="192" height="144" rx="8" /><path d="M168,72V56a16,16,0,0,0-16-16H104A16,16,0,0,0,88,56V72" />
    {:else if name === "book"}
        <path d="M48,32H160a40,40,0,0,1,40,40V224a32,32,0,0,0-32-32H48Z" /><path d="M208,32H96" /><line x1="80" y1="80" x2="160" y2="80" /><line x1="80" y1="112" x2="160" y2="112" />
    {/if}
</svg>
