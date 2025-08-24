<script lang="ts">
  import { dev } from "$app/environment";
  import { page } from "$app/state";
  import CopiableText from "$lib/components/copiable-text.svelte";
  import { m } from "$lib/paraglide/messages.js";

  const { data, children } = $props();

  const { group } = data;
</script>

<div class="mx-auto w-fit">
  <section>
    <h1>{group.name}</h1>
    <CopiableText text="{page.url.origin}/groups/{group.id}" />
  </section>

  <ul class="menu menu-horizontal bg-base-200 rounded-box">
    <li>
      <a
        href="/groups/{group.id}/expenses"
        class:menu-active={page.url.pathname === `/groups/${group.id}/expenses`}>{m.expenses()}</a>
    </li>
    <li>
      <a
        href="/groups/{group.id}/balances"
        class:menu-active={page.url.pathname === `/groups/${group.id}/balances`}>{m.balance()}</a>
    </li>
    {#if dev}
      <li>
        <a
          href="/groups/{group.id}/settings"
          class:menu-active={page.url.pathname === `/groups/${group.id}/settings`}
          >{m.settings()}</a>
      </li>
    {/if}
  </ul>

  {@render children()}
</div>
