<script lang="ts">
  import { Moon, Sun } from "@lucide/svelte";
  import LanguageSelector from "$lib/components/language-selector.svelte";
  import { getTheme, toggleTheme } from "$lib/theme.svelte";
</script>

<header class="navbar bg-base-100 shadow-sm">
  <div class="flex-1">
    <a href="/" class="btn btn-ghost text-primary text-xl">BonComptes</a>
  </div>
  <div class="mr-4">
    {#if getTheme() === "dark"}
      <Moon onclick={() => toggleTheme()} />
    {:else}
      <Sun onclick={() => toggleTheme()} />
    {/if}
  </div>
  <div>
    <LanguageSelector />
  </div>
</header>

<style>
</style>
