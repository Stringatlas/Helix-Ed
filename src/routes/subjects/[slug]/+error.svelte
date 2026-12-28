<script lang="ts">
    // +page.server.ts redirects to the subject's featured course, or 404s here.
    import { page } from "$app/stores";
    import { capitalizeFirstLetter } from "$lib/util";
    import { subjectPath } from "$lib/courseSubjects";
    import Seo from "$lib/components/Seo.svelte";
    import SubjectIcon from "$lib/components/icons/SubjectIcon.svelte";
    import StatePanel from "$lib/components/course/StatePanel.svelte";
    import { tintFor } from "$lib/components/course/subjectTints";

    $: subject = $page.params.slug;
    $: featuredSubjects = ($page.data.uiCopy?.featuredSubjects ?? []) as string[];
</script>

<Seo
    title="Subject Not Found | HelixEd"
    description="HelixEd does not currently offer classes in this subject."
    noindex={$page.status === 404}
/>

<StatePanel>
    We currently do not offer classes for <span class="subject">{subject}</span>
    <svelte:fragment slot="body">
        Here is what we teach right now. New subjects are added when an instructor volunteers to teach one.
    </svelte:fragment>
    <svelte:fragment slot="actions">
        <a class="primary" href="/enroll">View all courses</a>
        <a class="ghost" href="/contact">Contact us</a>
    </svelte:fragment>
    <svelte:fragment slot="extra">
        {#if featuredSubjects.length}
            <div class="grid">
                {#each featuredSubjects as s (s)}
                    {@const t = tintFor(s)}
                    <a class="tile" href={subjectPath(s)}>
                        <span class="icon" style="background: {t.bg}; color: {t.fg}">
                            <SubjectIcon subject={s} size={32} />
                        </span>
                        <strong>{capitalizeFirstLetter(s)}</strong>
                    </a>
                {/each}
            </div>
        {/if}
    </svelte:fragment>
</StatePanel>

<style lang="scss">
    .subject {
        color: #00a000;
        overflow-wrap: anywhere;
    }
    .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
        gap: 14px;
        margin-top: 40px;
        text-align: left;
    }
    .tile {
        @include card(20px);
        @include lift;
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 18px 20px;
        text-decoration: none;
        color: $ink;
        &:focus-visible {
            outline: 3px solid $green-text;
            outline-offset: 3px;
        }
        strong {
            font-size: 17px;
        }
    }
    .icon {
        width: 48px;
        height: 48px;
        border-radius: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
    }
</style>
