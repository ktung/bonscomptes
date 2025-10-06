<script lang="ts">
  const { data } = $props();
  const group = data.group;

  const today = new Date().toISOString().split("T")[0];
</script>

<svelte:head>
  <title>Add an expense</title>
</svelte:head>

<div class="rounded-box mx-auto w-md">
  <h1>{group.name}</h1>
  <form method="POST">
    <fieldset class="fieldset bg-base-200 border-base-300 border p-4">
      <label class="label" for="name">Name <span class="text-red-400">*</span></label>
      <input class="input" type="text" id="name" name="name" placeholder="E.g. Drinks" required />
      <label class="label" for="amount">Amount <span class="text-red-400">*</span></label>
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
      <label class="label" for="date">Date <span class="text-red-400">*</span></label>
      <input class="input" type="date" id="date" name="expenseDate" value={today} required />
      <label class="label" for="paidBy">Paid By <span class="text-red-400">*</span></label>
      <select name="paidBy" id="paidBy" required>
        {#each group.participants as participant (participant.id)}
          <option value={participant.id}>{participant.name}</option>
        {/each}
      </select>

      <label class="label" for="isReimbursement"
        >isReimbursement <span class="text-red-400">*</span></label>
      <input type="checkbox" name="isReimbursement" id="isReimbursement" value="true" />

      <label class="label" for="splitMode">Split mode <span class="text-red-400">*</span></label>
      <select name="splitMode" id="splitMode">
        <option>EVENLY</option>
        <option>BY_AMOUNT</option>
        <option>BY_PERCENTAGE</option>
        <option>BY_SHARES</option>
      </select>

      <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-md border p-4">
        {#each group.participants as participant (participant.id)}
          <div>
            <input
              type="checkbox"
              id="split-participant-{participant.id}"
              name="split-participant-ids"
              value={participant.id}
              checked />
            <label for="split-participant-{participant.id}">{participant.name}</label>
            <input
              type="number"
              class="input"
              name="splitParticipantShare"
              placeholder="1.00"
              min="0"
              max="999999.99"
              step="0.01" />
          </div>
        {/each}
      </fieldset>

      <button class="btn btn-primary w-fit">Add expense</button>
    </fieldset>
  </form>
</div>
