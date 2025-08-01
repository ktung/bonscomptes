<script lang="ts">
  import LanguageSelector from "$lib/components/language-selector.svelte";
  import { m } from "$lib/paraglide/messages";
  import { getTheme, toggleTheme } from "$lib/theme.svelte";
  import { Moon, Sun } from "@lucide/svelte";
</script>

<header>
  <a href="/">icon</a>

  <div>
    {#if getTheme() === "dark"}
      <Moon onclick={() => toggleTheme()} />
    {:else}
      <Sun onclick={() => toggleTheme()} />
    {/if}
    <LanguageSelector />
  </div>
</header>

<div>
  <h1>{m.description()}</h1>
</div>

<style>
  header {
    display: flex;
    justify-content: space-between;
    border-bottom: 1px solid black;
    padding: 0.5rem;
  }
</style>
