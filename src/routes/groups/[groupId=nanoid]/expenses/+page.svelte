<script lang="ts">
  import { browser } from "$app/environment";
  import { getLocale } from "$lib/paraglide/runtime.js";
  import { MyGroups } from "$lib/store/my-groups.svelte.js";

  const { data } = $props();

  const { group } = data;

  // const expensesGroupByDate = group.expenses.map(expense => ({
  //   id: expense.id,
  //   name: expense.name,
  //   amount: expense.amount,
  //   expenseDate: expense.expenseDate.toDateString()
  // }))
  // logger.info(expensesGroupByDate)

  if (browser) {
    // MyGroups.setGroupUserId(group.id, group.participants[0].id)
    MyGroups.add(group.id);
  }
</script>

<svelte:head>
  <title>Group Name expenses</title>
</svelte:head>

<div>
  <ol>
    {#each group.expenses as expense (expense.id)}
      <li>
        <a href="/groups/{group.id}/expenses/{expense.id}/edit"
          >{expense.name} - {expense.amount}
          {expense.expenseDate.toLocaleDateString(getLocale(), { dateStyle: "full" })}</a>
      </li>
    {/each}
  </ol>

  <!-- {#each Object.entries(groupMock.expenses) as [date, expenses] (date)}
    <div class="container my-4">
      <h2 class="date">{new Date(date).toLocaleDateString(getLocale(), { dateStyle: "full" })}</h2>
      {#each expenses as expense (expense.id)}
        <div>
          {expense.name} - {expense.amount}
          Payé par .. pour .., .. Votre solde ... (... - ...)
        </div>
      {/each}
    </div>
  {/each} -->

  <button class="btn btn-primary"
    ><a href="/groups/{group.id}/expenses/create">Add expense</a></button>
</div>

<style>
  /* .date {
    text-transform: capitalize;
  } */
</style>
