<script lang="ts">
  // Plan + messages left for the WordPress bundle. A token may only start a
  // first Checkout (no Stripe customer yet): once a card is on file, a plan
  // change would charge it, so billing moves to the dashboard (dashboardUrl).
  // Checkout is a Stripe page; it opens in the top window and returns to
  // returnUrl.
  //
  // Plan ids come from the server's plans map and may include ones this build
  // doesn't know; they render with a generic label, ordered by price.
  import { onMount } from "svelte";
  import { readError, useApi } from "../api";
  import type { SiteInfo } from "./types";

  type PlanKnobs = {
    priceUsd: number;
    msgs: number;
    knowledgeKB?: number;
    retentionDays?: number;
    removeBranding?: boolean;
  };
  type Billing = {
    plan: string;
    billingChannel: string;
    subscriptionStatus: string | null;
    messageCreditsRemaining: number;
    topUpCreditsRemaining: number;
    creditsResetAt: string | null;
    currentPeriodEnd: string | null;
    hasStripeCustomer: boolean;
    plans: Record<string, PlanKnobs | undefined>;
  };

  type Props = { site: SiteInfo; returnUrl: string };
  let { site, returnUrl }: Props = $props();
  const api = useApi();

  function planLabel(id: string): string {
    const words = id.replace(/[_-]+/g, " ");
    return words.charAt(0).toUpperCase() + words.slice(1);
  }

  let billing = $state<Billing | null>(null);
  let loadError = $state<string | null>(null);
  let actionError = $state<string | null>(null);
  let busy = $state<string | null>(null);
  let needsDashboard = $state(false);
  let dialogEl = $state<HTMLDialogElement>();

  let currentKnobs = $derived(billing ? billing.plans[billing.plan] : undefined);
  let canCheckout = $derived(
    !!billing &&
      !needsDashboard &&
      !billing.hasStripeCustomer &&
      billing.billingChannel === "self_serve",
  );
  let upgrades = $derived.by(() => {
    if (!billing) return [];
    const floor = currentKnobs?.priceUsd ?? 0;
    return Object.entries(billing.plans)
      .filter((e): e is [string, PlanKnobs] => !!e[1] && e[1].priceUsd > floor)
      .sort((a, b) => a[1].priceUsd - b[1].priceUsd);
  });

  onMount(() => void load());

  async function load() {
    try {
      const res = await api.fetch("/billing");
      if (!res.ok) {
        const err = await readError(res);
        if (err.code === "billing_needs_dashboard") needsDashboard = true;
        else loadError = err.error;
        return;
      }
      billing = (await res.json()) as Billing;
      loadError = null;
    } catch (e) {
      loadError = e instanceof Error ? e.message : String(e);
    }
  }

  async function choosePlan(plan: string) {
    if (busy) return;
    busy = plan;
    actionError = null;
    try {
      const res = await api.fetch("/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, returnUrl }),
      });
      if (!res.ok) {
        const err = await readError(res);
        if (err.code === "billing_needs_dashboard") {
          needsDashboard = true;
          dialogEl?.close();
        } else {
          actionError = err.error;
        }
        return;
      }
      const json = (await res.json().catch(() => ({}))) as { url?: unknown };
      // Stripe Checkout refuses to render in a frame, so leave via the top window.
      if (typeof json.url === "string") (window.top ?? window).location.href = json.url;
    } catch (e) {
      actionError = e instanceof Error ? e.message : String(e);
    } finally {
      busy = null;
    }
  }

  function openUpgrade() {
    actionError = null;
    dialogEl?.showModal();
  }

  function onDialogClick(e: MouseEvent) {
    if (e.target === dialogEl) dialogEl?.close();
  }

  // Paid plans refill on the Stripe billing date; free and agency on the 1st
  // (UTC midnight, so format in UTC or west-of-UTC viewers see the 30th).
  let resetCopy = $derived.by(() => {
    if (!billing) return null;
    const paid =
      billing.billingChannel === "self_serve" &&
      (currentKnobs?.priceUsd ?? 0) > 0 &&
      billing.subscriptionStatus === "active";
    const iso = paid ? billing.currentPeriodEnd : billing.creditsResetAt;
    if (!iso) return null;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return `Resets ${d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      ...(paid ? {} : { timeZone: "UTC" }),
    })}.`;
  });
</script>

