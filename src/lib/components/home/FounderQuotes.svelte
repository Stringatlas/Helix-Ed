<script lang="ts">
    import { reveal } from "$lib/actions/reveal";
</script>

<section>
    <h2>Why we built BioBrawl</h2>
    <p class="intro">
        We wanted a biology competition that goes past the textbook. BioBrawl pairs a fast biology buzzer round with a
        biotech case competition, so middle and high school students practice the science, the business and the pitch.
    </p>
    <div class="grid">
        <figure use:reveal>
            <blockquote>
                “A cancer therapy out of Berkeley had to halt its most promising clinical trial. The science held up; the funding did not. That is why we built BioBrawl: a biology competition where students learn the science, then learn to make the case for it.”
            </blockquote>
            <figcaption><strong>Ivan Zhang</strong><br />Founder, HelixEd &amp; BioBrawl</figcaption>
        </figure>
        <figure use:reveal={{ delay: 80 }}>
            <blockquote>
                “In high school, I thought biology was all a future doctor needed. College taught me otherwise. This is the experience I wish I had been given years earlier.”
            </blockquote>
            <figcaption><strong>Angela Ling</strong><br />BioBrawl organizer<br />Clinical research coordinator, UCSF</figcaption>
        </figure>
    </div>
</section>

<style lang="scss">
    section {
        @include dk-section(64px);
    }

    h2 {
        @include dk-section-title(center);

        & {
            margin-bottom: 16px;
        }
    }

    .intro {
        max-width: 720px;
        margin: 0 auto 40px;
        font-size: 18px;
        line-height: 1.65;
        text-align: center;
        color: $dk-body;
    }

    .grid {
        max-width: var(--content-max);
        margin: 0 auto;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
        gap: 32px;
    }

    figure {
        @include dk-card;

        & {
            margin: 0;
            border-radius: 12px;
            box-shadow: 0 8px 24px rgba(1, 14, 5, 0.35);
            padding: 40px;
        }

        @media (max-width: $mobile-width) {
            padding: 24px;
        }
    }

    blockquote {
        margin: 0 0 24px;
        font-size: 21px;
        line-height: 1.6;
        font-weight: 500;
        font-style: italic;
        color: #f0fdf4;

        @media (max-width: $mobile-width) {
            font-size: 18px;
        }
    }

    figcaption {
        font-size: 15px;
        color: $dk-muted;

        strong {
            color: $dk-text;
        }
    }
</style>
