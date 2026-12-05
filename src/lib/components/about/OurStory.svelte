<script lang="ts">
    import { reveal } from "$lib/actions/reveal";
    import EkgTimeline from "./EkgTimeline.svelte";
</script>

<section id="story">
    <div class="inner" use:reveal>
        <h2>Our Story</h2>
        <EkgTimeline />
    </div>
</section>

<style lang="scss">
    section {
        @include section;
        scroll-margin-top: $nav-height;
    }
    .inner {
        max-width: var(--content-max);
        margin: 0 auto;
    }
    h2 {
        @include section-title;
        font-size: 38px;
        margin-bottom: 36px;
        @media (max-width: $mobile-width) {
            font-size: 30px;
            margin-bottom: 28px;
        }
    }
</style>
