<script lang="ts">
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { m } from "$lib/paraglide/messages.js";
  import { createExpense } from "$lib/remote/expenses.remote.js";
  import { SplitMode } from "../../../../../generated/prisma/enums.js";

  const { data } = $props();
  const group = data.group;

  let formData = $state({
    name: "",
    amount: 0,
    paidBy: group.participants[0].id, // or me
    isReimbursement: false,
    splitMode: SplitMode.EVENLY,
    expenseDate: new Date().toISOString().split("T")[0],
    participants: group.participants.map((p) => ({
      id: p.id,
      checked: true,
      share: 1
    }))
  });

  function onChangeSplitMode(ev: Event) {
    console.log(ev);
  }

  function toggleParticipant(
    ev: Event & { currentTarget: EventTarget & HTMLInputElement },
    participantId: string
  ) {
    formData.participants.find((p) => p.id === participantId)!.checked = ev.currentTarget.checked;
  }

  function onChangeParticipantShare(
    ev: Event & { currentTarget: EventTarget & HTMLInputElement },
    participantId: string
  ) {
    formData.participants.find((p) => p.id === participantId)!.share =
      ev.currentTarget.valueAsNumber;
  }

  async function handleSubmit(ev: SubmitEvent) {
    ev.preventDefault();
    const result = await createExpense(formData);
    if (result.success) {
      goto(resolve("/groups/[groupId=nanoid]", { groupId: result.groupId }));
    }
  }
</script>

<svelte:head>
  <title>{m.addExpense()}</title>
</svelte:head>

<div class="rounded-box mx-auto w-fit">
  <h1 class="w-fit">{group.name}</h1>

  <form method="POST" onsubmit={handleSubmit}>
    <fieldset class="fieldset bg-base-200 border-base-300 border p-4">
      <label class="label" for="name">{m.name()}<span class="text-red-400">*</span></label>
      <input
        class="input w-auto"
        type="text"
        id="name"
        name="name"
        bind:value={formData.name}
        placeholder="E.g. Drinks"
        required />
      <label class="label" for="amount">{m.form_amount()}<span class="text-red-400">*</span></label>
      <input
        class="input w-auto"
        type="number"
        id="amount"
        name="amount"
        bind:value={formData.amount}
        placeholder="1.00"
        min="0"
        max="999999.99"
        step="0.01"
        required />

      <div class="w-fit">
        <label class="label" for="paidBy"
          >{m.form_paidBy()}<span class="text-red-400">*</span></label>
        <select
          class="select w-auto"
          name="paidBy"
          id="paidBy"
          bind:value={formData.paidBy}
          required>
          {#each group.participants as participant (participant.id)}
            <option value={participant.id}>{participant.name}</option>
          {/each}
        </select>
        <label class="label" for="expenseDate">{m.date()}<span class="text-red-400">*</span></label>
        <input
          class="input w-auto"
          type="date"
          id="expenseDate"
          name="expenseDate"
          bind:value={formData.expenseDate}
          required />
      </div>

      <label class="label" for="isReimbursement"
        >isReimbursement<span class="text-red-400">*</span></label>
      <input
        type="checkbox"
        name="isReimbursement"
        id="isReimbursement"
        bind:checked={formData.isReimbursement} />

      <div>
        <label class="label" for="splitMode"
          >{m.form_split()}<span class="text-red-400">*</span></label>
        <select
          class="select w-auto"
          name="splitMode"
          id="splitMode"
          onchange={onChangeSplitMode}
          bind:value={formData.splitMode}>
          <option value={SplitMode.EVENLY}>{m.form_evenly()}</option>
          <option value={SplitMode.BY_AMOUNT}>{m.form_byAmount()}</option>
          <option value={SplitMode.BY_PERCENTAGE}>{m.form_byPercentage()}</option>
          <option value={SplitMode.BY_SHARES}>{m.form_byShares()}</option>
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
                checked={formData.participants.find((p) => p.id === participant.id)?.checked}
                onchange={(ev) => toggleParticipant(ev, participant.id)} />
              <label for="split-participant-{participant.id}">{participant.name}</label>
            </div>
            {#if formData.splitMode != SplitMode.EVENLY}
              <input
                type="number"
                class="input"
                name="splitParticipantShare"
                placeholder="1.00"
                min="0"
                max="999999.99"
                step="0.01"
                value={formData.participants.find((p) => p.id === participant.id)?.share}
                oninput={(ev) => onChangeParticipantShare(ev, participant.id)} />
            {/if}
          </div>
        {/each}
      </fieldset>

      <button class="btn btn-primary">{m.form_addExpense()}</button>
    </fieldset>
  </form>
</div>
