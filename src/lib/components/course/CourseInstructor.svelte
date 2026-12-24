<script lang="ts">
    import type { Instructor } from "$lib/types";
    import { capitalizeFirstLetter, sanityImage } from "$lib/util";

    /** Name as listed on the course; `person` is the matching Sanity record, if any. */
    export let name: string;
    export let person: Instructor | undefined = undefined;

    let showBio = false;

    $: initials = name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase())
        .join("");
    $: roleLine = person
        ? `${(person.subjects ?? []).map(capitalizeFirstLetter).join(", ")} ${person.role ?? ""}`.trim()
        : "";
</script>

<div class="person">
    <div class="top">
        {#if person?.imageUrl}
            <img src={sanityImage(person.imageUrl, 256)} alt={person.image?.alt ?? `${name} instructor portrait`} width="64" height="64" loading="lazy" />
        {:else}
            <div class="avatar" aria-hidden="true">{initials}</div>
        {/if}
        <div class="info">
            <p class="name">{name}</p>
            {#if person?.additionalRole}<p class="role">{person.additionalRole}</p>{/if}
            {#if roleLine}<p class="role">{roleLine}</p>{/if}
            {#if person?.school}<p class="school">{person.school}</p>{/if}
        </div>
    </div>
    {#if person?.achievements?.length}
        <div class="badges">
            {#each person.achievements as a, i}
                <span class="badge" class:blue={i === 0}>{a}</span>
            {/each}
        </div>
    {/if}
    {#if person?.bio}
        <button type="button" class="bio-toggle" aria-expanded={showBio} on:click={() => (showBio = !showBio)}>
            {showBio ? "Hide bio" : "Read bio"}
        </button>
        {#if showBio}
            <p class="bio">{person.bio}</p>
        {/if}
    {/if}
</div>

<style lang="scss">
    .top {
        display: flex;
        align-items: center;
        gap: 14px;
    }
    img,
    .avatar {
        width: 64px;
        height: 64px;
        border-radius: 50%;
        flex-shrink: 0;
    }
    img {
        object-fit: cover;
        background: $surface-tint;
    }
    .avatar {
        background: #1d4ed8;
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 800;
        font-size: 20px;
    }
    .info {
        min-width: 0;
        p {
            margin: 0 0 2px;
        }
    }
    .name {
        font-size: 18px;
        font-weight: 800;
        color: $ink;
    }
    .role {
        font-size: 14px;
        font-weight: 600;
        color: $green-text;
    }
    .school {
        font-size: 14px;
        color: $ink-muted;
    }
    .badges {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        margin-top: 14px;
    }
    .badge {
        padding: 5px 10px;
        border-radius: $radius-pill;
        background: $surface-tint;
        color: #166534;
        font-size: 12px;
        font-weight: 700;
        &.blue {
            background: #eff6ff;
            color: #1d4ed8;
        }
    }
    .bio-toggle {
        @include invisible-button;
        margin-top: 12px;
        font-size: 14px;
        font-weight: 700;
        color: $green-text;
        text-decoration: underline;
        text-underline-offset: 3px;
        &:focus-visible {
            outline: 3px solid $green-text;
            outline-offset: 3px;
            border-radius: 4px;
        }
    }
    .bio {
        margin: 10px 0 0;
        font-size: 14px;
        line-height: 1.6;
        color: $ink-muted;
    }
</style>
