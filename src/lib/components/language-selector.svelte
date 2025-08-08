<script lang="ts">
  import { getLocale, setLocale } from "$lib/paraglide/runtime";

  let locale = $state(getLocale());

  function onChangeLocale(event: Event) {
    const target = event.target as HTMLSelectElement;
    const newLocale = target.value as "en" | "fr";
    setLocale(newLocale);
  }
</script>

<select
  class="select"
  bind:value={locale}
  onchange={onChangeLocale}
  aria-label="Language preference:">
  <option value="fr">🇫🇷 Français</option>
  <option value="en">🇬🇧 English</option>
</select>

<style>
  select {
    appearance: base-select;
  }
</style>
