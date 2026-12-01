import { navigate } from 'astro:transitions/client';
import { storyHref, type StoryValues } from './interactive-stories';

interface Snapshot {
  id: string;
  scene: string;
  values: StoryValues;
}

interface SceneConfig {
  id: string;
  scene: string;
  sceneIds: string[];
  initial: StoryValues;
}

interface Choice {
  to: string;
  when?: StoryValues;
  set?: StoryValues;
}

function validSnapshot(value: unknown, config: SceneConfig): value is Snapshot {
  if (!value || typeof value !== 'object') return false;
  const { id, scene, values } = value as Partial<Snapshot>;
  return id === config.id && typeof scene === 'string' && config.sceneIds.includes(scene)
    && !!values && typeof values === 'object' && !Array.isArray(values)
    && Object.values(values).every((item) => typeof item === 'string' || typeof item === 'boolean');
}

function matches(values: StoryValues, conditions?: StoryValues) {
  return Object.entries(conditions ?? {}).every(([key, value]) => Object.hasOwn(values, key) && values[key] === value);
}

function setupStory() {
  const root = document.querySelector<HTMLElement>('[data-interactive-story]');
  if (!root) return;
  const config: SceneConfig = JSON.parse(root.dataset.interactiveStory!);
  const { id, scene, initial } = config;
  const storageKey = `between-fragments:interactive:${id}`;
  let saved: Snapshot | undefined;
  try {
    const candidate: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (validSnapshot(candidate, config)) saved = candidate;
  } catch {
    // History still carries the current run when storage is unavailable.
  }

  const historySnapshot: unknown = history.state?.interactiveStory;
  const active = validSnapshot(historySnapshot, config) && historySnapshot.scene === scene
    ? historySnapshot
    : saved?.scene === scene && scene !== 'start' ? saved : undefined;
  const values = active?.values ?? initial;
  const available = scene === 'start' || !!active;

  function save(snapshot: Snapshot) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(snapshot));
    } catch {
      // The reader can continue using the current tab.
    }
  }

  function setHistory(snapshot: Snapshot) {
    history.replaceState({ ...history.state, interactiveStory: snapshot }, '');
  }

  if (active) {
    setHistory(active);
    save(active);
  }

  root.querySelector<HTMLElement>('[data-story-play]')!.hidden = !available;
  root.querySelector<HTMLElement>('[data-story-start-required]')!.hidden = available;
  if (!available) return;

  for (const passage of root.querySelectorAll<HTMLElement>('[data-story-when]')) {
    passage.hidden = !matches(values, JSON.parse(passage.dataset.storyWhen!));
  }

  let moving = false;
  async function advance(targetScene: string, snapshot?: Snapshot) {
    if (moving) return;
    moving = true;
    try {
      // Retain the state before the choice in the current history entry.
      setHistory({ id, scene, values });
      const target = new URL(storyHref(id, targetScene), location.origin);
      if (target.pathname === location.pathname && !location.search) target.searchParams.set('repeat', '1');
      await navigate(target.href, { state: { interactiveStory: snapshot } });
    } finally {
      moving = false;
    }
  }

  let availableChoices = 0;
  for (const button of root.querySelectorAll<HTMLButtonElement>('[data-story-choice]')) {
    const choice: Choice = JSON.parse(button.dataset.storyChoice!);
    button.hidden = !matches(values, choice.when);
    if (!button.hidden) availableChoices++;
    button.onclick = () => advance(choice.to, { id, scene: choice.to, values: { ...values, ...choice.set } });
  }

  const choices = root.querySelector<HTMLElement>('[data-story-choices]');
  if (choices) choices.hidden = availableChoices === 0;

  const resume = root.querySelector<HTMLButtonElement>('[data-story-resume]')!;
  resume.hidden = scene !== 'start' || !!active || !saved;
  resume.onclick = () => { if (saved) void advance(saved.scene, saved); };

  const restart = root.querySelector<HTMLButtonElement>('[data-story-restart]')!;
  restart.hidden = scene === 'start' && !active && availableChoices > 0 && !saved;
  restart.onclick = () => {
    if (moving) return;
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Restart also works with browser history alone.
    }
    if (scene !== 'start') {
      void advance('start');
      return;
    }
    const state = { ...history.state };
    delete state.interactiveStory;
    history.replaceState(state, '');
    setupStory();
  };
}

document.addEventListener('astro:page-load', setupStory);
window.addEventListener('pageshow', (event) => { if (event.persisted) setupStory(); });
setupStory();
