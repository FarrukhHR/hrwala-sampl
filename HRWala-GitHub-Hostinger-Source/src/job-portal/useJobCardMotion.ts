import { useEffect, type RefObject } from "react";

/** Each visible job grid owns its row sequence; card transforms cannot cancel its trigger. */
export function useJobCardMotion(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !window.IntersectionObserver) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const selector = ".jp-job-grid, .all-jobs-grid, .jp-browse-options";
    const states = new Map<
      HTMLElement,
      { active: boolean; next: number; timer: ReturnType<typeof setTimeout> | null }
    >();
    const moving = new Set<HTMLElement>();
    const clearCard = (card: HTMLElement) => {
      card.classList.remove("job-row-sliding");
      card.style.removeProperty("--job-row-shift");
      moving.delete(card);
    };
    const clearMotion = () => {
      for (const card of Array.from(moving)) clearCard(card);
    };
    const popupOpen = () =>
      Array.from(document.querySelectorAll<HTMLElement>('[aria-modal="true"], dialog[open]')).some(
        (dialog) => !dialog.hidden && dialog.getClientRects().length > 0,
      );
    const schedule = (grid: HTMLElement, delay = 100) => {
      const state = states.get(grid);
      if (state?.active && state.timer === null && !document.hidden && !preference.matches) {
        state.timer = setTimeout(() => tick(grid), delay);
      }
    };
    const tick = (grid: HTMLElement) => {
      const state = states.get(grid);
      if (!state) return;
      state.timer = null;
      if (!state.active || document.hidden || preference.matches) return;
      const groups = new Map<number, HTMLElement[]>();
      for (const card of Array.from(grid.children)) {
        if (!(card instanceof HTMLElement) || !card.matches(".public-job-card, a")) continue;
        const top = Math.round(card.offsetTop);
        const row = groups.get(top) || [];
        row.push(card);
        groups.set(top, row);
      }
      const rows = Array.from(groups.entries())
        .sort(([a], [b]) => a - b)
        .map(([, cards], index) => ({ cards, index }))
        .filter(({ cards }) =>
          cards.some((card) => {
            const rect = card.getBoundingClientRect();
            return rect.bottom > 0 && rect.top < window.innerHeight;
          }),
        );
      let animated = false;
      if (rows.length && !popupOpen()) {
        const row = rows.find((item) => item.index >= state.next) || rows[0];
        clearMotion();
        for (const card of row.cards) {
          if (card.matches(":focus-within")) continue;
          card.style.setProperty("--job-row-shift", row.index % 2 === 0 ? "-80px" : "80px");
          void card.offsetWidth;
          card.classList.add("job-row-sliding");
          moving.add(card);
          animated = true;
        }
        state.next = row.index + 1;
      }
      schedule(grid, animated ? 3850 : 3000);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const grid = entry.target as HTMLElement;
          const state = states.get(grid);
          if (!state) continue;
          state.active = entry.isIntersecting;
          if (state.active) schedule(grid);
          else {
            if (state.timer !== null) clearTimeout(state.timer);
            state.timer = null;
            state.next = 0;
            for (const card of Array.from(moving)) if (grid.contains(card)) clearCard(card);
          }
        }
      },
      { threshold: 0 },
    );
    const sync = () => {
      const grids = new Set(root.querySelectorAll<HTMLElement>(selector));
      for (const [grid, state] of states)
        if (!grids.has(grid)) {
          if (state.timer !== null) clearTimeout(state.timer);
          observer.unobserve(grid);
          states.delete(grid);
        }
      for (const grid of grids)
        if (!states.has(grid)) {
          states.set(grid, { active: false, next: 0, timer: null });
          observer.observe(grid);
        }
    };
    const pause = (event: Event) => {
      const card =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>(".job-row-sliding")
          : null;
      if (card) clearCard(card);
    };
    const finished = (event: Event) => {
      if (event.target instanceof HTMLElement && event.target.classList.contains("job-row-sliding"))
        clearCard(event.target);
    };
    const resume = () => {
      if (document.hidden || preference.matches) {
        clearMotion();
        for (const state of states.values()) {
          if (state.timer !== null) clearTimeout(state.timer);
          state.timer = null;
        }
      } else for (const grid of states.keys()) schedule(grid);
    };
    sync();
    const mutations = new MutationObserver(sync);
    mutations.observe(root, { childList: true, subtree: true });
    root.addEventListener("animationend", finished);
    root.addEventListener("pointerover", pause);
    root.addEventListener("focusin", pause);
    document.addEventListener("visibilitychange", resume);
    preference.addEventListener("change", resume);
    return () => {
      for (const state of states.values()) if (state.timer !== null) clearTimeout(state.timer);
      clearMotion();
      observer.disconnect();
      mutations.disconnect();
      root.removeEventListener("animationend", finished);
      root.removeEventListener("pointerover", pause);
      root.removeEventListener("focusin", pause);
      document.removeEventListener("visibilitychange", resume);
      preference.removeEventListener("change", resume);
    };
  }, [rootRef]);
}
