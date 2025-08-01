<script lang="ts">
  // TODO remove this, here only as a example of prisma usage
  let { data } = $props();
</script>

<h1>SvelteKit + Prisma</h1>

{#each data.users as user (user.id)}
  <h2>{user.name}</h2>
  {#each user.posts as post (post.id)}
    <ul>
      <li><a href={post.content}>{post.title}</a></li>
    </ul>
  {/each}
{/each}
