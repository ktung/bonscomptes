<script lang="ts">
  import { m } from "$lib/paraglide/messages.js";
  import { createExpense } from "$lib/remote/expenses.remote.js";
  import { onMount } from "svelte";
  import { SplitMode } from "../../../../../generated/prisma/enums.js";

  const { data } = $props();
  const group = data.group;
  const participants = group.participants;

  let transferedTo = $state("");

  onMount(() => {
    createExpense.fields.isReimbursement.set("false");
    createExpense.fields.paidBy.set(participants[0].id);
    createExpense.fields.splitMode.set(SplitMode.EVENLY);
    createExpense.fields.expenseDate.set(new Date().toISOString().split("T")[0]);
    createExpense.fields.participants.set(
      participants.map((p) => {
        return {
          id: p.id,
          checked: true,
          share: 1
        };
      })
    );
  });

  function updateTransferParticipants() {
    createExpense.fields.participants.set(
      participants.map((p) => {
        return {
          id: p.id,
          checked: p.id === createExpense.fields.paidBy.value() || p.id === transferedTo,
          share: 0
        };
      })
    );
  }
</script>

<svelte:head>
  <title>{m.addExpense()}</title>
</svelte:head>

<div class="rounded-box mx-auto w-fit">
  <h1 class="w-fit">{group.name}</h1>

  <form {...createExpense} oninput={() => createExpense.validate()}>
    <fieldset class="fieldset bg-base-200 border-base-300 border p-4">
      <div class="join join-vertical lg:join-horizontal">
        <input
          class="join-item btn"
          {...createExpense.fields.isReimbursement.as("radio", "false")}
          aria-label={m.expenses()} />
        <input
          class="join-item btn"
          {...createExpense.fields.isReimbursement.as("radio", "true")}
          onclick={() => createExpense.fields.splitMode.set(SplitMode.BY_AMOUNT)}
          aria-label={m.transfer()} />
      </div>
      {#each createExpense.fields.allIssues()! as issue, index (index)}
        <p class="issue">{issue.message}</p>
      {/each}

      <label class="label" for="name"
        >{m.name()}<span class="text-red-400">*</span>
        {#each createExpense.fields.name.issues()! as issue, index (index)}
          <p class="issue">{issue.message}</p>
        {/each}
      </label>
      <input
        class="input w-auto"
        type="text"
        id="name"
        {...createExpense.fields.name.as("text")}
        placeholder="E.g. Drinks"
        required />

      <label class="label" for="amount"
        >{m.form_amount()}<span class="text-red-400">*</span>
        {#each createExpense.fields.amount.issues()! as issue, index (index)}
          <p class="issue">{issue.message}</p>
        {/each}
      </label>
      <input
        class="input w-auto"
        id="amount"
        {...createExpense.fields.amount.as("number")}
        placeholder="1.00"
        min="0"
        max="999999.99"
        step="0.01"
        required />

      <div class="w-fit">
        <label class="label" for="paidBy"
          >{m.form_paidBy()}<span class="text-red-400">*</span>
          {#each createExpense.fields.paidBy.issues()! as issue, index (index)}
            <p class="issue">{issue.message}</p>
          {/each}
        </label>
        <select
          class="select w-auto"
          {...createExpense.fields.paidBy.as("select")}
          onchange={updateTransferParticipants}
          id="paidBy"
          required>
          {#each participants as participant (participant.id)}
            <option value={participant.id}>{participant.name}</option>
          {/each}
        </select>
        <label class="label" for="expenseDate"
          >{m.date()}<span class="text-red-400">*</span>
          {#each createExpense.fields.expenseDate.issues()! as issue, index (index)}
            <p class="issue">{issue.message}</p>
          {/each}
        </label>
        <input
          class="input w-auto"
          id="expenseDate"
          {...createExpense.fields.expenseDate.as("date")}
          required />
      </div>

      <fieldset
        class="fieldset bg-base-200 border-base-300 rounded-box border p-4"
        class:hidden={createExpense.fields.isReimbursement.value() === "true"}>
        <label class="label" for="splitMode"
          >{m.form_split()}<span class="text-red-400">*</span>
          {#each createExpense.fields.splitMode.issues()! as issue, index (index)}
            <p class="issue">{issue.message}</p>
          {/each}
        </label>
        <select
          class="select w-auto"
          id="splitMode"
          {...createExpense.fields.splitMode.as("select")}>
          <option value={SplitMode.EVENLY}>{m.form_evenly()}</option>
          <option value={SplitMode.BY_AMOUNT}>{m.form_byAmount()}</option>
          <option value={SplitMode.BY_PERCENTAGE}>{m.form_byPercentage()}</option>
          <option value={SplitMode.BY_SHARES}>{m.form_byShares()}</option>
        </select>

        {#each createExpense.fields.participants.issues()! as issue, index (index)}
          <p class="issue">{issue.message}</p>
        {/each}
        {#each createExpense.fields.participants.value() as participant, index (participant.id)}
          <div class="grid grid-cols-2">
            <div>
              <input
                {...createExpense.fields.participants[index].id.as("hidden", participant.id)} />
              <input
                id="split-participant-{participant.id}"
                {...createExpense.fields.participants[index].checked.as("checkbox")} />
              <label for="split-participant-{participant.id}"
                >{participants.find((p) => p.id === participant.id)?.name}</label>
            </div>
            {#if createExpense.fields.splitMode.value() != SplitMode.EVENLY}
              <input
                class="input"
                placeholder="1.00"
                min="0"
                max="999999.99"
                step="0.01"
                {...createExpense.fields.participants[index].share.as("number")} />
            {/if}
          </div>
        {/each}
      </fieldset>
      {#if createExpense.fields.isReimbursement.value() === "true"}
        <label class="label" for="participants"
          >{m.transferredTo()}<span class="text-red-400">*</span></label>
        <select
          class="select w-auto"
          id="participants"
          bind:value={transferedTo}
          onchange={updateTransferParticipants}>
          {#each createExpense.fields.participants.value() as participant (participant.id)}
            {#if participant.id !== createExpense.fields.paidBy.value()}
              <option value={participant.id}
                >{participants.find((p) => p.id === participant.id)?.name}</option>
            {/if}
          {/each}
        </select>
      {/if}

      <button class="btn btn-primary">{m.form_addExpense()}</button>
    </fieldset>
  </form>
</div>
