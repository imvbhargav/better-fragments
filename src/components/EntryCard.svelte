<script module lang="ts">
  import { seriesStatusLabel } from '../story';

  export type CardItem = {
    title: string;
    kind: string;
    description?: string;
    details?: string;
    href: string;
    chapter?: number;
    thumbnail?: string;
    coverImage?: string;
    largeCover?: boolean;
    seriesStatus?: keyof typeof seriesStatusLabel;
    date: number;
    titleTransition?: string;
    coverTransition?: string;
  };
</script>

<script lang="ts">
  import { dateLabel, dateValue } from '../dates';

  let { item, heading = 'h2', eager = false, recommendation = false, rel }: {
    item: CardItem;
    heading?: 'h2' | 'h3';
    eager?: boolean;
    recommendation?: boolean;
    rel?: 'prev' | 'next';
  } = $props();

  let kind = $derived(item.chapter ? `Chapter ${item.chapter}` : item.kind);
</script>

{#snippet arrow(direction: 'left' | 'right')}
  <svg class="title-arrow" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d={direction === 'left' ? 'M13 8H4m4-4L4 8l4 4' : 'M3 8h9m-4-4 4 4-4 4'}
      stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
  </svg>
{/snippet}

{#snippet directionBadge()}
  {#if rel}<span class="chapter-direction">{rel === 'prev' ? 'Previous' : 'Next'}</span>{/if}
{/snippet}

<a class="result" class:recommendation class:illustrated={item.thumbnail} class:large-cover={item.largeCover || item.coverImage} href={item.href} {rel}>
  {#if item.thumbnail}
    <div class="card-artwork">
      <img src={item.thumbnail} alt="" width="320" height="213" loading={eager ? 'eager' : 'lazy'} decoding="async"
        srcset={item.coverImage ? `${item.thumbnail} 320w, ${item.coverImage} 1200w` : undefined}
        sizes={item.coverImage ? '(max-width: 600px) calc(100vw - 2rem), 192px' : undefined}
        data-shared-transition={item.coverTransition} />
      {@render directionBadge()}
    </div>
  {:else}
    {@render directionBadge()}
  {/if}
  <div class="item-copy">
    <div class="item-content">
      <svelte:element this={heading} class="item-title" data-shared-transition={item.titleTransition}>
        {#if rel === 'prev'}{@render arrow('left')}{/if}
        {item.title}
        {#if rel !== 'prev'}{@render arrow('right')}{/if}
      </svelte:element>
      {#if item.description}<p class="description">{item.description}</p>{/if}
      <p class="metadata">
        <span>{kind}</span>
        {#if item.details && !recommendation}<span>{item.details}</span>{/if}
        {#if item.seriesStatus}<span>{seriesStatusLabel[item.seriesStatus]}</span>{/if}
        <time datetime={dateValue(item.date)}>{dateLabel(item.date)}</time>
      </p>
      {#if recommendation && item.details}<p class="credits">{item.details}</p>{/if}
    </div>
  </div>
</a>

<style>
  .result { --card-surface: var(--surface); display: flex; gap: 1.05rem; align-items: center; min-height: 5.75rem; padding: .85rem 1rem; background: var(--card-surface); border-radius: 1.15rem; text-decoration: none; transition: background 170ms ease, transform 170ms ease; }
  .result:hover, .result:focus-visible { --card-surface: var(--inset); }
  .result:active { transform: scale(.992); }
  .card-artwork { position: relative; flex: none; width: 6.15rem; }
  .card-artwork img { display: block; width: 100%; height: 4rem; object-fit: cover; border-radius: .65rem; }
  .result.illustrated { align-items: flex-start; padding: .6rem .9rem .6rem .6rem; }
  .result[rel='prev'].illustrated { padding-inline: .9rem .6rem; }
  .result[rel='prev'] .card-artwork { order: 1; }
  .large-cover .card-artwork { width: clamp(9rem, 20vw, 12rem); }
  .large-cover img { height: auto; aspect-ratio: 3 / 2; }
  .item-copy { min-width: 0; flex: 1; }
  .result[rel] { position: relative; }
  .result[rel]:not(.illustrated) { padding-block-start: 3.25rem; }
  .chapter-direction { position: absolute; z-index: 1; inset-block-start: .55rem; inset-inline-start: 50%; transform: translateX(-50%); padding: .16rem .62rem; border-radius: 2rem; background: var(--accent); color: var(--bg); font-size: .85rem; font-weight: 700; }
  .metadata { margin: .55rem 0 0; display: flex; align-items: baseline; flex-wrap: wrap; gap: .2rem .65rem; color: var(--muted); font-size: .88rem; }
  .metadata span:first-child { color: var(--lavender); }
  .item-title { width: fit-content; margin: .13rem 0 0; font-size: clamp(1.12rem, 3vw, 1.45rem); font-weight: 700; line-height: 1.12; letter-spacing: -.035em; overflow-wrap: anywhere; }
  .title-arrow { --arrow-shift: .18rem; display: inline-block; margin-inline-start: .25em; vertical-align: -.06em; color: var(--lavender); transition: transform 170ms ease, color 170ms ease; }
  [rel='prev'] .title-arrow { --arrow-shift: -.18rem; margin-inline: 0 .25em; }
  .result:hover .title-arrow, .result:focus-visible .title-arrow { color: var(--accent); transform: translateX(var(--arrow-shift)); }
  .description { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; margin: .42rem 0 0; color: var(--muted); font: italic 1rem/1.4 var(--reading); }
  .recommendation .item-copy { align-self: stretch; display: flex; }
  .recommendation .item-content { display: flex; flex: 1; flex-direction: column; min-width: 0; }
  .credits { margin: auto 0 0; padding-block-start: .45rem; color: var(--muted); font-size: .88rem; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  @media (max-width: 600px) {
    .item-title { font-size: 1.3rem; }
    .large-cover.illustrated, .large-cover.illustrated[rel='prev'] {
      --cover-inset: .6rem;
      position: relative;
      isolation: isolate;
      display: grid;
      align-content: end;
      min-height: clamp(12.5rem, 58vw, 17rem);
      padding: var(--cover-inset);
      overflow: hidden;
    }
    .card-artwork { position: static; }
    .large-cover .card-artwork { display: contents; }
    .large-cover img {
      position: absolute;
      inset: var(--cover-inset);
      z-index: -1;
      width: calc(100% - 2 * var(--cover-inset));
      height: calc(100% - 2 * var(--cover-inset));
      border-radius: .65rem;
    }
    .chapter-direction { inset-block-start: .95rem; }
    .result[rel]:not(.large-cover) { padding-block-start: 3.25rem; }
    .result[rel].illustrated.large-cover { padding-block-start: 3.25rem; }
    .large-cover.illustrated .item-content {
      position: relative;
      isolation: isolate;
      padding: .75rem .45rem .4rem;
    }
    .large-cover .item-content::before {
      content: '';
      position: absolute;
      inset: -3.25rem 0 0;
      z-index: -1;
      pointer-events: none;
      border-radius: 0 0 .65rem .65rem;
      background: linear-gradient(to bottom, transparent, color-mix(in srgb, var(--card-surface) 92%, transparent) 3.25rem, var(--card-surface));
    }
  }
  @media (max-width: 560px) {
    .result { gap: .65rem; }
    .result:not(.large-cover) .card-artwork { width: 4.5rem; }
    .result:not(.large-cover) img { height: 3.75rem; }
  }
</style>
