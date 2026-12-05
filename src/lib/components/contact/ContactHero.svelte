<section>
    <div class="inner">
        <p class="eyebrow">Contact</p>
        <h1>Get in touch</h1>
        <p class="lead">Questions about a course, BioBrawl or working with us? Email us and a member of the team will get back to you.</p>
    </div>
</section>

<style lang="scss">
    section {
        @include section(72px, 64px);
        background: radial-gradient(circle at 78% 30%, $surface-tint 0%, $surface 60%);
        overflow: hidden;
    }
    .inner {
        max-width: var(--content-max);
        margin: 0 auto;
    }
    .eyebrow {
        @include eyebrow;
    }
    h1 {
        margin: 0 0 20px;
        font-size: 52px;
        line-height: 1.08;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: $ink;
        @media (max-width: $mobile-width) {
            font-size: 36px;
        }
    }
    .lead {
        margin: 0;
        font-size: 20px;
        line-height: 1.6;
        color: $ink-soft;
        max-width: 680px;
        @media (max-width: $mobile-width) {
            font-size: 18px;
        }
    }
</style>
