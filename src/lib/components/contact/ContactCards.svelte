<script lang="ts">
    import { reveal } from "$lib/actions/reveal";

    // Obfuscated to keep the address out of the prerendered HTML.
    const emailUser = "helixed.org";
    const emailDomain = "gmail.com";
    const email = `${emailUser}@${emailDomain}`;

    const socials = [
        { label: "Instagram", href: "https://www.instagram.com/realhelixed" },
        { label: "LinkedIn", href: "https://www.linkedin.com/company/102697298/" },
        { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61563365050376" },
    ];

    function openEmail() {
        window.location.href = `mailto:${email}`;
    }
</script>

<section>
    <div class="inner">
        <div class="card light" use:reveal>
            <span class="icon">
                <svg width="32" height="32" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M32,56H224a0,0,0,0,1,0,0V192a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V56A0,0,0,0,1,32,56Z" /><polyline points="224 56 128 144 32 56" /></svg>
            </span>
            <h2>Email us</h2>
            <p>For courses, enrollment, BioBrawl, partnerships and anything else.</p>
            <button type="button" class="mail" on:click={openEmail}>{email} <span class="arrow">→</span></button>
            <div class="socials">
                {#each socials as s}
                    <a class="ghost" href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>
                {/each}
            </div>
        </div>

        <div class="card dark" use:reveal={{ delay: 80 }}>
            <span class="icon">
                <svg width="32" height="32" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M128,216S24,160,24,94A54,54,0,0,1,128,73.2,54,54,0,0,1,232,94C232,160,128,216,128,216Z" /></svg>
            </span>
            <h2>Support our vision</h2>
            <p class="desc">HelixEd is a non-profit organization under IRC 501(c)(3). All donations are tax deductible.</p>
            <p class="taxid">Tax ID: 99-3230895</p>
            <div class="ways">
                <a class="way link" href="https://causes.benevity.org/causes/840-993230895" target="_blank" rel="noopener noreferrer">
                    <span class="wi"><svg width="24" height="24" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="216 104 216 40 152 40" /><line x1="144" y1="112" x2="216" y2="40" /><path d="M184,144v64a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V80a8,8,0,0,1,8-8h64" /></svg></span>
                    <span class="wt"><strong>Benevity Cause Portal</strong><span>Donate or use employer matching</span></span>
                    <span class="arrow">→</span>
                </a>
                <div class="way">
                    <span class="wi"><svg width="24" height="24" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="80" y1="104" x2="176" y2="104" /><line x1="80" y1="136" x2="176" y2="136" /><path d="M32,208V56a8,8,0,0,1,8-8H216a8,8,0,0,1,8,8V208l-32-16-32,16-32-16L96,208,64,192Z" /></svg></span>
                    <span class="wt"><strong>Zelle</strong><span>{email}</span></span>
                </div>
            </div>
        </div>
    </div>
</section>

<style lang="scss">
    section {
        @include section(32px, 96px);
    }
    .inner {
        max-width: var(--content-max);
        margin: 0 auto;
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 24px;
        @media (max-width: $mobile-width) {
            grid-template-columns: 1fr;
        }
    }
    .card {
        border-radius: $radius-panel;
        padding: 44px;
        display: flex;
        flex-direction: column;
        gap: 16px;
        @media (max-width: $mobile-width) {
            padding: 28px 22px;
        }
        &.light {
            @include card($radius-panel);
        }
        &.dark {
            @include forest-surface;
            background: radial-gradient(circle at 85% 15%, $forest 0%, $ink 62%);
        }
    }
    .icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 64px;
        height: 64px;
        border-radius: 18px;
        background: $surface-tint;
        color: #007a00;
        .dark & {
            background: rgba(124, 252, 138, 0.12);
            color: $green-glow;
        }
    }
    h2 {
        margin: 0;
        font-size: 30px;
        font-weight: 800;
        color: $ink;
        .dark & {
            color: #fff;
        }
        @media (max-width: $mobile-width) {
            font-size: 26px;
        }
    }
    p {
        margin: 0;
        font-size: 17px;
        line-height: 1.65;
        color: $ink-muted;
    }
    .desc {
        color: #bbf7d0;
    }
    .taxid {
        font-size: 14px;
        color: #7f9b86;
    }
    .mail {
        @include cta(large);
        align-self: flex-start;
        margin-top: 8px;
        max-width: 100%;
        font-family: inherit;
        @media (max-width: $mobile-width) {
            font-size: 16px;
            padding: 14px 22px;
            word-break: break-all;
        }
    }
    .socials {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: auto;
        padding-top: 20px;
        border-top: 1px solid #e3ede0;
    }
    .ghost {
        display: inline-flex;
        align-items: center;
        font-size: 14px;
        font-weight: 700;
        padding: 10px 18px;
        border-radius: $radius-pill;
        border: 1.5px solid $border-nav;
        color: $ink;
        background: rgba(4, 33, 12, 0.04);
        text-decoration: none;
        transition: background 0.2s ease, transform 0.2s ease;
        &:hover,
        &:focus-visible {
            color: $ink;
            background: rgba(4, 33, 12, 0.08);
            transform: translateY(-1px);
        }
    }
    .ways {
        display: flex;
        flex-direction: column;
        gap: 12px;
        margin-top: 8px;
    }
    .way {
        display: flex;
        align-items: center;
        gap: 14px;
        background: rgba(124, 252, 138, 0.06);
        border: 1px solid rgba(124, 252, 138, 0.25);
        border-radius: 18px;
        padding: 18px 20px;
        color: #fff;
        text-decoration: none;
        &.link {
            background: rgba(124, 252, 138, 0.1);
            border-color: rgba(124, 252, 138, 0.35);
            transition: transform 0.28s cubic-bezier(0.34, 1.3, 0.64, 1), box-shadow 0.28s ease;
            &:hover,
            &:focus-visible {
                color: #fff;
                transform: translateY(-2px);
                box-shadow: 0 8px 24px rgba(0, 224, 0, 0.3);
                .arrow {
                    transform: translateX(4px);
                }
            }
        }
        .arrow {
            color: $green-glow;
            transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
    }
    .wi {
        display: flex;
        color: $green-glow;
    }
    .wt {
        flex: 1;
        min-width: 0;
        strong {
            display: block;
            font-size: 17px;
        }
        span {
            font-size: 14px;
            color: $border-nav;
            overflow-wrap: anywhere;
        }
    }
</style>
