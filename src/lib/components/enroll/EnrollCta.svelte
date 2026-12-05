<section>
    <div class="band">
        <div class="copy">
            <h2>Ready to start your learning journey?</h2>
            <p>Have questions about our courses? Want to learn more about what makes HelixEd special?</p>
        </div>
        <div class="buttons">
            <a href="/contact" class="primary">Contact us <span class="arrow">→</span></a>
            <a href="/about-us" class="secondary">Learn more</a>
        </div>
    </div>
</section>

<style lang="scss">
    section {
        @include section(0, 96px);
    }
    .band {
        @include forest-surface(78% 40%);
        max-width: var(--content-max);
        margin: 0 auto;
        border-radius: 32px;
        padding: 52px 56px;
        display: flex;
        flex-wrap: wrap;
        gap: 32px;
        align-items: center;
        justify-content: space-between;
        @media (max-width: $mobile-width) {
            padding: 36px 24px;
            border-radius: 24px;
        }
    }
    .copy {
        max-width: 640px;
    }
    h2 {
        margin: 0 0 12px;
        font-size: 34px;
        font-weight: 800;
        color: #fff;
        @media (max-width: $mobile-width) {
            font-size: 26px;
        }
    }
    p {
        margin: 0;
        font-size: 18px;
        line-height: 1.65;
        color: $border-nav;
    }
    .buttons {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
    }
    .primary,
    .secondary {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        font-size: 18px;
        font-weight: 700;
        border-radius: 50px;
        text-decoration: none;
    }
    .primary {
        background: linear-gradient(135deg, #5dff6e 0%, #00e000 55%, #00c400 100%);
        color: #02140a;
        padding: 16px 32px;
        border: 2px solid #b6ffbf;
        transition: transform 0.28s cubic-bezier(0.34, 1.3, 0.64, 1), box-shadow 0.28s ease;
        :global(.arrow) {
            display: inline-block;
            transition: transform 0.25s ease;
        }
        &:hover,
        &:focus-visible {
            color: #02140a;
            transform: translateY(-2px) scale(1.025);
            box-shadow: 0 8px 24px rgba(0, 224, 0, 0.45), 0 0 30px rgba(0, 255, 65, 0.3);
            :global(.arrow) {
                transform: translateX(4px);
            }
        }
    }
    .secondary {
        padding: 15px 28px;
        border: 1.5px solid rgba(124, 252, 138, 0.6);
        color: #fff;
        transition: background 0.2s ease, transform 0.2s ease;
        &:hover,
        &:focus-visible {
            color: #fff;
            background: rgba(255, 255, 255, 0.08);
            transform: translateY(-1px);
        }
    }
</style>
