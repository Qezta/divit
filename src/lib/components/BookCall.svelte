<script lang="ts">
  import { openBooking, prefetchCal } from "$lib/utils/cal";
</script>

<section class="book-call" aria-label="Book a call">
  <button
    type="button"
    onclick={() => openBooking()}
    onpointerenter={prefetchCal}
    onfocus={prefetchCal}
  >
    Book a call
  </button>
</section>

<style>
  .book-call {
    box-sizing: border-box;
    max-width: 46rem;
    margin: 1.5rem auto 0;
    display: flex;
    justify-content: flex-start;
  }

  button {
    font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
    font-size: 13px;
    line-height: 1.6;
    min-height: 44px;
    padding: 0 1rem;
    display: inline-flex;
    align-items: center;
    color: #ddd;
    background: transparent;
    border: 1px solid #444;
    border-radius: 4px;
    text-decoration: none;
    cursor: pointer;
  }

  button:hover {
    color: #ff477f;
    border-color: #ff477f;
  }

  button:focus-visible {
    outline: 2px solid #ff477f;
    outline-offset: 3px;
  }

  @media (max-width: 600px) {
    .book-call {
      margin-inline: 0.75rem;
    }
  }
</style>
