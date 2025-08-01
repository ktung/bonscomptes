<script lang="ts">
  import Features from "./Features.svelte";
</script>

<svelte:head>
  <title>BonsComptes</title>
  <meta name="description" content="BonsComptes" />
</svelte:head>

<section>
  Partagez vos dépenses avec vos amis, votre coloc et votre famille.
  <a href="/groups/create">Create a new group</a>
</section>

<Features />

<style>
  section {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    flex: 0.6;
  }
</style>
