<script lang="ts">
  import { Trash2 } from "@lucide/svelte";
  import { goto, invalidateAll } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { m } from "$lib/paraglide/messages.js";
  import { deleteExpense, updateExpense } from "$lib/remote/expenses.remote";
  import { onMount } from "svelte";
  import { SplitMode } from "../../../../../../generated/prisma/enums.js";

  const { data } = $props();
  const expense = data.expense;
  const participants = expense.group.participants;

  async function onClickDelete() {
    const result = await deleteExpense(data.expenseId);
    if (result.success) {
      goto(resolve("/groups/[groupId=nanoid]", { groupId: data.groupId }));
    } else {
      invalidateAll();
    }
  }

  onMount(() => {
    updateExpense.fields.isReimbursement.set(expense.isReimbursement);
    updateExpense.fields.paidBy.set(expense.paidById);
    updateExpense.fields.splitMode.set(expense.splitMode);
    updateExpense.fields.participants.set(
      participants.map((p) => {
        const participantSplit = expense.expenseSplits.find((s) => s.participantId === p.id);

        return {
          id: p.id,
          checked: !!participantSplit,
          share: participantSplit ? participantSplit.participantAmount / 100 : 0
        };
      })
    );
  });
</script>

<svelte:head>
  <title>Group Name expenses edit</title>
</svelte:head>

<h2>Edit expense : {expense.name}</h2>

<div class="rounded-box mx-auto w-fit">
  <form {...updateExpense} oninput={() => updateExpense.validate()}>
    <fieldset class="fieldset bg-base-200 border-base-300 border p-4">
      {#each updateExpense.fields.allIssues()! as issue, index (index)}
        <p class="issue">{issue.message}</p>
      {/each}

      <label class="label" for="name"
        >{m.name()}<span class="text-red-400">*</span>
        {#each updateExpense.fields.name.issues()! as issue, index (index)}
          <p class="issue">{issue.message}</p>
        {/each}
      </label>
      <input
        class="input w-auto"
        type="text"
        id="name"
        {...updateExpense.fields.name.as("text")}
        placeholder="E.g. Drinks"
        value={expense.name}
        required />

      <label class="label" for="amount"
        >{m.form_amount()}<span class="text-red-400">*</span>
        {#each updateExpense.fields.amount.issues()! as issue, index (index)}
          <p class="issue">{issue.message}</p>
        {/each}
      </label>
      <input
        class="input w-auto"
        id="amount"
        {...updateExpense.fields.amount.as("number")}
        placeholder="1.00"
        value={expense.amount}
        min="0"
        max="999999.99"
        step="0.01"
        required />

      <div class="w-fit">
        <label class="label" for="paidBy"
          >{m.form_paidBy()}<span class="text-red-400">*</span>
          {#each updateExpense.fields.paidBy.issues()! as issue, index (index)}
            <p class="issue">{issue.message}</p>
          {/each}
        </label>
        <select
          class="select w-auto"
          {...updateExpense.fields.paidBy.as("select")}
          id="paidBy"
          required>
          {#each participants as participant (participant.id)}
            <option value={participant.id} selected={participant.id === expense.paidById}
              >{participant.name}</option>
          {/each}
        </select>
        <label class="label" for="expenseDate"
          >{m.date()}<span class="text-red-400">*</span>
          {#each updateExpense.fields.expenseDate.issues()! as issue, index (index)}
            <p class="issue">{issue.message}</p>
          {/each}
        </label>
        <input
          class="input w-auto"
          id="expenseDate"
          {...updateExpense.fields.expenseDate.as("date")}
          value={expense.expenseDate.toISOString().slice(0, 10)}
          required />
      </div>

      <label class="label" for="isReimbursement"
        >isReimbursement<span class="text-red-400">*</span>
        {#each updateExpense.fields.isReimbursement.issues()! as issue, index (index)}
          <p class="issue">{issue.message}</p>
        {/each}
      </label>
      <input id="isReimbursement" {...updateExpense.fields.isReimbursement.as("checkbox")} />

      <div>
        <label class="label" for="splitMode"
          >{m.form_split()}<span class="text-red-400">*</span>
          {#each updateExpense.fields.isReimbursement.issues()! as issue, index (index)}
            <p class="issue">{issue.message}</p>
          {/each}
        </label>
        <select
          class="select w-auto"
          {...updateExpense.fields.splitMode.as("select")}
          id="splitMode">
          <option value={SplitMode.EVENLY}>{m.form_evenly()}</option>
          <option value={SplitMode.BY_AMOUNT}>{m.form_byAmount()}</option>
          <option value={SplitMode.BY_PERCENTAGE}>{m.form_byPercentage()}</option>
          <option value={SplitMode.BY_SHARES}>{m.form_byShares()}</option>
        </select>
      </div>

      <fieldset class="fieldset bg-base-200 border-base-300 rounded-box border p-4">
        {#each updateExpense.fields.participants.value() as participant, index (participant.id)}
          <div class="grid grid-cols-2">
            <div>
              <!-- <input
                type="checkbox"
                id="split-participant-{participant.id}"
                name="split-participant-ids"
                checked={formData.participants.find((p) => p.id === participant.id)?.checked}
                onchange={(ev) => toggleParticipant(ev, participant.id)} /> -->
              <input
                {...updateExpense.fields.participants[index].id.as("hidden", participant.id)} />
              <input
                id="split-participant-{participant.id}"
                {...updateExpense.fields.participants[index].checked.as("checkbox")} />
              <!-- name="split-participant-ids" -->
              <!-- checked={formData.participants.find((p) => p.id === participant.id)?.checked} -->
              <!-- onchange={(ev) => toggleParticipant(ev, participant.id)} -->
              <label for="split-participant-{participant.id}"
                >{participants.find((p) => p.id === participant.id)?.name}</label>
            </div>
            {#if updateExpense.fields.splitMode.value() != SplitMode.EVENLY}
              <input
                class="input"
                placeholder="1.00"
                step="0.01"
                {...updateExpense.fields.participants[index].share.as("number")} />
              <!-- min="0" -->
              <!-- max="999999.99" -->
              <!-- oninput={(ev) => onChangeParticipantShare(ev, participant.id)} -->
            {/if}
          </div>
        {/each}
      </fieldset>

      <!-- <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-md border p-4">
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
      </fieldset> -->

      <button class="btn btn-primary w-fit">{m.form_updateExpense()}</button>
    </fieldset>
  </form>
  <button onclick={onClickDelete} class="btn btn-primary w-fit"
    ><Trash2 />{m.form_deleteExpense()}</button>
</div>
