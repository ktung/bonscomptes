<script lang="ts">
  // const { data } = $props();

  // let formData = {
  //   paidBy: "Y8D2BDvjZOQiSMib2z_6l"
  // };

  // const group = data.group;

  // async function onSubmit(e: SubmitEvent) {
  //   e.preventDefault();
  //   await client.expenses.create({
  //     name: formData.name,
  //     amount: formData.amount,
  //     expenseDate: new Date(),
  //     groupId: group.id,
  //     paidBy: formData.paidBy
  //   });

  //   goto(`/groups/${group.id}`);
  // }
</script>

<svelte:head>
  <title>Add an expense</title>
</svelte:head>

<div>
  <!-- <h1>{group.name}</h1>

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
  </form> -->
  <form>
    <!-- <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-xs border p-4">
        </fieldset> -->
    <label class="label" for="name">Name <span class="text-error">*</span></label>
    <input class="input" type="text" id="name" name="name" placeholder="E.g. Drinks" required />

    <label class="label" for="amount">Amount <span class="text-error">*</span></label>
    <input
      class="input"
      type="number"
      id="amount"
      name="amount"
      placeholder="1.00"
      min="0"
      max="999999.99"
      step="0.01"
      required />

    <label class="label" for="paidBy">Paid By <span class="text-error">*</span></label>
    <select id="paidBy" required>
      <option selected>Toto (me)</option>
    </select>
    <label class="label" for="date">Date <span class="text-error">*</span></label>
    <input class="input" type="date" id="date" name="date" value="2025-08-09" required />

    <button class="btn btn-primary">Add</button>
  </form>
</div>
