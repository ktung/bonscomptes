<script lang="ts">
  import { Trash2 } from "@lucide/svelte";
  import { page } from "$app/state";
  import ErrorIcon from "$lib/components/icons/ErrorIcon.svelte";
  import PersonIcon from "$lib/components/icons/PersonIcon.svelte";
  import SuccessIcon from "$lib/components/icons/SuccessIcon.svelte";
  import UserSelector from "$lib/components/user-selector.svelte";
  import { m } from "$lib/paraglide/messages.js";
  import { getLocale } from "$lib/paraglide/runtime.js";
  import { dateProxy, superForm } from "sveltekit-superforms";

  const { data } = $props();
  const group = data.group;
  const { form, errors, constraints, message, enhance, delayed } = superForm(data.form, {
    delayMs: 500,
    timeoutMs: 8000,
    resetForm: false
  });
  const proxyDeletionDate = dateProxy(form, "deletionDate", { format: "date-utc" });

  function removeParticipant(ev: MouseEvent, index: number) {
    ev.preventDefault();
    if ($form.participantIds[index]) {
      return;
    }
    form.update(($form) => {
      $form.participantIds.splice(index, 1);
      $form.participants.splice(index, 1);
      return $form;
    });
  }

  function addParticipant(ev: MouseEvent) {
    ev.preventDefault();

    form.update(($form) => {
      $form.participantIds.push(undefined);
      $form.participants.push("");
      return $form;
    });
  }
</script>

<svelte:head>
  <title>{group.name} {m.settings().toLocaleLowerCase(getLocale())}</title>
</svelte:head>

<section>
  <UserSelector groupId={data.groupId} />

  {#if $message}
    <div
      role="alert"
      class="alert"
      class:alert-success={page.status < 400}
      class:alert-error={page.status >= 400}>
      {#if page.status >= 400}
        <ErrorIcon />
      {:else}
        <SuccessIcon />
      {/if}
      <span>{$message}</span>
    </div>
  {/if}

  <form method="POST" use:enhance>
    <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-xs border p-4">
      <label for="name">Name <span class="text-red-400">*</span></label>
      <input
        id="name"
        class="input"
        type="text"
        name="name"
        aria-invalid={$errors.name ? "true" : undefined}
        bind:value={$form.name}
        {...$constraints.name} />
      {#if $errors.name}
        <span class="text-error">{$errors.name}</span>
      {/if}

      <label for="description">{m.form_description()}</label>
      <input
        id="description"
        class="input"
        type="text"
        name="description"
        bind:value={$form.description}
        {...$constraints.description} />
      {#if $errors.name}
        <span class="text-error">{$errors.description}</span>
      {/if}

      <label for="deletionDate">{m.form_deletionDate()} <span class="text-red-400">*</span></label>
      <input
        id="deletionDate"
        class="input"
        type="date"
        name="deletionDate"
        bind:value={$proxyDeletionDate}
        {...$constraints.deletionDate}
        min={$constraints.deletionDate?.min?.toString().slice(0, 10)}
        max={$constraints.deletionDate?.max?.toString().slice(0, 10)} />
      {#if $errors.name}
        <span class="text-error">{$errors.deletionDate}</span>
      {/if}

      <div>Participants</div>
      <div>
        {#each $form.participants, i}
          <div class="join">
            <div>
              <label class="input validator join-item">
                <PersonIcon />
                <input type="hidden" name="participantIds" value={$form.participantIds[i]} />
                <input
                  type="text"
                  name="participants"
                  bind:value={$form.participants[i]}
                  required
                  placeholder="Username"
                  pattern="[A-Za-z][A-Za-z0-9\- é]*"
                  minlength="3"
                  maxlength="30"
                  title="Only letters, numbers or dash" />
              </label>
              <p class="validator-hint">Must be 3 to 30 characters</p>
            </div>
            {#if $form.participantIds[i] === undefined}
              <button
                class="btn btn-neutral"
                onclick={(ev) => removeParticipant(ev, i)}
                disabled={$form.participants.length <= 2}><Trash2 /></button>
            {/if}
          </div>
        {/each}

        <button class="btn btn-neutral" onclick={addParticipant}>{m.add_participant()}</button>
      </div>

      <button class="btn btn-primary" disabled={$delayed}>{m.form_submit()}</button>
    </fieldset>
  </form>
</section>
