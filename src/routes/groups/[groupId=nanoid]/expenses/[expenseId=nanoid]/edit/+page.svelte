<script lang="ts">
  import { Trash2 } from "@lucide/svelte";
  import { goto, invalidateAll } from "$app/navigation";
  import { deleteExpense } from "$lib/remote/expenses.remote.js";

  const { data } = $props();

  async function onClickDelete() {
    const result = await deleteExpense(data.expenseId);
    if (result.success) {
      goto(`/groups/${data.groupId}`);
    } else {
      invalidateAll();
    }
  }
</script>

<svelte:head>
  <title>Group Name expenses edit</title>
</svelte:head>

<h2>{data.groupId} - {data.expenseId}</h2>

<button onclick={onClickDelete} class="btn btn-primary"><Trash2 /> Delete expense</button>
