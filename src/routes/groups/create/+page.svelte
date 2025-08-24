<script lang="ts">
  import { Trash2 } from "@lucide/svelte";
  import { applyAction, enhance } from "$app/forms";
  import { goto } from "$app/navigation";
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
          goto(result.location);
        } else {
          await applyAction(result);
        }
      };
    }}>
    <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-xs border p-4">
      <label class="label" for="name">Group Name <span class="text-error">*</span></label>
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
                <svg
                  class="h-[1em] opacity-50"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24">
                  <g
                    stroke-linejoin="round"
                    stroke-linecap="round"
                    stroke-width="2.5"
                    fill="none"
                    stroke="currentColor">
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </g>
                </svg>
                <input
                  type="text"
                  name="participants"
                  bind:value={participants[i]}
                  required
                  placeholder="Username"
                  pattern="[A-Za-z][A-Za-z0-9\-]*"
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
