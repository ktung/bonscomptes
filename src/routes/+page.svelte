<script lang="ts">
  import { mockMyGroups } from "$lib/mocks/mocks";
  import Features from "./Features.svelte";

  const myGroups = $state(mockMyGroups);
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
    {#each myGroups as group (group.id)}
      <a href="/groups/{group.id}">
        <div class="card bg-base-100 card-border border-base-300 w-full p-4">
          {group.name}
        </div>
      </a>
    {/each}
  </div>
  <button class="btn btn-md btn-primary my-4"
    ><a href="/groups/create">Create a new group</a></button>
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