<section class="plan-card" aria-labelledby="cp-plan-title">
  <div class="summary">
    {#if billing}
      <h2 id="cp-plan-title">{planLabel(billing.plan)} plan</h2>
      <p>
        <strong>{billing.messageCreditsRemaining.toLocaleString()}</strong>
        {#if currentKnobs}of {currentKnobs.msgs.toLocaleString()}{/if} messages left this month{#if billing.topUpCreditsRemaining > 0},
          plus {billing.topUpCreditsRemaining.toLocaleString()} top-up messages{/if}.
        {#if resetCopy}<span class="muted">{resetCopy}</span>{/if}
      </p>
    {:else}
      <h2 id="cp-plan-title">Your plan</h2>
      {#if loadError}
        <p class="muted">We couldn't load your plan ({loadError}).</p>
      {:else if !needsDashboard}
        <p class="muted">Loading…</p>
      {/if}
    {/if}
    {#if actionError}
      <p class="error">{actionError}</p>
    {/if}
  </div>

  <div class="actions">
    {#if billing?.billingChannel === "agency"}
      <p class="muted">Scalebloom manages your plan.</p>
    {:else if canCheckout}
      {#if upgrades.length > 0}
        <button type="button" onclick={openUpgrade} disabled={busy !== null}>Upgrade</button>
      {/if}
    {:else if billing || needsDashboard}
      <a href={site.dashboardUrl} target="_blank" rel="noopener noreferrer">
        Manage billing in the dashboard
      </a>
    {/if}
  </div>
</section>

{#if billing && canCheckout && upgrades.length > 0}
  <dialog
    bind:this={dialogEl}
    class="dialog"
    closedby="any"
    aria-labelledby="cp-upgrade-title"
    onclick={onDialogClick}
  >
    <div class="dialog-content">
      <h2 id="cp-upgrade-title">Pick a plan</h2>
      {#if actionError}
        <div class="banner error">{actionError}</div>
      {/if}
      <div class="plans">
        {#each upgrades as [plan, knobs] (plan)}
          <div class="plan">
            <h3>{planLabel(plan)}</h3>
            <p class="price">${knobs.priceUsd}<span>/mo</span></p>
            <ul>
              <li>{knobs.msgs.toLocaleString()} messages a month</li>
              {#if knobs.knowledgeKB}<li>{knobs.knowledgeKB} KB of knowledge</li>{/if}
              {#if knobs.retentionDays}<li>{knobs.retentionDays}-day conversation history</li>{/if}
              {#if knobs.removeBranding}<li>No Chatporch branding</li>{/if}
            </ul>
            <button
              type="button"
              onclick={() => void choosePlan(plan)}
              disabled={busy !== null}
            >
              {busy === plan ? "One moment…" : `Upgrade to ${planLabel(plan)}`}
            </button>
          </div>
        {/each}
      </div>
      <p class="hint">You'll pay on a secure Stripe page, then come back here.</p>
    </div>
    <button
      type="button"
      class="dialog-close"
      aria-label="Close"
      onclick={() => dialogEl?.close()}
    >&times;</button>
  </dialog>
{/if}

<style>
  .plan-card {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem 1.5rem;
    padding: 1rem 1.25rem;
    border: 1px solid var(--clr-base-3);
    border-radius: 0.5rem;
    background: var(--clr-base);

    h2 { margin: 0 0 0.25rem; color: var(--clr-contrast); }
    p { margin: 0; font-size: 0.875rem; }
    .error { color: var(--clr-danger-contrast); margin-block-start: 0.25rem; }
  }

  .summary { flex: 1 1 18rem; }

  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
  }

  .dialog {
    width: min(40rem, 90vw);
    max-height: calc(100dvh - 2rem);
    margin: auto;
    position: fixed;
    border: 1px solid var(--clr-base-3);
    border-radius: 0.5rem;
    background: var(--clr-base);
    color: var(--clr-contrast);
    padding: 0;
    outline: none;
    overflow: hidden;

    &[open] {
      display: flex;
      flex-direction: column;
    }
    &::backdrop { background: rgb(0 0 0 / 0.4); }
  }

  .dialog-content {
    flex: 1 1 auto;
    min-height: 0;
    overflow: auto;
    padding: 1.25rem;

    h2 { margin: 0 0 1rem; font-size: 1.125rem; color: var(--clr-contrast); }
    .hint { margin-block: 1rem 0; }
  }

  .plans {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(14rem, 100%), 1fr));
    gap: 0.75rem;
  }

  .plan {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 1rem;
    border: 1px solid var(--clr-base-3);
    border-radius: 0.5rem;
    background: var(--clr-base-2);

    h3 { margin: 0; font-size: 1rem; }
    ul {
      flex: 1;
      margin: 0;
      padding-inline-start: 1.125rem;
      font-size: 0.875rem;
    }
    button { align-self: flex-start; }
  }

  .price {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 600;

    span {
      font-size: 0.875rem;
      font-weight: 400;
      color: var(--clr-contrast-3);
    }
  }

  .dialog-close {
    position: absolute;
    inset-block-start: 0.5rem;
    inset-inline-end: 0.5rem;
    width: 2rem;
    height: 2rem;
    padding: 0;
    background: none;
    border: none;
    border-radius: 0.25rem;
    color: var(--clr-contrast-3);
    font-size: 1.5rem;
    line-height: 1;

    &:hover {
      background: var(--clr-base-2);
      color: var(--clr-contrast);
    }
  }
</style>
