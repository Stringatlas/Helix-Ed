<!--
    Team member card. Photo on top; hover or focus reveals details, click or
    Enter flips to the full bio. All fields come from a Sanity instructor.
-->
<script lang="ts">
    import type { Instructor } from "$lib/types";
    import { capitalizeFirstLetter } from "$lib/util";

    export let person: Instructor;

    let flipped = false;

    // Mascots (Timmy): no school or role line, just the tag and blurb.
    $: mascot = person.role === "Mascot";
    $: roleLabel = mascot
        ? ""
        : [
              (person.subjects ?? []).map(capitalizeFirstLetter).join(", "),
              person.role === "TA" ? "TA" : "Instructor",
          ]
              .filter(Boolean)
              .join(" ");
    $: tag = person.additionalRole?.trim();
    // Sanity's CDN resizes on the fly; cards never show more than ~600px wide.
    $: photo = person.imageUrl ? `${person.imageUrl}?w=640&auto=format&fit=max` : undefined;
    $: initials = person.name
        .split(/\s+/)
        .map((p) => p[0])
        .slice(0, 2)
        .join("");

    function toggle() {
        flipped = !flipped;
    }
    function onKey(e: KeyboardEvent) {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggle();
        }
    }
</script>

<div
    class="pc"
    class:flipped
    role="button"
    tabindex="0"
    aria-pressed={flipped}
    aria-label="{person.name}: {flipped ? 'hide' : 'show'} full bio"
    on:click={toggle}
    on:keydown={onKey}
>
    <div class="inner">
        <div class="face front">
            {#if photo}
                <img class="photo" src={photo} alt={person.image?.alt ?? person.name} loading="lazy" width="320" height="440" />
            {:else}
                <div class="photo placeholder" aria-hidden="true">{initials}</div>
            {/if}
            <div class="panel">
                <h4>{person.name}</h4>
                {#if person.school && !mascot}
                    <p class="sch">
                        <span aria-hidden="true">
                            <svg width="16" height="16" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"
                                ><polygon points="8 96 128 32 248 96 128 160 8 96" /><path d="M56 121.6V176c0 8 32 32 72 32s72-24 72-32v-54.4" /><line x1="248" y1="96" x2="248" y2="168" /></svg
                            >
                        </span>{person.school}
                    </p>
                {/if}
                <div class="more">
                    <div>
                        <div class="pad">
                            {#if tag}<p class="tag">{tag}</p>{/if}
                            {#if roleLabel}<p class="sub" class:flush={!tag}>{roleLabel}</p>{/if}
                            {#if person.bio}<p class="blurb">{person.bio}</p>{/if}
                            <p class="hint">Click to read more <span aria-hidden="true">→</span></p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="face back">
            <div class="who">
                {#if photo}<img src={photo} alt="" loading="lazy" />{/if}
                <div>
                    <h4>{person.name}</h4>
                    <p class="role">{tag || roleLabel}</p>
                </div>
            </div>
            <p class="full">{person.bio || "Bio coming soon."}</p>
        </div>
    </div>
</div>

<style lang="scss">
    .pc {
        position: relative;
        height: 520px;
        perspective: 1400px;
        border-radius: $radius-card;
        outline-offset: 4px;
        cursor: pointer;
    }
    .inner {
        position: relative;
        height: 100%;
        transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
        transform-style: preserve-3d;
    }
    .flipped .inner {
        transform: rotateY(180deg);
    }
    .face {
        position: absolute;
        inset: 0;
        border-radius: $radius-card;
        overflow: hidden;
        backface-visibility: hidden;
        -webkit-backface-visibility: hidden;
    }
    .front {
        @include card;
        box-sizing: border-box;
    }
    .photo {
        position: absolute;
        left: 0;
        right: 0;
        top: 0;
        width: 100%;
        height: 440px;
        object-fit: cover;
        object-position: 50% 25%;
        display: block;
        transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .placeholder {
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(160deg, $surface-tint, #cfe3c9);
        color: $ink-faint;
        font-size: 44px;
        font-weight: 800;
        letter-spacing: 0.04em;
    }
    .pc:hover .photo,
    .pc:focus-visible .photo {
        transform: translateY(-40px);
    }
    .panel {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        background: #fff;
        padding: 18px 20px;
        border-radius: 18px 18px 0 0;
        box-shadow: 0 -10px 24px rgba(4, 33, 12, 0.1);
    }
    h4 {
        margin: 0 0 3px;
        font-size: 19px;
        font-weight: 800;
        line-height: 1.25;
        color: $ink;
    }
    .sch {
        margin: 0;
        font-size: 14px;
        color: $ink-muted;
        display: flex;
        gap: 6px;
        align-items: center;
        span {
            display: flex;
            flex-shrink: 0;
            color: $ink-faint;
        }
    }
    .more {
        display: grid;
        grid-template-rows: 0fr;
        transition: grid-template-rows 0.55s cubic-bezier(0.22, 1, 0.36, 1);
        > div {
            overflow: hidden;
            min-height: 0;
        }
    }
    .pad {
        padding-top: 12px;
        opacity: 0;
        transform: translateY(8px);
        transition: opacity 0.35s ease, transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .pc:hover .more,
    .pc:focus-visible .more {
        grid-template-rows: 1fr;
    }
    .pc:hover .pad,
    .pc:focus-visible .pad {
        opacity: 1;
        transform: none;
        transition-delay: 0.12s;
    }
    .tag {
        margin: 0;
        display: inline-block;
        padding: 3px 10px;
        border-radius: $radius-pill;
        background: $surface-tint;
        font-size: 12px;
        font-weight: 700;
        color: #166534;
    }
    .sub {
        margin: 8px 0 0;
        font-size: 15px;
        font-weight: 600;
        color: $green-text;
        &.flush {
            margin-top: 0;
        }
    }
    .blurb {
        margin: 8px 0 0;
        font-size: 14px;
        line-height: 1.5;
        color: $ink-muted;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
    .hint {
        margin: 10px 0 0;
        font-size: 13px;
        font-weight: 700;
        color: $green-text;
    }

    .back {
        transform: rotateY(180deg);
        @include forest-surface;
        color: #d9efdf;
        padding: 28px 26px;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
    }
    .who {
        display: flex;
        align-items: center;
        gap: 14px;
        margin-bottom: 18px;
        img {
            width: 56px;
            height: 56px;
            border-radius: 50%;
            object-fit: cover;
            object-position: 50% 20%;
            border: 2px solid rgba(60, 255, 90, 0.6);
        }
        h4 {
            color: #fff;
            margin: 0 0 2px;
        }
    }
    .role {
        margin: 0;
        font-size: 13px;
        font-weight: 700;
        color: $green-glow;
    }
    .full {
        margin: 0;
        font-size: 15px;
        line-height: 1.65;
        color: #d9efdf;
        overflow: auto;
    }

    // Touch devices have no hover: always show the details.
    @media (hover: none) {
        .more {
            grid-template-rows: 1fr;
        }
        .pad {
            opacity: 1;
            transform: none;
        }
        .photo {
            transform: translateY(-40px);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .inner,
        .photo,
        .more,
        .pad {
            transition: none;
        }
    }
</style>
