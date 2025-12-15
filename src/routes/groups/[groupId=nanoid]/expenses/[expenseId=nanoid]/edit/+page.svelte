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

  let transferedTo = $state("");

  async function onClickDelete() {
    const result = await deleteExpense(data.expenseId);
    if (result.success) {
      goto(resolve("/groups/[groupId=nanoid]", { groupId: data.groupId }));
    } else {
      invalidateAll();
    }
  }

  onMount(() => {
    updateExpense.fields.name.set(expense.name);
    updateExpense.fields.amount.set(expense.amount);
    updateExpense.fields.isReimbursement.set(expense.isReimbursement ? "true" : "false");
    updateExpense.fields.paidBy.set(expense.paidById);
    updateExpense.fields.splitMode.set(expense.splitMode);
    updateExpense.fields.expenseDate.set(expense.expenseDate.toISOString().slice(0, 10));
    updateExpense.fields.participants.set(
      participants.map((p) => {
        const participantSplit = expense.expenseSplits.find((s) => s.participantId === p.id);

        return {
          id: p.id,
          checked: !!participantSplit,
          share: participantSplit ? participantSplit.participantShare / 100 : 0
        };
      })
    );

    if (expense.isReimbursement) {
      transferedTo =
        expense.expenseSplits.find((s) => s.participantId !== expense.paidById)?.participantId ??
        "";
    }
  });

  function updateTransferParticipants() {
    updateExpense.fields.participants.set(
      participants.map((p) => {
        return {
          id: p.id,
          checked: p.id === updateExpense.fields.paidBy.value() || p.id === transferedTo,
          share: 0
        };
      })
    );
  }
</script>

<svelte:head>
  <title>Group Name expenses edit</title>
</svelte:head>

<h2>Edit expense : {expense.name}</h2>

<div class="rounded-box mx-auto w-fit">
  <form {...updateExpense} oninput={() => updateExpense.validate()}>
    <fieldset class="fieldset bg-base-200 border-base-300 border p-4">
      <div class="join join-vertical lg:join-horizontal">
        <input
          class="join-item btn"
          {...updateExpense.fields.isReimbursement.as("radio", "false")}
          aria-label={m.expenses()} />
        <input
          class="join-item btn"
          {...updateExpense.fields.isReimbursement.as("radio", "true")}
          onclick={() => updateExpense.fields.splitMode.set(SplitMode.BY_AMOUNT)}
          aria-label={m.transfer()} />
      </div>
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
          onchange={updateTransferParticipants}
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
          required />
      </div>

      <fieldset
        class="fieldset bg-base-200 border-base-300 rounded-box border p-4"
        class:hidden={updateExpense.fields.isReimbursement.value() === "true"}>
        <label class="label" for="splitMode"
          >{m.form_split()}<span class="text-red-400">*</span>
          {#each updateExpense.fields.splitMode.issues()! as issue, index (index)}
            <p class="issue">{issue.message}</p>
          {/each}
        </label>
        <select
          class="select w-auto"
          id="splitMode"
          {...updateExpense.fields.splitMode.as("select")}>
          <option value={SplitMode.EVENLY}>{m.form_evenly()}</option>
          <option value={SplitMode.BY_AMOUNT}>{m.form_byAmount()}</option>
          <option value={SplitMode.BY_PERCENTAGE}>{m.form_byPercentage()}</option>
          <option value={SplitMode.BY_SHARES}>{m.form_byShares()}</option>
        </select>

        {#each updateExpense.fields.participants.issues()! as issue, index (index)}
          <p class="issue">{issue.message}</p>
        {/each}
        {#each updateExpense.fields.participants.value() as participant, index (participant.id)}
          <div class="grid grid-cols-2">
            <div>
              <input
                {...updateExpense.fields.participants[index].id.as("hidden", participant.id)} />
              <input
                id="split-participant-{participant.id}"
                {...updateExpense.fields.participants[index].checked.as("checkbox")} />
              <label for="split-participant-{participant.id}"
                >{participants.find((p) => p.id === participant.id)?.name}</label>
            </div>
            {#if updateExpense.fields.splitMode.value() !== SplitMode.EVENLY}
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
      {#if updateExpense.fields.isReimbursement.value() === "true"}
        <label class="label" for="participants"
          >{m.transferredTo()}<span class="text-red-400">*</span></label>
        <select
          class="select w-auto"
          id="participants"
          bind:value={transferedTo}
          onchange={updateTransferParticipants}>
          {#each updateExpense.fields.participants.value() as participant (participant.id)}
            {#if participant.id !== updateExpense.fields.paidBy.value()}
              <option value={participant.id}
                >{participants.find((p) => p.id === participant.id)?.name}</option>
            {/if}
          {/each}
        </select>
      {/if}

      <button class="btn btn-primary w-fit">{m.form_updateExpense()}</button>
    </fieldset>
  </form>
  <button onclick={onClickDelete} class="btn btn-primary w-fit"
    ><Trash2 />{m.form_deleteExpense()}</button>
</div>
