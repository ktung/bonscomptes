<script lang="ts">
  import { browser } from "$app/environment";
  import { m } from "$lib/paraglide/messages.js";
  import { createReimbursement } from "$lib/remote/expenses.remote.js";
  import { MyGroups } from "$lib/store/my-groups.svelte.js";
  import { format } from "$lib/utils/currency.js";

  const { data } = $props();

  const groupId = data.groupId;
  const participantsWithBalance = data.participantsWithBalance;
  const suggestedReimbursements = data.suggestedReimbursements;
  let currentParticipantId = $state("");
  let currentBalance = $state(0);

  if (browser) {
    currentParticipantId = MyGroups.getGroupUserId(groupId) ?? "";
    currentBalance =
      participantsWithBalance.find((p) => p.id === currentParticipantId)?.balance ?? 0;
  }

  async function sendReimbursement(participantFrom: string, participantTo: string, amount: number) {
    await createReimbursement({
      groupId: groupId,
      participantIdFrom: participantFrom,
      participantIdTo: participantTo,
      amount: amount
    });
  }
</script>

<svelte:head>
  <title>Group Name balances</title>
</svelte:head>

<div>
  {#if currentParticipantId !== ""}
    {#if currentBalance > 0}
      <section>You are owed <span class="text-success">{format(currentBalance)}</span></section>
    {:else if currentBalance < 0}
      <section>You owe <span class="text-error">{format(currentBalance)}</span></section>
    {/if}
  {/if}

  <section>
    <h2>Balances</h2>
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
    {#each suggestedReimbursements as suggestedReimbursement (`${suggestedReimbursement.from.participantId}-${suggestedReimbursement.to.participantId}-${suggestedReimbursement.amount}`)}
      <div>
        {suggestedReimbursement.from.participantName} doit à {suggestedReimbursement.to
          .participantName}
        {format(suggestedReimbursement.amount)} :
        <button
          class="btn btn-primary"
          onclick={() =>
            sendReimbursement(
              suggestedReimbursement.from.participantId,
              suggestedReimbursement.to.participantId,
              suggestedReimbursement.amount
            )}>Mark as paid</button>
      </div>
    {/each}
  </section>
</div>
