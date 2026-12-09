<script lang="ts">
    import { onMount } from "svelte";
    import { loadTeam, type TeamGroup } from "$lib/team";

    export let groups: TeamGroup[] = [];

    // Client refetch so the section fills in even if the server load came back empty.
    onMount(async () => {
        if (!groups.length) groups = await loadTeam();
    });
</script>

{#if groups.length}
    <section class="team" id="team">
        <div class="inner">
            <h2>Meet the team</h2>
            {#each groups as group (group.id)}
                <div class="group">
                    <h3>{group.title}</h3>
                    <ul class="grid">
                        {#each group.people as p (p._id)}
                            <li class="person">
                                {#if p.imageUrl}
                                    <img src="{p.imageUrl}?w=240&h=240&fit=crop&auto=format" alt={p.alt || p.name} width="120" height="120" loading="lazy" />
                                {:else}
                                    <span class="ph" aria-hidden="true">{p.name.charAt(0)}</span>
                                {/if}
                                <strong>{p.name}</strong>
                                {#if p.additionalRole}<span class="role">{p.additionalRole}</span>{/if}
                                {#if p.schoolShort ?? p.school}<span class="school">{p.schoolShort ?? p.school}</span>{/if}
                                {#if p.bio}<p class="bio">{p.bio}</p>{/if}
                            </li>
                        {/each}
                    </ul>
                </div>
            {/each}
        </div>
    </section>
{/if}

<style lang="scss">
    .team {
        @include dk-section(72px);
    }

    .inner {
        max-width: calc(var(--content-max) + 160px);
        margin: 0 auto;
    }

    h2 {
        @include dk-section-title;
    }

    .group {
        margin-top: 40px;
    }

    h3 {
        @include dk-eyebrow;
        margin-bottom: 18px;
    }

    .grid {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
        gap: 20px;
    }

    .person {
        @include dk-card;
        @include dk-lift;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 4px;
        padding: 22px;

        img,
        .ph {
            width: 88px;
            height: 88px;
            border-radius: $dk-radius-tile;
            object-fit: cover;
            margin-bottom: 10px;
        }

        .ph {
            display: grid;
            place-items: center;
            font-size: 32px;
            font-weight: 700;
            color: $dk-accent;
            background: $dk-band;
        }

        strong {
            font-size: 18px;
            color: $dk-text;
        }

        .role {
            font-size: 14px;
            font-weight: 600;
            color: $dk-accent;
        }

        .school {
            font-size: 14px;
            color: $dk-muted;
        }

        .bio {
            margin: 8px 0 0;
            font-size: 14px;
            line-height: 1.5;
            color: $dk-muted;
            display: -webkit-box;
            -webkit-line-clamp: 4;
            line-clamp: 4;
            -webkit-box-orient: vertical;
            overflow: hidden;
        }
    }
</style>
