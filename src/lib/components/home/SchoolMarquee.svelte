<script lang="ts">
    import y2024 from "../../../../static/data/legacy-results/2024.json";
    import y2025 from "../../../../static/data/legacy-results/2025.json";
    import y2026 from "../../../../static/data/legacy-results/2026.json";

    type Archive = { divisions: { places: { team: string }[] }[] };

    // The archives only record placing TEAM names (e.g. "BISV 3", "Wayzata"),
    // not schools. Team names that start with a known school prefix are mapped
    // to the full school name; everything else (e.g. "Thiamine") is ignored.
    const PREFIX_TO_SCHOOL: [RegExp, string][] = [
        [/^BISV\b/i, "BASIS Independent Silicon Valley"],
        [/^Wayz/i, "Wayzata Central Middle School"],
    ];

    // Schools from 2027 registrations (not in the archives), from the design.
    const EXTRA_SCHOOLS = [
        "Mission San Jose HS",
        "Montgomery Blair HS",
        "Lynbrook HS",
        "Challenger School – Berryessa",
        "Tyee Middle School",
        "BASIS Independent Bellevue",
        "Harmony School of Innovation – Garland",
        "Fossil Ridge HS",
        "Palo Alto HS",
        "Evergreen Middle School",
    ];

    const fromArchives = ([y2024, y2025, y2026] as Archive[])
        .flatMap((a) => a.divisions.flatMap((d) => d.places.map((p) => p.team)))
        .map((team) => PREFIX_TO_SCHOOL.find(([re]) => re.test(team))?.[1])
        .filter((x): x is string => !!x);

    const schools = [...new Set([...fromArchives, ...EXTRA_SCHOOLS])];
</script>

<div class="wrap">
    <h2>Participating teams are from schools like</h2>
    <div class="viewport">
        <div class="track">
            {#each [0, 1] as copy}
                <ul class="list" aria-hidden={copy === 1 ? "true" : undefined}>
                    {#each schools as school}
                        <li><span class="name">{school}</span><span class="dot" aria-hidden="true">•</span></li>
                    {/each}
                </ul>
            {/each}
        </div>
    </div>
    <a href="#why" class="cue" aria-label="Scroll down to Why BioBrawl">
        Competition details
        <span class="chev">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6" /></svg>
        </span>
    </a>
</div>

<style lang="scss">
    .wrap {
        position: relative;
        z-index: 2;
        padding: 64px 0 8px;
        text-align: center;
        overflow: hidden;

        @media (max-width: $mobile-width) {
            padding-top: 48px;
        }
    }

    h2 {
        margin: 0 0 28px;
        padding: 0 24px;
        font-size: 26px;
        font-weight: 600;
        color: $dk-text;

        @media (max-width: $mobile-width) {
            font-size: 20px;
        }
    }

    .viewport {
        width: 100%;
        overflow: hidden;
        -webkit-mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent);
        mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent);
    }

    .track {
        display: flex;
        width: max-content;
    }

    .list {
        display: flex;
        margin: 0;
        padding: 0;
        list-style: none;
        flex-shrink: 0;
    }

    li {
        display: flex;
        align-items: center;
    }

    .name {
        padding-left: 43px;
        color: $dk-body;
        font-size: 21px;
        font-weight: 500;
        letter-spacing: 0.02em;
        white-space: nowrap;

        @media (max-width: $mobile-width) {
            font-size: 17px;
        }
    }

    .dot {
        padding-left: 43px;
        color: $dk-green;
        font-size: 13px;
    }

    .cue {
        position: relative;
        width: max-content;
        margin: 28px auto 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        padding: 8px 16px;
        color: $dk-body;
        font-size: 15px;
        font-weight: 600;
        text-decoration: none;

        &:hover {
            text-decoration: none;
            color: $dk-text;

            .chev {
                background: rgba(60, 255, 90, 0.12);
            }
        }

        &:focus-visible {
            outline: 2px solid $dk-accent;
            outline-offset: 2px;
            border-radius: 12px;
        }
    }

    .chev {
        display: flex;
        width: 44px;
        height: 44px;
        border-radius: 50%;
        border: 1.5px solid rgba(60, 255, 90, 0.6);
        align-items: center;
        justify-content: center;
        color: $dk-accent;
    }

    @media (prefers-reduced-motion: no-preference) {
        .track {
            animation: marquee 56s linear infinite;
        }
        .viewport:hover .track {
            animation-play-state: paused;
        }
        .chev {
            animation: chev 1.8s ease-in-out infinite;
        }
    }

    // Reduced motion: static wrapped list, single copy, no edge fade.
    @media (prefers-reduced-motion: reduce) {
        .viewport {
            -webkit-mask-image: none;
            mask-image: none;
        }
        .track {
            width: auto;
            justify-content: center;
        }
        .list {
            flex-wrap: wrap;
            justify-content: center;
            padding: 0 5%;
        }
        .list[aria-hidden="true"] {
            display: none;
        }
        .name {
            padding: 6px 0 6px 20px;
        }
        .dot {
            padding-left: 20px;
        }
    }

    @keyframes marquee {
        to {
            transform: translateX(-50%);
        }
    }

    @keyframes chev {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(8px); }
    }
</style>
