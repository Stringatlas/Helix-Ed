<script lang="ts">
    import { enhance } from "$app/forms";
    import type { SubmitFunction } from "@sveltejs/kit";

    let submitting = false;
    let done = false;
    let message = "";
    let email = "";

    const handleSubmit: SubmitFunction = () => {
        submitting = true;
        message = "";
        return async ({ result }) => {
            submitting = false;
            if (result.type === "success") {
                done = true;
            } else if (result.type === "failure") {
                message = (result.data?.message as string | undefined) ?? "Something went wrong. Please try again.";
            } else {
                message = "Something went wrong. Please try again.";
            }
        };
    };
</script>

<section class="signup">
    <div class="card">
        <p class="pill">Exploring</p>
        <h2>A free summer program?</h2>
        <p class="lead">We are considering a free summer program. Interested? Join the list and we will let you know if it happens.</p>

        {#if done}
            <p class="thanks" role="status">Thanks! We'll email you if it happens.</p>
        {:else}
            <form method="POST" novalidate use:enhance={handleSubmit}>
                <label for="interest-email" class="sr">Email address</label>
                <input id="interest-email" name="email" type="email" bind:value={email} placeholder="you@email.com" autocomplete="email" maxlength="254" required aria-describedby="interest-msg" aria-invalid={message ? "true" : undefined} />
                <!-- Honeypot: hidden from people and assistive tech; bots tend to fill it. -->
                <div class="hp" aria-hidden="true">
                    <label>Company <input name="company" type="text" tabindex="-1" autocomplete="off" /></label>
                </div>
                <button type="submit" disabled={submitting}>{submitting ? "Joining…" : "Join the list"}</button>
                <p id="interest-msg" class="error" aria-live="polite">{message}</p>
            </form>
        {/if}
    </div>
</section>

<style lang="scss">
    .signup {
        padding: 96px $section-x;

        @media (max-width: $mobile-width) {
            padding: 64px 5%;
        }
    }

    .card {
        max-width: 880px;
        margin: 0 auto;
        background: #fff;
        border: 1.5px dashed #86efac;
        border-radius: $radius-panel;
        padding: 44px;
        text-align: center;

        @media (max-width: $mobile-width) {
            padding: 32px 20px;
        }
    }

    .pill {
        display: inline-block;
        margin: 0 0 16px;
        padding: 6px 12px;
        border-radius: 999px;
        background: #eaf3e6;
        font-size: 13px;
        font-weight: 700;
        color: #166534;
    }

    h2 {
        margin: 0 0 12px;
        font-size: 30px;
        font-weight: 800;
        color: $ink;

        @media (max-width: $mobile-width) {
            font-size: 26px;
        }
    }

    .lead {
        margin: 0 auto 24px;
        max-width: 560px;
        font-size: 17px;
        line-height: 1.65;
        color: #3f5245;
    }

    form {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
        justify-content: center;
        max-width: 520px;
        margin: 0 auto;

        @media (max-width: $mobile-width) {
            flex-direction: column;
            align-items: stretch;
        }
    }

    .sr {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
    }

    .hp {
        position: absolute;
        left: -10000px;
        width: 1px;
        height: 1px;
        overflow: hidden;
    }

    input[type="email"] {
        flex: 1 1 240px;
        min-height: 48px;
        @media (max-width: $mobile-width) {
            flex: none; // stacked, 240px would be its height
        }
        padding: 0 16px;
        border: 1px solid #b7cfbc;
        border-radius: 12px;
        font: inherit;
        font-size: 16px;
        color: $ink;
        background: #fff;
        box-sizing: border-box;

        &:focus-visible {
            outline: 3px solid #86efac;
            outline-offset: 1px;
            border-color: #00a800;
        }
        &[aria-invalid="true"] {
            border-color: #b91c1c;
        }
    }

    button {
        min-height: 48px;
        padding: 0 22px;
        border: 0;
        border-radius: 12px;
        background: $ink;
        color: #fff;
        font: inherit;
        font-weight: 700;
        font-size: 16px;
        cursor: pointer;

        &:hover:not(:disabled) {
            background: $forest;
        }
        &:focus-visible {
            outline: 3px solid #86efac;
            outline-offset: 2px;
        }
        &:disabled {
            opacity: 0.7;
            cursor: default;
        }
    }

    .error {
        flex: 1 1 100%;
        margin: 0;
        min-height: 0;
        font-size: 14px;
        color: #b91c1c;

        &:empty {
            display: none;
        }
    }

    .thanks {
        margin: 0;
        font-size: 18px;
        font-weight: 700;
        color: #166534;
    }
</style>
