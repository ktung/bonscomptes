<script lang="ts">
  import { logger } from "$lib/utils/logger";

  const { text }: { text: string } = $props();

  let copyFeedback = $state(false);
  async function copyInviteLink() {
    try {
      await navigator.clipboard.writeText(text);
      copyFeedback = true;
      setTimeout(() => {
        copyFeedback = false;
      }, 2000);
    } catch (err) {
      logger.error("Failed to copy invite link:", err);
    }
  }
</script>

<div
  class:tooltip={copyFeedback}
  class:tooltip-open={copyFeedback}
  class="inline-block break-all"
  data-tip="Copied!">
  <button class="btn" onclick={copyInviteLink}>{text}</button>
</div>
