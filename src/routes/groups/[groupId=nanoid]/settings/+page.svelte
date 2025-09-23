<script lang="ts">
  import { page } from "$app/state";
  import ErrorIcon from "$lib/components/icons/ErrorIcon.svelte";
  import SuccessIcon from "$lib/components/icons/SuccessIcon.svelte";
  import UserSelector from "$lib/components/user-selector.svelte";
  import { dateProxy, superForm } from "sveltekit-superforms";

  const { data } = $props();
  const { form, errors, constraints, message, enhance, delayed } = superForm(data.form, {
    delayMs: 500,
    timeoutMs: 8000,
    resetForm: false
  });
  const proxyDeletionDate = dateProxy(form, "deletionDate", { format: "date-utc" });
</script>

<svelte:head>
  <title>Group Name settings</title>
</svelte:head>

<section>
  <div>Settings</div>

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

      <label for="description">Description</label>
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

      <label for="deletionDate">Deletion date <span class="text-red-400">*</span></label>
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

      <button class="btn btn-primary" disabled={$delayed}>Submit</button>
    </fieldset>
  </form>
</section>
