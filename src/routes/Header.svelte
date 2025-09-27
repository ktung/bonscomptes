<script lang="ts">
  import { Moon, Sun } from "@lucide/svelte";
  import { resolve } from "$app/paths";
  import LanguageSelector from "$lib/components/language-selector.svelte";
  import { themeManager } from "$lib/theme.svelte";
</script>

<header class="navbar bg-base-100 shadow-sm">
  <div class="flex-1">
    <a href={resolve("/")} class="btn btn-ghost text-primary text-xl">BonComptes</a>
  </div>
  <div class="mr-4">
    <Moon class="hidden dark:block" onclick={() => themeManager.toggleTheme()} />
    <Sun class="block dark:hidden" onclick={() => themeManager.toggleTheme()} />
  </div>
  <div>
    <LanguageSelector />
  </div>
</header>

<style>
</style>
