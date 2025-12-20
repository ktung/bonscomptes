<script lang="ts">
  import { browser } from "$app/environment";
  import { getParticipants } from "$lib/remote/participants.remote";
  import { MyGroups } from "$lib/store/my-groups.svelte";

  const { groupId } = $props();

  let activeUser = browser ? MyGroups.getGroupUserId(groupId) : "";
  let selectedUser = $state(activeUser);
</script>

<section>
  <form>
    <select class="select w-auto" bind:value={selectedUser}>
      {#each await getParticipants(groupId) as participant (participant.id)}
        <option value={participant.id}>{participant.name}</option>
      {/each}
    </select>
    <button class="btn btn-primary" onclick={() => MyGroups.setGroupUserId(groupId, selectedUser)}
      >Set active user</button>
  </form>
</section>
