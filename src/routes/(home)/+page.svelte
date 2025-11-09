<script lang="ts">
  import { browser } from "$app/environment";
  import { resolve } from "$app/paths";
  import { m } from "$lib/paraglide/messages";
  import { countGroup, getGroupsName } from "$lib/remote/groups.remote";
  import { countUsers } from "$lib/remote/users.remote";
  import { MyGroups } from "$lib/store/my-groups.svelte";
  import { SvelteSet } from "svelte/reactivity";
  import Features from "./Features.svelte";

  let myGroupsIds = new SvelteSet<string>();
  if (browser) {
    myGroupsIds = MyGroups.get();
  }
</script>

<svelte:head>
  <title>BonsComptes</title>
  <meta name="description" content="BonsComptes" />
</svelte:head>

<div class="title py-10">
  <h1>
    Parce que les <span class="text-primary text-2xl">Bons Comptes</span>, font les bons amis.
  </h1>
</div>

<section>
  <p>Partagez vos dépenses avec vos amis, votre coloc et votre famille.</p>
  <div class="flex gap-3">
    <svelte:boundary>
      {#snippet pending()}
        <div class="skeleton card bg-base-100 card-border border-base-300 w-full p-4"></div>
      {/snippet}

      {#each await getGroupsName(Array.from(myGroupsIds)) as group (group.id)}
        <a href={resolve("/groups/[groupId=nanoid]", { groupId: group.id })}>
          <div class="card bg-base-100 card-border border-base-300 w-full p-4">
            {group.name}
          </div>
        </a>
      {/each}
    </svelte:boundary>
  </div>
  <button class="btn btn-md btn-primary my-4"
    ><a href={resolve("/groups/create")}>{m.btn_create_group()}</a></button>

  <p>Currently used by {await countGroup()} groups and {await countUsers()} users</p>
</section>

<Features />

<style>
  .title,
  section {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    flex: 0.6;
  }
</style>
