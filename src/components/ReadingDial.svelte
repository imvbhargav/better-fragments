<script lang="ts">
  let progress = $state(0);
  $effect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress = max > 0 ? Math.min(100, Math.round(scrollY / max * 100)) : 0;
    };
    update(); addEventListener('scroll', update, { passive: true });
    return () => removeEventListener('scroll', update);
  });
</script>
<div class="progress" aria-hidden="true" style:--progress={progress / 100}></div>
<style>
  .progress { position: fixed; inset: 0 0 auto; z-index: 10; height: 3px; background: var(--accent); transform: scaleX(var(--progress)); transform-origin: left; pointer-events: none; }
</style>
