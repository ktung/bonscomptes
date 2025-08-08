<script lang="ts">
  import "../css/app.css";
  import Footer from "./Footer.svelte";
  import Header from "./Header.svelte";

  let { children } = $props();
</script>

<div class="app">
  <Header />

  <main class="bg-base-200 p-4">
    {@render children()}
  </main>

  <Footer />
</div>

<style>
  .app {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }

  main {
    flex-grow: 1;
  }
</style>
