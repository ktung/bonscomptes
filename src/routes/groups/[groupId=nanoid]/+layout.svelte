<script lang="ts">
  import { Download } from "@lucide/svelte";
  import { browser } from "$app/environment";
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import CopiableText from "$lib/components/copiable-text.svelte";
  import DeletionAlert from "$lib/components/deletion-alert.svelte";
  import UserSelector from "$lib/components/user-selector.svelte";
  import { m } from "$lib/paraglide/messages.js";
  import { MyGroups } from "$lib/store/my-groups.svelte";

  const { data, children } = $props();

  const { group } = data;

  if (browser) {
    MyGroups.add(group.id);
  }
  let activeUser = browser ? MyGroups.getGroupUserId(group.id) : null;
</script>

<div class="mx-auto w-fit">
  <section class="w-fit">
    <DeletionAlert deletionDate={group.deletionDate} />

    <h1>{group.name}</h1>
    <div>
      <CopiableText text="{page.url.origin}/groups/{group.id}" />
      <div class="inline-block align-middle">
        <a href={resolve("/groups/[groupId=nanoid]/export/csv", { groupId: group.id })}
          ><Download /></a>
      </div>
    </div>
  </section>

  {#if !activeUser && page.url.pathname !== resolve( "/groups/[groupId=nanoid]/settings", { groupId: group.id } )}
    <UserSelector groupId={group.id} />
  {/if}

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
