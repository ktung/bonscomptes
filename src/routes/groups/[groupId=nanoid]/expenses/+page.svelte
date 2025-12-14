<script lang="ts">
  import { resolve } from "$app/paths";
  import { m } from "$lib/paraglide/messages.js";
  import { getLocale } from "$lib/paraglide/runtime.js";

  const { data } = $props();

  const { group } = data;
</script>

<svelte:head>
  <title>{group.name} {m.expenses()}</title>
</svelte:head>

<div>
  <ol>
    {#each group.expenses as expense (expense.id)}
      <li>
        <a
          href={resolve("/groups/[groupId=nanoid]/expenses/[expenseId=nanoid]/edit", {
            groupId: group.id,
            expenseId: expense.id
          })}
          >{expense.name} - {expense.amount}
          {expense.expenseDate.toLocaleDateString(getLocale(), { dateStyle: "full" })}</a>
      </li>
    {/each}
  </ol>

  <button class="btn btn-primary"
    ><a href={resolve("/groups/[groupId=nanoid]/expenses/create", { groupId: group.id })}
      >{m.addExpense()}</a
    ></button>
</div>

<style>
</style>
