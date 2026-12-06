<script lang="ts">
    import SchoolMap from "./SchoolMap.svelte";
</script>

<section class="schools">
    <h2>Participating teams are from schools like</h2>
    <SchoolMap />
</section>

<style lang="scss">
    .schools {
        position: relative;
        z-index: 2;
        padding: 36px 0 64px;
        text-align: center;

        @media (max-width: $mobile-width) {
            padding: 28px 0 48px;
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
</style>
