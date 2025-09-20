<script lang="ts">
  import { resolve } from "$app/paths";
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
        href={resolve("/groups/[groupId=nanoid]/expenses", { groupId: group.id })}
        class:menu-active={page.url.pathname === `/groups/${group.id}/expenses`}>{m.expenses()}</a>
    </li>
    <li>
      <a
        href={resolve("/groups/[groupId=nanoid]/balances", { groupId: group.id })}
        class:menu-active={page.url.pathname === `/groups/${group.id}/balances`}>{m.balance()}</a>
    </li>
    <li>
      <a
        href={resolve("/groups/[groupId=nanoid]/settings", { groupId: group.id })}
        class:menu-active={page.url.pathname === `/groups/${group.id}/settings`}>{m.settings()}</a>
    </li>
  </ul>

  {@render children()}
</div>
