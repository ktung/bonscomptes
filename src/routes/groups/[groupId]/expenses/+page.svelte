<script lang="ts">
  import { dev } from "$app/environment";
  import { page } from "$app/state";
  import CopiableText from "$lib/components/copiable-text.svelte";
  import { getLocale } from "$lib/paraglide/runtime.js";

  const { data } = $props();

  const group = data.group;
</script>

<svelte:head>
  <title>Group Name expenses</title>
</svelte:head>

<div class="mx-auto w-fit">
  <section>
    <h1>{group.name}</h1>
    <CopiableText text="{page.url.origin}/groups/{group.id}" />
  </section>

  <ul class="menu menu-horizontal bg-base-200 rounded-box">
    <li><a href="/groups/{group.id}/" class="menu-active">Expenses</a></li>
    <li><a href="/groups/{group.id}/balances">Balances</a></li>
    {#if dev}
      <li><a href="/groups/{group.id}/settings">Settings</a></li>
    {/if}
  </ul>

  {#each Object.entries(group.expenses) as [date, expenses] (date)}
    <div class="container my-4">
      <h2 class="date">{new Date(date).toLocaleDateString(getLocale(), { dateStyle: "full" })}</h2>
      {#each expenses as expense (expense.id)}
        <div>
          {expense.name} - {expense.amount}
          Payé par .. pour .., .. Votre solde ... (... - ...)
        </div>
      {/each}
    </div>
  {/each}

  <button class="btn btn-primary"
    ><a href="/groups/{group.id}/expenses/create">Add expense</a></button>
</div>

<style>
  .date {
    text-transform: capitalize;
  }
</style>
