<script lang="ts">
  import { fly } from "svelte/transition";
  import { toasts, dismissToast } from "./toast.svelte";
</script>

<!-- The wrapper is always in the DOM so the aria-live region exists before
     the first message lands (screen readers ignore regions added late). -->
<div class="toasts" aria-live="polite" aria-label="Notifications">
  {#each toasts as t (t.id)}
    <div
      class="toast"
      class:error={t.kind === "error"}
      transition:fly={{ y: 8, duration: 150 }}
    >
      <span>{t.message}</span>
      <button type="button" aria-label="Dismiss" onclick={() => dismissToast(t.id)}>
        ×
      </button>
    </div>
  {/each}
</div>

<style>
  .toasts {
    position: fixed;
    inset-block-end: 1.5rem;
    inset-inline: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    z-index: 100;
    pointer-events: none;
  }

  .toast {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    max-width: min(28rem, calc(100vw - 2rem));
    padding: 0.6rem 0.75rem 0.6rem 1rem;
    border-radius: 0.375rem;
    background: var(--clr-success-base);
    color: var(--clr-success-contrast);
    border: 1px solid var(--clr-success-contrast);
    box-shadow: 0 4px 12px rgb(0 0 0 / 0.15);
    font-size: 0.9rem;
    text-wrap: balance;
    pointer-events: auto;

    &.error {
      background: var(--clr-danger-base);
      color: var(--clr-danger-contrast);
      border-color: color-mix(in srgb, var(--clr-danger-contrast) 30%, var(--clr-danger-base));
    }

    button {
      padding: 0 0.25rem;
      background: none;
      border: none;
      color: inherit;
      font-size: 1.1rem;
      line-height: 1;
      cursor: pointer;
      opacity: 0.7;

      &:hover {
        opacity: 1;
      }
    }
  }
</style>
