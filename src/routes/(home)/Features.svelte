<script>
  import { m } from "$lib/paraglide/messages";
</script>

<section class="max-w-screen-md py-10">
  <h2>{m.features_title()}</h2>
  <p>{m.features_description()}</p>
  <div class="features-list gap-3">
    <div class="card bg-base-100 card-border border-base-300 w-full p-4">Groups</div>
    <div class="card bg-base-100 card-border border-base-300 w-full p-4">Balances</div>
    <div class="card bg-base-100 card-border border-base-300 w-full p-4">
      Optimize number of transfers
    </div>
    <div class="card bg-base-100 card-border border-base-300 w-full p-4">{m.features_noads()}</div>
    <div class="card bg-base-100 card-border border-base-300 w-full p-4">
      {m.features_faircentsdistribution()}
    </div>
    <div class="card bg-base-100 card-border border-base-300 w-full p-4">
      {m.features_autodeletedata()}
    </div>
    <div class="card bg-base-100 card-border border-base-300 w-full p-4">
      {m.features_noaccount()}
    </div>
    <div class="card bg-base-100 card-border border-base-300 w-full p-4">
      Web responsible, compatible with mobile (mobile first design)
    </div>
    <div class="card bg-base-100 card-border border-base-300 inactive w-full p-4">
      {m.features_multicurrency()}
    </div>
    <div class="card bg-base-100 card-border border-base-300 inactive w-full p-4">
      {m.features_attachments()}
    </div>
    <div class="card bg-base-100 card-border border-base-300 inactive w-full p-4">
      {m.features_exportcsv()}
    </div>
    <div class="card bg-base-100 card-border border-base-300 inactive w-full p-4">
      {m.features_activity_timeline()}
    </div>
  </div>
</section>

<style>
  section {
    margin-inline: auto;
  }

  h2,
  p {
    text-align: center;
  }

  .features-list {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .inactive {
    opacity: 0.4;
  }
</style>
