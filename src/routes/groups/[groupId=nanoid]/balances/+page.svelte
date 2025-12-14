<script lang="ts">
  import { browser } from "$app/environment";
  import { m } from "$lib/paraglide/messages.js";
  import { getLocale } from "$lib/paraglide/runtime.js";
  import { createReimbursement } from "$lib/remote/expenses.remote";
  import { MyGroups } from "$lib/store/my-groups.svelte.js";
  import { format } from "$lib/utils/currency.js";

  const { data } = $props();

  const group = data.group;
  const participantsWithBalance = data.participantsWithBalance;
  const suggestedReimbursements = data.suggestedReimbursements;
  let currentParticipantId = $state("");
  let currentBalance = $state(0);

  if (browser) {
    currentParticipantId = MyGroups.getGroupUserId(group.id) ?? "";
    currentBalance =
      participantsWithBalance.find((p) => p.id === currentParticipantId)?.balance ?? 0;
  }

  async function sendReimbursement(participantFrom: string, participantTo: string, amount: number) {
    const result = await createReimbursement({
      groupId: group.id,
      participantIdFrom: participantFrom,
      participantIdTo: participantTo,
      amount: amount
    });
    if (result.success) {
      window.location.reload();
    }
  }
</script>

<svelte:head>
  <title>{group.name} {m.balance().toLocaleLowerCase(getLocale())}</title>
</svelte:head>

<div>
  {#if currentParticipantId !== ""}
    {#if currentBalance > 0}
      <section>{m.owned()}<span class="text-success">{format(currentBalance)}</span></section>
    {:else if currentBalance < 0}
      <section>{m.owe()}<span class="text-error">{format(currentBalance)}</span></section>
    {/if}
  {/if}

  <section>
    <h2>{m.balance()}</h2>
    {#each participantsWithBalance as participant (participant.id)}
      <div>
        {participant.name}
        {currentParticipantId === participant.id ? "(me)" : ""}
        <span class={participant.balance >= 0 ? "text-success" : "text-error"}
          >{format(participant.balance)}</span>
      </div>
    {/each}
  </section>

  <section>
    <h2>{m.suggestedReimbursements()}</h2>
    <div class="grid grid-cols-2 gap-y-4">
      {#each suggestedReimbursements as suggestedReimbursement (`${suggestedReimbursement.from.participantId}-${suggestedReimbursement.to.participantId}-${suggestedReimbursement.amount}`)}
        <p>
          {m.suggestedReimbursement_notice({
            debtor: suggestedReimbursement.from.participantName,
            creditor: suggestedReimbursement.to.participantName,
            amount: format(suggestedReimbursement.amount)
          })}
        </p>
        <button
          class="btn btn-primary"
          onclick={() =>
            sendReimbursement(
              suggestedReimbursement.from.participantId,
              suggestedReimbursement.to.participantId,
              suggestedReimbursement.amount
            )}>{m.markAsPaid()}</button>
      {/each}
    </div>
  </section>
</div>
