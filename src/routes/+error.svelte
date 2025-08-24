<script lang="ts">
  import { page } from "$app/state";
  import { m } from "$lib/paraglide/messages";
</script>

<svelte:head>
  <title>{m.error()} {page.status}</title>
</svelte:head>

<div class="flex h-[75vh] w-full flex-col items-center justify-center">
  <h1 class="text-[15rem] leading-none">{page.status}</h1>
  {#if page.error}
    <h3 class="text-2xl font-semibold">{page.error.message}</h3>
  {/if}
</div>
