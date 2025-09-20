<script lang="ts">
  import { Trash2 } from "@lucide/svelte";
  import { applyAction, enhance } from "$app/forms";
  import { goto } from "$app/navigation";
  import PersonIcon from "$lib/components/icons/PersonIcon.svelte";
  import { m } from "$lib/paraglide/messages";
  import type { Snapshot } from "./$types";

  let isLoading = $state(false);

  let participants: string[] = $state(["", ""]);

  let groupName = $state("");
  export const snapshot: Snapshot<string> = {
    capture: () => groupName,
    restore: (value) => (groupName = value)
  };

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
  <title>{m.title_create_group()}</title>
</svelte:head>

<div class="container">
  <h1>{m.title_create_group()}</h1>

  <form
    method="POST"
    aria-busy={isLoading}
    use:enhance={() => {
      isLoading = true;
      return async ({ result }) => {
        isLoading = false;
        if (result.type === "redirect") {
          // eslint-disable-next-line svelte/no-navigation-without-resolve -- url already resolved in the form action
          goto(result.location);
        } else {
          await applyAction(result);
        }
      };
    }}>
    <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-xs border p-4">
      <label class="label" for="name">Group Name <span class="text-red-400">*</span></label>
      <input
        class="input"
        type="text"
        id="name"
        name="name"
        placeholder="Group name"
        bind:value={groupName}
        required />

      <label class="label" for="description">Description</label>
      <input
        class="input"
        type="text"
        id="description"
        name="description"
        placeholder="Description" />

      <div>
        <label for="participants">Participants</label>
        {#each participants, i}
          <div class="join">
            <div>
              <label class="input validator join-item">
                <PersonIcon />
                <input
                  type="text"
                  name="participants"
                  bind:value={participants[i]}
                  required
                  placeholder="Username"
                  pattern="[A-Za-z][A-Za-z0-9\- ]*"
                  minlength="3"
                  maxlength="30"
                  title="Only letters, numbers or dash" />
              </label>
              <p class="validator-hint">Must be 3 to 30 characters</p>
            </div>
            <button
              class="btn btn-neutral"
              onclick={(ev) => removeParticipant(ev, i)}
              disabled={participants.length <= 2}><Trash2 /></button>
          </div>
        {/each}

        <button class="btn btn-neutral" onclick={addParticipant}>{m.add_participant()}</button>
      </div>

      <button class="btn btn-primary mt-4" type="submit">{m.btn_create_group()}</button>
    </fieldset>
  </form>
</div>

<style>
  .container {
    width: fit-content;
    margin-inline: auto;
  }

  h1 {
    text-align: center;
  }
</style>
