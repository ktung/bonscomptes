<script lang="ts">
  import { m } from "$lib/paraglide/messages.js";

  const { data } = $props();
  const group = data.group;

  const today = new Date().toISOString().split("T")[0];
</script>

<svelte:head>
  <title>{m.addExpense()}</title>
</svelte:head>

<div class="rounded-box mx-auto w-fit">
  <h1 class="w-fit">{group.name}</h1>

  <form method="POST">
    <fieldset class="fieldset bg-base-200 border-base-300 border p-4">
      <label class="label" for="name">{m.name()}<span class="text-red-400">*</span></label>
      <input
        class="input w-auto"
        type="text"
        id="name"
        name="name"
        placeholder="E.g. Drinks"
        required />
      <label class="label" for="amount">{m.form_amount()}<span class="text-red-400">*</span></label>
      <input
        class="input w-auto"
        type="number"
        id="amount"
        name="amount"
        placeholder="1.00"
        min="0"
        max="999999.99"
        step="0.01"
        required />

      <div class="w-fit">
        <label class="label" for="paidBy"
          >{m.form_paidBy()}<span class="text-red-400">*</span></label>
        <select class="select w-auto" name="paidBy" id="paidBy" required>
          {#each group.participants as participant (participant.id)}
            <option value={participant.id}>{participant.name}</option>
          {/each}
        </select>
        <label class="label" for="date">{m.date()}<span class="text-red-400">*</span></label>
        <input
          class="input w-auto"
          type="date"
          id="date"
          name="expenseDate"
          value={today}
          required />
      </div>

      <label class="label" for="isReimbursement"
        >isReimbursement<span class="text-red-400">*</span></label>
      <input type="checkbox" name="isReimbursement" id="isReimbursement" value="true" />

      <div>
        <label class="label" for="splitMode"
          >{m.form_split()}<span class="text-red-400">*</span></label>
        <select class="select w-auto" name="splitMode" id="splitMode">
          <option value="EVENLY">{m.form_evenly()}</option>
          <option value="BY_AMOUNT">{m.form_byAmount()}</option>
          <option value="BY_PERCENTAGE">{m.form_byPercentage()}</option>
          <option value="BY_SHARES">{m.form_byShares()}</option>
        </select>
      </div>

      <fieldset class="fieldset bg-base-200 border-base-300 rounded-box border p-4">
        {#each group.participants as participant (participant.id)}
          <div class="grid grid-cols-2">
            <div>
              <input
                type="checkbox"
                id="split-participant-{participant.id}"
                name="split-participant-ids"
                value={participant.id}
                checked />
              <label for="split-participant-{participant.id}">{participant.name}</label>
            </div>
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

      <button class="btn btn-primary">{m.form_addExpense()}</button>
    </fieldset>
  </form>
</div>
