<script>
  import { Github } from "@lucide/svelte";
</script>

<footer>
  <a href="https://github.com/ktung/bonscomptes" target="_blank"><Github /></a>
</footer>

<style>
  footer {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 12px;
    border-top: 1px solid black;
  }

  footer a {
    font-weight: bold;
  }

  @media (min-width: 480px) {
    footer {
      padding: 12px 0;
    }
  }
</style>
