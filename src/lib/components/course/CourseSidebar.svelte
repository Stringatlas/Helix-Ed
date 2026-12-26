<script lang="ts">
    import type { Course, Instructor } from "$lib/types";
    import CoursePageGlyph from "$lib/components/icons/CoursePageGlyph.svelte";
    import CourseInstructor from "./CourseInstructor.svelte";
    import { findSubject } from "$lib/courseSubjects";

    export let course: Course;
    export let instructors: Instructor[] = [];

    $: subject = findSubject(course.subject ?? "");

    // Obfuscated, as in Footer.svelte
    const emailUser = "helixed.org";
    const emailDomain = "gmail.com";
    function mail() {
        window.location.href = `mailto:${emailUser}@${emailDomain}`;
    }

    // Course lists instructors by name, in Sanity order. Match against the
    // full instructor list.
    $: pool = instructors.filter((i: Instructor) => i.role !== "Mascot");
    $: people = (course.instructors ?? [])
        .map((n) => String(n).trim())
        .filter(Boolean)
        .map((n) => ({ name: n, person: pool.find((i: Instructor) => i.name === n) }));
</script>

<aside>
    <div class="register">
        {#if course.season}<p class="season">{course.season}</p>{/if}
        <p class="price">{typeof course.tuition === "number" ? `$${course.tuition}` : "Tuition TBA"}</p>
        {#if course.registrationOpen}
            <a class="reg" href={course.registrationForm ?? "#"}>Register now</a>
        {:else}
            <button class="reg closed" type="button" disabled>Registration closed</button>
            {#if subject}
                <a class="ghost all" href={`/courses/${subject.slug}`}>See all {subject.noun}es</a>
            {/if}
        {/if}
        {#if course.syllabus}
            <a class="ghost" href={course.syllabus}><CoursePageGlyph name="file" />View syllabus</a>
        {/if}
        {#if course.refundPolicy}
            <div class="refund"><strong>Refund policy:</strong> {course.refundPolicy}</div>
        {/if}
    </div>

    {#if people.length}
        <div class="who">
            <p class="label">{people.length > 1 ? "Your instructors" : "Your instructor"}</p>
            {#each people as p (p.name)}
                <div class="item"><CourseInstructor name={p.name} person={p.person} /></div>
            {/each}
        </div>
    {/if}

    <p class="help">Questions? <button type="button" on:click={mail}>{emailUser}@{emailDomain}</button></p>
</aside>

<style lang="scss">
    aside {
        flex: 0 1 380px;
        min-width: 0;
        position: sticky;
        top: $nav-height + 27px;
        display: flex;
        flex-direction: column;
        gap: 16px;
        @media (max-width: $mobile-width) {
            position: static;
            flex-basis: 100%;
            width: 100%;
        }
    }
    .register {
        @include forest-surface;
        border-radius: $radius-panel;
        padding: 32px;
        @media (max-width: $mobile-width) {
            padding: 24px 20px;
        }
    }
    .season {
        margin: 0 0 4px;
        font-size: 14px;
        font-weight: 700;
        color: $green-glow;
    }
    .price {
        margin: 0 0 20px;
        font-size: 30px;
        font-weight: 800;
    }
    .reg {
        @include cta(large);
        width: 100%;
        box-sizing: border-box;
        justify-content: center;
        margin-bottom: 12px;
        padding: 16px 24px;
        &.closed {
            background: #4b5d51;
            box-shadow: none;
            cursor: not-allowed;
            &:hover {
                transform: none;
                box-shadow: none;
            }
        }
    }
    .ghost {
        display: flex;
        gap: 10px;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 16px;
        padding: 14px 24px;
        border-radius: $radius-pill;
        border: 1.5px solid rgba(124, 252, 138, 0.6);
        color: #fff;
        text-decoration: none;
        transition: background 0.2s ease, transform 0.2s ease;
        &:hover,
        &:focus-visible {
            color: #fff;
            background: rgba(255, 255, 255, 0.1);
            transform: translateY(-1px);
        }
    }
    .all {
        margin-bottom: 12px;
    }
    .refund {
        margin-top: 22px;
        padding-top: 18px;
        border-top: 1px solid rgba(124, 252, 138, 0.2);
        font-size: 14px;
        line-height: 1.6;
        color: $border-nav;
        strong {
            color: #fff;
        }
    }
    .who {
        @include card(24px);
        padding: 24px;
    }
    .item + .item {
        margin-top: 20px;
        padding-top: 20px;
        border-top: 1px solid $border-soft;
    }
    .label {
        @include eyebrow;
        margin-bottom: 14px;
        font-size: 14px;
        letter-spacing: 0.08em;
    }
    .help {
        margin: 0;
        font-size: 14px;
        color: $ink-faint;
        text-align: center;
        button {
            @include invisible-button;
            font-size: 14px;
            font-weight: 600;
            color: $ink;
            text-decoration: underline;
            &:hover,
            &:focus-visible {
                color: $green-text;
            }
        }
    }
</style>
