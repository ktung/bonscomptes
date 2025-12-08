<script lang="ts">
  import { getLocale } from "$lib/paraglide/runtime";

  const { deletionDate }: { deletionDate: Date } = $props();
  // eslint-disable-next-line svelte/prefer-svelte-reactivity
  const now = new Date();
  const date = new Date(now.setMonth(now.getMonth() + 1));

  const showAlert = $derived(deletionDate <= date);
</script>

{#if showAlert}
  <div class="w-md">
    <p>
      Your group will be automatically deleted on {deletionDate.toLocaleDateString(getLocale(), {
        year: "numeric",
        month: "long",
        day: "numeric"
      })}, if you want to keep it you can change it in the settings tab
    </p>
  </div>
{/if}

<style>
  p {
    word-break: break-all;
  }
</style>
