<script lang="ts">
  import { page } from "$app/state";
  import CopiableText from "$lib/components/copiable-text.svelte";

  const { data } = $props();

  const group = data.group;
  const balances = data.balances;
</script>

<svelte:head>
  <title>Group Name balances</title>
</svelte:head>

<div class="mx-auto w-fit">
  <section>
    <h1>{group.name}</h1>
    <CopiableText text="{page.url.origin}/groups/{group.id}" />
  </section>

  <section>You are owed 200.20</section>

  <section>
    <h2>Balances</h2>
    {#each balances as balance (balance.id)}
      <div>
        {balance.user}
        <span class={balance.balance > 0 ? "text-success" : "text-error"}>{balance.balance}</span>
      </div>
    {/each}
  </section>

  <section>
    <h2>Rembrousements suggérés</h2>
    <div>aa doit à toto (me) 250 : Mark as paid</div>
    <div>totbbo doit à toto (me) 250 : Mark as paid</div>
  </section>
</div>
