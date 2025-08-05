<script lang="ts">
  const { data } = $props();

  const group = data.group;
</script>

<h1>{group.name}</h1>

<ul>
  {#each group.participants as participant (participant.id)}
    <li>{participant.id} - {participant.name}</li>
  {/each}
</ul>

<ul>
  {#each group.expenses as expense (expense.id)}
    <li>{expense.name} - {expense.amount}</li>
  {/each}
</ul>

<a href="/groups/{group.id}/expenses/create">Add expense</a>
