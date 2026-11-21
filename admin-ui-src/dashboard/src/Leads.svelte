<script lang="ts">
  // Contact requests visitors sent through the in-chat form (server:
  // GET /admin/agents/:key/leads). Each row links to its conversation.
  import { agentPath, readError, useApi } from "./api";

  type Lead = {
    id: string;
    conversationId: string;
    name: string;
    email: string | null;
    phone: string | null;
    message: string | null;
    pageUrl: string | null;
    createdAt: number;
    notified: boolean;
  };

  type Props = { agentKey: string; onOpenConversation: (id: string) => void };
  let { agentKey, onOpenConversation }: Props = $props();
  const api = useApi();

  let leads = $state<Lead[]>([]);
  let loading = $state(true);
  let error = $state<string | null>(null);

  $effect(() => {
    agentKey;
    void load();
  });

  async function load() {
    loading = true;
    error = null;
    try {
      const res = await api.fetch(agentPath(agentKey, "/leads"));
      if (!res.ok) {
        error = (await readError(res)).error;
        return;
      }
      leads = ((await res.json()) as { items: Lead[] }).items;
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    } finally {
      loading = false;
    }
  }

  function fmtDate(ms: number): string {
    return new Date(ms).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  function pagePath(url: string): string {
    try {
      return new URL(url).pathname;
    } catch {
      return url;
    }
  }
</script>

{#if loading}
  <div class="muted">Loading…</div>
{:else if error}
  <div class="banner error">{error}</div>
{:else if leads.length === 0}
  <div class="banner">
    No contact requests yet. When a visitor sends the contact form in the chat,
    it shows up here and is emailed to the address on the System prompt tab.
  </div>
{:else}
  <div class="dtable leads">
    <div class="drow head">
      <div class="dcell">Date</div>
      <div class="dcell">Contact</div>
      <div class="dcell">Message</div>
      <div class="dcell">Page</div>
      <div class="dcell"></div>
    </div>
    {#each leads as l (l.id)}
      <div class="drow">
        <div class="dcell stack" data-label="Date">
          <span>{fmtDate(l.createdAt)}</span>
          {#if !l.notified}
            <span class="failed" title="The notification email didn't send. The details are still saved here.">Email failed</span>
          {/if}
        </div>
        <div class="dcell stack" data-label="Contact">
          <span class="name">{l.name}</span>
          {#if l.email}<a href="mailto:{l.email}">{l.email}</a>{/if}
          {#if l.phone}<a href="tel:{l.phone.replace(/[^\d+]/g, '')}">{l.phone}</a>{/if}
        </div>
        <div class="dcell message" data-label="Message">{l.message ?? ""}</div>
        <div class="dcell" data-label="Page">
          {#if l.pageUrl}
            <a href={l.pageUrl} target="_blank" rel="noopener noreferrer" title={l.pageUrl}>{pagePath(l.pageUrl)}</a>
          {/if}
        </div>
        <div class="dcell action">
          <button type="button" class="link" onclick={() => onOpenConversation(l.conversationId)}>View chat</button>
        </div>
      </div>
    {/each}
  </div>
{/if}

<style>
  /* Column total C ≈ 50rem → cards below 900px. */
  .dtable.leads {
    display: grid;
    grid-template-columns: 8rem minmax(12rem, 1fr) minmax(16rem, 2fr) minmax(8rem, 0.8fr) 6rem;
    row-gap: 0.625rem;

    .drow {
      display: grid;
      grid-column: 1 / -1;
      grid-template-columns: subgrid;
      background: var(--clr-base-2);
      border-radius: 0.5rem;
      padding: 0.25rem;

      &.head {
        position: sticky;
        top: 3rem; /* under the sticky app header */
        z-index: 1;
        background: var(--clr-base-3);
      }

      &.head .dcell {
        font-weight: 600;
        font-size: 0.8rem;
        color: var(--clr-contrast-3);
      }
    }

    .dcell {
      padding: 0.5rem 0.75rem;
      overflow-wrap: anywhere;
      font-size: 0.875rem;

      &.stack {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        align-items: flex-start;
      }
      &.message { white-space: pre-wrap; }
      &.action {
        display: flex;
        align-items: start;
        justify-content: flex-end;
      }
    }

    @media (max-width: 899px) {
      grid-template-columns: repeat(auto-fit, minmax(min(20rem, 100%), 1fr));
      gap: 1rem;

      .drow {
        display: flex;
        flex-flow: row wrap;
        grid-column: auto;
        gap: 0.5rem;
        padding: 0.875rem;

        &.head { display: none; }
      }

      .dcell {
        flex: 1 1 100%;
        padding: 0 0 0.5rem;
        border-block-end: 1px solid var(--clr-base-3);

        &:last-child {
          border-block-end: none;
          padding-block-end: 0;
          justify-content: flex-start;
        }

        &[data-label]::before {
          content: attr(data-label);
          display: block;
          font-weight: 600;
          color: var(--clr-contrast-3);
          font-size: 0.75rem;
          margin-block-end: 0.125rem;
        }
      }
    }
  }

  .name { font-weight: 500; }

  .failed {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--clr-danger-contrast);
  }
</style>
