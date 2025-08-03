<script lang="ts">
  import { applyAction, enhance } from "$app/forms";
  import { goto } from "$app/navigation";
  import { Trash2 } from "@lucide/svelte";

  let isLoading = $state(false);

  let participants: string[] = $state([""]);

  function removeParticipant(ev: MouseEvent, index: number) {
    ev.preventDefault();
    participants.splice(index, 1);
  }

  function addParticipant(ev: MouseEvent) {
    ev.preventDefault();

    participants.push("");
  }
</script>

<svelte:head>
  <title>Create group</title>
</svelte:head>

<div>Create a new group</div>

<form
  method="POST"
  aria-busy={isLoading}
  use:enhance={() => {
    isLoading = true;
    return async ({ result }) => {
      isLoading = false;
      if (result.type === "redirect") {
        goto(result.location);
      } else {
        await applyAction(result);
      }
    };
  }}>
  <div>
    <label for="name">Group Name</label>
    <input type="text" id="name" name="name" required />
  </div>

  <div>
    <label for="description">Description</label>
    <input type="text" id="description" name="description" />
  </div>

  <div>
    <label for="participants">Participants</label>
    {#each participants, i}
      <div>
        <input type="text" name="participants" bind:value={participants[i]} required />
        <button onclick={(ev) => removeParticipant(ev, i)}><Trash2 /></button>
      </div>
    {/each}

    <button onclick={addParticipant}>Add more participant</button>
  </div>

  <button type="submit">Create Group</button>
</form>
