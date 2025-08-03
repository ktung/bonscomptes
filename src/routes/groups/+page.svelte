<script lang="ts">
  // TODO remove this, here only as a example of prisma usage
  let { data } = $props();
</script>

<h1>SvelteKit + Prisma</h1>

{#each data.groups as group (group.id)}
  <a href="/groups/{group.id}">{group.id}</a>
{/each}
