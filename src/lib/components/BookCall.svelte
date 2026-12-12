<script lang="ts">
  import { CAL_URL, openBooking, prefetchCal } from "$lib/utils/cal";
</script>

<section class="book-call" aria-label="Book a call">
  <a
    href={CAL_URL}
    target="_blank"
    rel="noopener"
    onclick={(e) => {
      e.preventDefault();
      openBooking();
    }}
    onpointerenter={prefetchCal}
    onfocus={prefetchCal}
  >
    Book a call
  </a>
</section>

<style>
  .book-call {
    box-sizing: border-box;
    max-width: 46rem;
    margin: 1.5rem auto 0;
    display: flex;
    justify-content: flex-start;
  }

  a {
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
  }

  a:hover {
    color: #ff477f;
    border-color: #ff477f;
  }

  a:focus-visible {
    outline: 2px solid #ff477f;
    outline-offset: 3px;
  }

  @media (max-width: 600px) {
    .book-call {
      margin-inline: 0.75rem;
    }
  }
</style>
