<script lang="ts">
  import { Trash2 } from "@lucide/svelte";
  import { goto, invalidateAll } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { deleteExpense, updateExpense } from "$lib/remote/expenses.remote";
  import { SplitMode } from "../../../../../../generated/prisma/enums.js";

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
    <fieldset class="fieldset bg-base-200 border-base-300 border p-4">
      {#each updateExpense.fields.allIssues()! as issue, index (index)}
        <p class="issue">{issue.message}</p>
      {/each}

      <label class="label" for="name"
        >Name <span class="text-red-400">*</span>
        {#each updateExpense.fields.name.issues()! as issue, index (index)}
          <p class="issue">{issue.message}</p>
        {/each}
      </label>
      <input
        class="input"
        id="name"
        {...updateExpense.fields.name.as("text")}
        placeholder="E.g. Drinks"
        value={expense.name}
        required />

      <label class="label" for="amount"
        >Amount <span class="text-red-400">*</span>
        {#each updateExpense.fields.amount.issues()! as issue, index (index)}
          <p class="issue">{issue.message}</p>
        {/each}
      </label>
      <input
        class="input"
        id="amount"
        {...updateExpense.fields.amount.as("number")}
        placeholder="1.00"
        min="0"
        max="999999.99"
        step="0.01"
        value={expense.amount}
        required />

      <label class="label" for="expenseDate"
        >Expense date <span class="text-red-400">*</span>
        {#each updateExpense.fields.expenseDate.issues()! as issue, index (index)}
          <p class="issue">{issue.message}</p>
        {/each}
      </label>
      <input
        class="input"
        id="expenseDate"
        {...updateExpense.fields.expenseDate.as("date")}
        value={expense.expenseDate.toISOString().slice(0, 10)}
        required />

      <label class="label" for="paidBy"
        >Paid by <span class="text-red-400">*</span>
        {#each updateExpense.fields.paidBy.issues()! as issue, index (index)}
          <p class="issue">{issue.message}</p>
        {/each}
      </label>
      <select {...updateExpense.fields.paidBy.as("select")} id="paidBy" required>
        {#each participants as participant (participant.id)}
          <option value={participant.id} selected={participant.id === expense.paidById}
            >{participant.name}</option>
        {/each}
      </select>

      <label class="label" for="isReimbursement"
        >isReimbursement <span class="text-red-400">*</span>
        {#each updateExpense.fields.isReimbursement.issues()! as issue, index (index)}
          <p class="issue">{issue.message}</p>
        {/each}
      </label>
      <input {...updateExpense.fields.isReimbursement.as("checkbox")} id="isReimbursement" />

      <label class="label" for="splitMode"
        >Split mode <span class="text-red-400">*</span>
        {#each updateExpense.fields.isReimbursement.issues()! as issue, index (index)}
          <p class="issue">{issue.message}</p>
        {/each}
      </label>
      <select {...updateExpense.fields.splitMode.as("select")} id="paidBy" required>
        {#each Object.values(SplitMode) as splitMode (splitMode)}
          <option value={splitMode}>{splitMode}</option>
        {/each}
      </select>

      <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-md border p-4">
        {#each participants as participant, index (participant.id)}
          <div>
            <input
              id="split-participant-{participant.id}"
              {...updateExpense.fields.splitParticipantIds[index].as("text")}
              value={participant.id}
              checked={currentParticipants.includes(participant.id)} />
            <label for="split-participant-{participant.id}">{participant.name}</label>
            <input
              {...updateExpense.fields.splitParticipantShare[index].as("number")}
              class="input"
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
