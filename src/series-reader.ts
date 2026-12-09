document.addEventListener('astro:page-load', () => {
  const chapter = document.querySelector<HTMLElement>('[data-current-series][data-current-chapter]');
  const resume = document.querySelector<HTMLAnchorElement>('[data-continue-series][data-chapter-urls]');

  try {
    if (chapter?.dataset.currentSeries && chapter.dataset.currentChapter) {
      localStorage.setItem(`between-fragments:series:${chapter.dataset.currentSeries}`, chapter.dataset.currentChapter);
    }

    if (resume?.dataset.continueSeries && resume.dataset.chapterUrls) {
      const saved = localStorage.getItem(`between-fragments:series:${resume.dataset.continueSeries}`);
      const chapterUrls: string[] = JSON.parse(resume.dataset.chapterUrls);
      if (saved && chapterUrls.includes(saved)) {
        resume.href = saved;
        resume.hidden = false;
      }
    }
  } catch {
    // Start reading and the chapter list remain available when storage is blocked.
  }
});
