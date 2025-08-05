<script lang="ts">
  import { goto } from "$app/navigation";
  import { client } from "$lib/orpc";

  const { data } = $props();

  let formData = {
    paidBy: "Y8D2BDvjZOQiSMib2z_6l"
  };

  const group = data.group;

  async function onSubmit(e: SubmitEvent) {
    e.preventDefault();
    await client.expenses.create({
      name: formData.name,
      amount: formData.amount,
      expenseDate: new Date(),
      groupId: group.id,
      paidBy: formData.paidBy
    });

    goto(`/groups/${group.id}`);
  }
</script>

<h1>{group.name}</h1>

<form onsubmit={onSubmit}>
  <input type="text" name="name" placeholder="Name" bind:value={formData.name} />
  <input
    type="number"
    name="amount"
    placeholder="1.00"
    min="0"
    max="999999.99"
    step="0.01"
    bind:value={formData.amount} />
  <input type="text" name="paidBy" bind:value={formData.paidBy} />
  <button>Save</button>
</form>
