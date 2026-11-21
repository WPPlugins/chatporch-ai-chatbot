<script lang="ts">
  // The Chatporch account email, editable only while the account is unclaimed
  // (server decides: ownerEmailChangeable). For fixing a typo made at setup.
  import { readError, useApi } from "../api";
  import { toast } from "../toast.svelte";

  type Props = { email: string; changeable: boolean; onChanged: () => void };
  let { email, changeable, onChanged }: Props = $props();
  const api = useApi();

  let editing = $state(false);
  let draft = $state("");
  let saving = $state(false);
  let error = $state<string | null>(null);

  function startEdit() {
    draft = email;
    error = null;
    editing = true;
  }

  async function save(e: Event) {
    e.preventDefault();
    const next = draft.trim();
    if (saving || !next || next === email) {
      editing = false;
      return;
    }
    saving = true;
    error = null;
    try {
      const res = await api.fetch("/site/owner-email", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: next }),
      });
      if (!res.ok) {
        const err = await readError(res);
        error = err.error;
        // Locked since the page loaded (signed in, paid…): drop the Change action.
        if (err.code === "owner_email_locked") onChanged();
        return;
      }
      editing = false;
      toast("Email updated.");
      onChanged();
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    } finally {
      saving = false;
    }
  }
</script>

{#if editing}
  <form class="account-email" onsubmit={save}>
    <label>
      Account email
      <input type="email" bind:value={draft} disabled={saving} autocomplete="email" required />
    </label>
    <div class="row">
      <button type="submit" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
      <button type="button" class="secondary" onclick={() => (editing = false)} disabled={saving}>
        Cancel
      </button>
    </div>
    {#if error}<p class="error">{error}</p>{/if}
  </form>
{:else}
  <p class="account-email muted">
    Chatporch account: <strong>{email}</strong>
    {#if changeable}
      <button type="button" class="link" onclick={startEdit}>Change</button>
    {/if}
  </p>
  {#if error}<p class="error">{error}</p>{/if}
{/if}

<style>
  .account-email {
    margin: 0;

    strong { color: var(--clr-contrast); font-weight: 500; }
    .link { margin-inline-start: 0.375rem; }
  }

  form.account-email { max-inline-size: 28rem; }

  .row {
    display: flex;
    gap: 0.5rem;
  }

  .error {
    margin: 0.25rem 0 0;
    font-size: 0.875rem;
    color: var(--clr-danger-contrast);
  }
</style>
