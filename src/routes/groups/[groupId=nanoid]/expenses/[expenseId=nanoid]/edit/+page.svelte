<script lang="ts">
  import { Trash2 } from "@lucide/svelte";
  import { goto, invalidateAll } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { deleteExpense, updateExpense } from "$lib/remote/expenses.remote";

  const { data } = $props();
  const expense = data.expense;
  const participants = expense.group.participants;
  const currentParticipants = expense.expenseSplits.map((split) => split.participantId);

  async function onClickDelete() {
    const result = await deleteExpense(data.expenseId);
    if (result.success) {
      goto(resolve("/groups/[groupId=nanoid]", { groupId: data.groupId }));
    } else {
      invalidateAll();
    }
  }
</script>

<svelte:head>
  <title>Group Name expenses edit</title>
</svelte:head>

<h2>Edit expense : {expense.name}</h2>

<div class="rounded-box mx-auto w-md">
  <form {...updateExpense} oninput={() => updateExpense.validate()}>
    <input type="hidden" name="expenseId" value={expense.id} />
    <fieldset class="fieldset bg-base-200 border-base-300 border p-4">
      <label class="label" for="name"
        >Name <span class="text-red-400">*</span>
        {#if updateExpense.issues?.name}
          {#each updateExpense.issues?.name as issue (issue.name)}
            <p class="issue">{issue.message}</p>
          {/each}
        {/if}</label>
      <input
        class="input"
        type="text"
        id="name"
        name={updateExpense.field("name")}
        placeholder="E.g. Drinks"
        value={expense.name}
        aria-invalid={!!updateExpense.issues?.name}
        required />
      <label class="label" for="amount">Amount <span class="text-red-400">*</span></label>
      <input
        class="input"
        type="number"
        id="amount"
        name={updateExpense.field("amount")}
        placeholder="1.00"
        min="0"
        max="999999.99"
        step="0.01"
        value={expense.amount}
        required />
      <label class="label" for="date">Date <span class="text-red-400">*</span></label>
      <input
        class="input"
        type="date"
        id="date"
        name={updateExpense.field("expenseDate")}
        value={expense.expenseDate.toISOString().slice(0, 10)}
        required />
      <label class="label" for="paidBy">Paid By <span class="text-red-400">*</span></label>
      <select name={updateExpense.field("paidBy")} id="paidBy" required>
        {#each participants as participant (participant.id)}
          <option value={participant.id} selected={participant.id === expense.paidById}
            >{participant.name}</option>
        {/each}
      </select>

      <label class="label" for="isReimbursement"
        >isReimbursement <span class="text-red-400">*</span></label>
      <input type="checkbox" name={updateExpense.field("isReimbursement")} id="isReimbursement" />

      <label class="label" for="splitMode">Split mode <span class="text-red-400">*</span></label>
      <select name={updateExpense.field("splitMode")} id="splitMode">
        <option value="EVENLY">EVENLY</option>
        <option value="BY_AMOUNT">BY_AMOUNT</option>
        <option value="BY_PERCENTAGE">BY_PERCENTAGE</option>
        <option value="BY_SHARES">BY_SHARES</option>
      </select>

      <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-md border p-4">
        {#each participants as participant (participant.id)}
          <div>
            <input
              type="checkbox"
              id="split-participant-{participant.id}"
              name={updateExpense.field("splitParticipantIds[]")}
              value={participant.id}
              checked={currentParticipants.includes(participant.id)} />
            <label for="split-participant-{participant.id}">{participant.name}</label>
            <input
              type="number"
              class="input"
              name={updateExpense.field("splitParticipantShare[]")}
              placeholder="1.00"
              min="0"
              max="999999.99"
              step="0.01" />
          </div>
        {/each}
      </fieldset>

      <button class="btn btn-primary w-fit">Update expense</button>
    </fieldset>
  </form>
  <button onclick={onClickDelete} class="btn btn-primary w-fit"><Trash2 /> Delete expense</button>
</div>
