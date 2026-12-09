<script lang="ts">
  import { flip } from 'svelte/animate';
  import { fade, fly } from 'svelte/transition';
  import EntryCard, { type CardItem } from './EntryCard.svelte';

  type Item = CardItem & { key: string; tags: string[]; series?: string; pinned: boolean };

  let { items, section, categories }: {
    items: Item[];
    section: 'writing' | 'recommendation' | 'chapter';
    categories?: { id: string; label: string; href: string; count: number; cover?: string }[];
  } = $props();
  const labels = {
    writing: { title: 'Writings', search: 'Search writings…' },
    recommendation: { title: 'Recommendations', search: 'Search recommendations…' },
    chapter: { title: 'Chapters', search: 'Find a chapter…' }
  };
  let label = $derived(labels[section]);
  let searchField: HTMLInputElement;
  let searchTimer = 0;
  let query = $state('');
  let appliedQuery = $state('');
  let latestFirst = $state(false);
  let animatedSearch = $state(false);
  let motionAllowed = $state(false);
  let motion = $derived(animatedSearch && motionAllowed);

  function normalizeSearch(value: string) {
    return value.trim().toLowerCase().replace(/\s+/g, ' ');
  }

  let normalizedQuery = $derived(normalizeSearch(query));
  let searching = $derived(normalizedQuery !== appliedQuery);
  let index = $derived(items.map((item) => ({
    item,
    words: [item.title, item.series, item.chapter && `chapter ${item.chapter}`, item.kind, item.details, item.description, ...item.tags]
      .filter(Boolean).join(' ').toLowerCase()
  })));
  let tokens = $derived(appliedQuery ? appliedQuery.split(' ') : []);
  let browsingCategories = $derived(Boolean(categories?.length && !tokens.length));
  let results = $derived.by(() => {
    const matches = index
      .filter(({ words }) => tokens.every((token) => words.includes(token)))
      .map(({ item }) => item);
    return latestFirst ? matches.reverse() : matches;
  });
  let visibleResults = $derived(browsingCategories ? results.filter(({ pinned }) => pinned) : results);

  $effect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    function updateMotion() {
      motionAllowed = !preference.matches;
    }
    function restore() {
      window.clearTimeout(searchTimer);
      const params = new URLSearchParams(location.search);
      const restored = params.get('q') ?? '';
      query = restored;
      appliedQuery = normalizeSearch(restored);
      latestFirst = section === 'chapter' && params.get('order') === 'latest';
      animatedSearch = false;
    }
    updateMotion();
    restore();
    preference.addEventListener('change', updateMotion);
    addEventListener('popstate', restore);
    return () => {
      window.clearTimeout(searchTimer);
      preference.removeEventListener('change', updateMotion);
      removeEventListener('popstate', restore);
    };
  });

  function applySearch() {
    window.clearTimeout(searchTimer);
    if (normalizedQuery !== appliedQuery) {
      animatedSearch = true;
      appliedQuery = normalizedQuery;
    }
    const url = new URL(location.href);
    if (appliedQuery) url.searchParams.set('q', query.trim());
    else url.searchParams.delete('q');
    if (url.href !== location.href) history.replaceState(history.state, '', url);
  }

  function toggleChapterOrder() {
    latestFirst = !latestFirst;
    animatedSearch = false;
    const url = new URL(location.href);
    if (latestFirst) url.searchParams.set('order', 'latest');
    else url.searchParams.delete('order');
    history.replaceState(history.state, '', url);
  }

  function updateSearch(value: string, composing = false) {
    query = value;
    window.clearTimeout(searchTimer);
    if (composing) return;
    if (!normalizedQuery || !searching) applySearch();
    else searchTimer = window.setTimeout(applySearch, 160);
  }

  function clearSearch() {
    updateSearch('');
    searchField.focus();
  }

  function focusSearch(event: KeyboardEvent) {
    const target = event.target;
    if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
    if (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select'))) return;
    event.preventDefault();
    searchField?.focus();
  }
</script>

<svelte:window onkeydown={focusSearch} />

<section class="archive" class:feed={section !== 'chapter'} class:chapter-list={section === 'chapter'} aria-labelledby="results-heading">
  {#if section === 'writing' || categories}
    <h1 class="sr-only" id="results-heading">{label.title}</h1>
  {:else if section === 'recommendation'}
    <h2 class="sr-only" id="results-heading">Recommendations in this category</h2>
  {/if}
  <div class="search" data-search-state={searching ? 'pending' : appliedQuery ? 'complete' : 'idle'} role="search">
    <span class="search-symbol" aria-hidden="true">
      {#if searching}
        <span class="search-spinner"></span>
      {:else if appliedQuery && results.length}
        <span class="search-check" class:arrive={motion}></span>
      {:else}
        <span class="magnifier"></span>
      {/if}
    </span>
    <label class="sr-only" for="archive-search">Search {label.title.toLowerCase()}</label>
    <input
      id="archive-search"
      type="search"
      placeholder={label.search}
      bind:this={searchField}
      value={query}
      oninput={(event) => updateSearch(event.currentTarget.value, event.isComposing)}
      oncompositionend={(event) => updateSearch(event.currentTarget.value)}
      onkeydown={(event) => {
        if (event.isComposing) return;
        if (event.key === 'Escape') updateSearch('');
        if (event.key === 'Enter') applySearch();
      }}
      autocomplete="off"
      aria-keyshortcuts="/"
    />
    {#if query}
      <button onclick={clearSearch}>Clear</button>
    {/if}
  </div>
  <p class="search-status" class:sr-only={!searching && !appliedQuery} role="status">
    {#if searching}
      <span aria-hidden="true">Updating results…</span>
    {:else if appliedQuery}
      <span class:arrive={motion}>{results.length === 0 ? 'No matches' : `${results.length} ${results.length === 1 ? 'match' : 'matches'}`}</span>
    {/if}
  </p>
  {#if section === 'chapter'}
    <div class="chapter-heading">
      <h2 class="results-heading" id="results-heading">Chapters</h2>
      <button type="button" class="chapter-order" aria-pressed={latestFirst} aria-controls="archive-results" onclick={toggleChapterOrder}>Latest first</button>
    </div>
  {/if}
  <div class="results-region" id="archive-results" class:pending={searching} aria-busy={searching}>
  {#if visibleResults.length}
    {#if browsingCategories}<h2 class="pinned-heading">Pinned recommendations</h2>{/if}
    <ul class="result-list">
      {#each visibleResults as item, index (item.key)}
        <li id={item.titleTransition}
          animate:flip={{ duration: motion ? 190 : 0 }}
          in:fly|global={{ y: 6, duration: motion ? 185 : 0, delay: motion ? Math.min(index, 4) * 15 : 0 }}
          out:fade={{ duration: motion ? 95 : 0 }}>
          <EntryCard {item} heading={section === 'writing' || (categories && !browsingCategories) ? 'h2' : 'h3'}
            eager={index < 5} recommendation={section === 'recommendation'} />
        </li>
      {/each}
    </ul>
  {/if}
  {#if browsingCategories && categories}
    <ul class="category-list" class:arrive={motion}>
      {#each categories as category (category.id)}
        <li>
          <a href={category.href} class:illustrated={category.cover}>
            {#if category.cover}
              <img src={category.cover} alt="" width="1200" height="800" loading="lazy" decoding="async" />
            {/if}
            <div class="category-copy">
              <h2 data-shared-transition={`category-${category.id}`}>{category.label}</h2>
              <span>{category.count} {category.count === 1 ? 'recommendation' : 'recommendations'}</span>
            </div>
          </a>
        </li>
      {/each}
    </ul>
  {:else if !visibleResults.length}
    <div class="empty" class:arrive={motion}>
      <p>{appliedQuery ? 'No matching entries.' : 'There are no entries yet.'}</p>
      {#if appliedQuery}
        <button onclick={clearSearch}>Clear search</button>
      {/if}
    </div>
  {/if}
  </div>
</section>

<style>
  .feed { padding-block-start: clamp(.45rem, 2vw, 1.2rem); }
  .search { display: flex; align-items: center; min-width: 0; gap: .8rem; min-height: 3.5rem; padding-inline: 1.1rem; border-radius: 1.5rem; background: var(--surface); color: var(--ink); transition: background 170ms ease; }
  .search:focus-within { background: var(--inset); outline: 2px solid var(--accent); outline-offset: 2px; }
  .search[data-search-state='pending'] { background: color-mix(in srgb, var(--surface) 90%, var(--accent)); }
  .search input { flex: 1; min-width: 0; width: 100%; padding: .65rem 0; border: 0; outline: none; background: transparent; color: var(--ink); font-size: 1rem; }
  .search input::placeholder { color: var(--muted); }
  .search input::-webkit-search-cancel-button { display: none; }
  .search-symbol { display: grid; place-items: center; flex: 0 0 1.1rem; height: 1.1rem; color: var(--accent); }
  .magnifier { position: relative; width: .9rem; height: .9rem; margin-right: .2rem; border: 2px solid currentColor; border-radius: 50%; }
  .magnifier::after { content: ''; position: absolute; width: .4rem; height: 2px; right: -.3rem; bottom: -.13rem; transform: rotate(45deg); background: var(--accent); }
  .search-spinner { width: 1rem; height: 1rem; border: 2px solid color-mix(in srgb, currentColor 27%, transparent); border-top-color: currentColor; border-radius: 50%; animation: search-spin 600ms linear infinite; }
  .search-check { width: .8rem; height: .48rem; border: solid currentColor; border-width: 0 0 2px 2px; transform: translateY(-.07rem) rotate(-45deg); }
  .search-check.arrive { animation: search-check-in 200ms cubic-bezier(.22,.8,.25,1) both; }
  .search-status { margin: .65rem .15rem 0; color: var(--muted); font-size: .9rem; }
  .search-status .arrive { display: inline-block; }
  .results-region { transition: opacity 140ms ease; }
  .results-region.pending { opacity: .76; }
  .search-status .arrive, .results-region > .arrive { animation: search-results-in 200ms cubic-bezier(.22,.8,.25,1) both; }
  @keyframes search-spin { to { transform: rotate(360deg); } }
  @keyframes search-check-in { from { opacity: 0; transform: translateY(.1rem) rotate(-45deg) scale(.75); } }
  @keyframes search-results-in { from { opacity: .45; transform: translateY(5px); } }
  button { padding: .3rem .55rem; border: 0; border-radius: .55rem; background: var(--inset); color: var(--muted); font: inherit; font-size: .88rem; }
  button { min-height: 2rem; cursor: pointer; }
  button:hover { color: var(--accent); }
  .chapter-heading { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: .5rem 1rem; margin: 1.25rem .2rem .65rem; }
  .results-heading { margin: 0; font-size: 1.18rem; font-weight: 700; }
  .chapter-order { min-height: 2.75rem; padding: .35rem .8rem; border-radius: 2rem; font-weight: 650; transition: background 160ms, color 160ms; }
  .chapter-order[aria-pressed='true'] { background: var(--accent); color: var(--bg); }
  .result-list { display: grid; gap: .45rem; margin: 1.3rem 0 0; padding: 0; list-style: none; }
  .pinned-heading { margin: 1.3rem 0 .55rem; font-size: 1.15rem; }
  .pinned-heading + .result-list { margin-block-start: 0; }
  .chapter-list .result-list { margin-block-start: 0; }
  .result-list li { scroll-margin-top: 1rem; }
  .empty { margin-block-start: 1.3rem; padding: 1.1rem; border-radius: 1rem; background: var(--surface); }
  .empty p { margin: 0 0 .7rem; }
  .category-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .65rem; margin: 1.3rem 0 0; padding: 0; list-style: none; }
  .category-list a {
    --card-surface: var(--surface);
    --cover-inset: .6rem;
    display: grid;
    align-content: center;
    min-height: 6rem;
    padding: var(--cover-inset);
    border-radius: 1.15rem;
    background: var(--card-surface);
    text-decoration: none;
    transition: background 170ms ease, color 170ms ease;
  }
  .category-list a:hover, .category-list a:focus-visible {
    --card-surface: var(--inset);
    color: var(--accent);
  }
  .category-list .illustrated {
    position: relative;
    isolation: isolate;
    align-content: end;
    min-height: clamp(12.5rem, 30vw, 17rem);
    overflow: hidden;
  }
  .category-list img {
    position: absolute;
    inset: var(--cover-inset);
    z-index: -1;
    width: calc(100% - 2 * var(--cover-inset));
    height: calc(100% - 2 * var(--cover-inset));
    border-radius: .65rem;
    object-fit: cover;
  }
  .category-copy { display: grid; gap: .25rem; padding: .75rem .45rem .4rem; }
  .illustrated .category-copy { position: relative; isolation: isolate; }
  .illustrated .category-copy::before {
    content: '';
    position: absolute;
    inset: -3.25rem 0 0;
    z-index: -1;
    pointer-events: none;
    border-radius: 0 0 .65rem .65rem;
    background: linear-gradient(to bottom, transparent, color-mix(in srgb, var(--card-surface) 92%, transparent) 3.25rem, var(--card-surface));
  }
  .category-list h2 { width: fit-content; margin: 0; font-size: clamp(1.2rem, 3vw, 1.55rem); line-height: 1.15; letter-spacing: -.035em; }
  .category-list span { color: var(--muted); font-size: .88rem; }
  @media (max-width: 600px) {
    .category-list h2 { font-size: 1.3rem; }
  }
  @media(max-width: 560px) {
    .category-list { grid-template-columns: 1fr; }
    .category-list a:not(.illustrated) { min-height: 4.5rem; }
    .category-list .illustrated { min-height: clamp(12.5rem, 58vw, 17rem); }
  }
  @media (prefers-reduced-motion: reduce) {
    .search-spinner { animation: none; }
  }
</style>
