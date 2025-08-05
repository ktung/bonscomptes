<script>
  import { m } from "$lib/paraglide/messages";
</script>

<section>
  <h2>{m.features_title()}</h2>
  <p>{m.features_description()}</p>
  <div class="features-list">
    <div>Groups</div>
    <div>Balances</div>
    <div>Optimize number of transfers</div>
    <div>No ads, no limitation</div>
  </div>
</section>

<style>
  h2,
  p {
    text-align: center;
  }

  .features-list {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    column-gap: 20px;
    row-gap: 20px;

    div {
      background-color: white;
      padding: 1rem;
    }
  }
</style>
