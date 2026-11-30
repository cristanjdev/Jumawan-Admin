/**
 * Skips reloading a list from Convex when it was loaded in the last few minutes. Opening a page again
 * reuses what's already in its store: the stores update their own lists after every create, update and
 * delete, so the list is still right. Each reload otherwise reads the whole table again (Convex free
 * plan database bandwidth). A page's refetch() still always reloads.
 */
const MAX_AGE_MS = 5 * 60_000;
const loaded = new Map<string, { at: number; params: string }>();

/**
 * Runs `load` unless `store` was loaded with the same `params` within MAX_AGE_MS and its last load
 * didn't fail. A failed load (the store's `error` is set) is always tried again.
 */
export function loadOnce(store: string, params: unknown[], load: () => unknown, failed: () => boolean) {
  const key = JSON.stringify(params);
  const last = loaded.get(store);
  if (last && last.params === key && Date.now() - last.at < MAX_AGE_MS && !failed()) return;

  // Marked before the request, so two components opening at once don't both load
  loaded.set(store, { at: Date.now(), params: key });
  Promise.resolve(load()).then(
    () => {
      if (failed()) loaded.delete(store);
    },
    () => loaded.delete(store),
  );
}
