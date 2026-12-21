import { useEffect, type RefObject } from "react";

/** Slide complete visible rows from alternating sides, with a three-second gap. */
export function useJobCardMotion(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !window.IntersectionObserver || !Element.prototype.animate) return;
    const selector = ".public-job-card, .jp-browse-options > a";
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const visible = new Set<HTMLElement>();
    const observed = new Set<HTMLElement>();
    const animations = new Map<HTMLElement, Animation>();
    let timer: ReturnType<typeof setTimeout> | null = null;
    let cursor = 0;
    const stop = () => {
      if (timer !== null) clearTimeout(timer);
      timer = null;
      animations.forEach((animation) => animation.cancel());
      animations.clear();
    };
    const canMove = () =>
      !preference.matches && !document.hidden && !document.querySelector('[aria-modal="true"]');
    const tick = () => {
      timer = null;
      if (!visible.size) return;
      const groups = new Map<HTMLElement, Map<number, HTMLElement[]>>();
      // Layout offsets remain stable while transforms animate; each grid numbers its own rows.
      for (const card of root.querySelectorAll<HTMLElement>(selector)) {
        if (!card.isConnected || !card.parentElement) continue;
        let rows = groups.get(card.parentElement);
        if (!rows) {
          rows = new Map();
          groups.set(card.parentElement, rows);
        }
        const top = Math.round(card.offsetTop);
        const row = rows.get(top) || [];
        row.push(card);
        rows.set(top, row);
      }
      const rows = Array.from(groups.values())
        .flatMap((group) =>
          Array.from(group.entries())
            .sort(([a], [b]) => a - b)
            .map(([, cards], index) => ({ cards, direction: index % 2 === 0 ? -1 : 1 })),
        )
        .filter(
          (row) =>
            row.cards.some((card) => visible.has(card)) &&
            !row.cards.some((card) => card.matches(":hover, :focus-within")),
        );
      let duration = 0;
      if (canMove() && rows.length) {
        const row = rows[cursor % rows.length];
        duration = 850;
        for (const card of row.cards) {
          const animation = card.animate(
            [
              { transform: `translateX(${row.direction * 42}px)`, opacity: 0.3 },
              { transform: "translateX(0)", opacity: 1 },
            ],
            { duration, easing: "cubic-bezier(.22,1,.36,1)" },
          );
          animations.set(card, animation);
          const clear = () => {
            if (animations.get(card) === animation) animations.delete(card);
          };
          animation.onfinish = clear;
          animation.oncancel = clear;
        }
        cursor++;
      }
      timer = setTimeout(tick, 3000 + duration);
    };
    const start = () => {
      if (visible.size && timer === null && canMove()) timer = setTimeout(tick, 100);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const card = entry.target as HTMLElement;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.15) visible.add(card);
          else {
            visible.delete(card);
            animations.get(card)?.cancel();
            animations.delete(card);
          }
        }
        if (!visible.size) {
          stop();
          cursor = 0;
        } else start();
      },
      { threshold: [0, 0.15] },
    );
    const sync = () => {
      const cards = new Set(root.querySelectorAll<HTMLElement>(selector));
      for (const card of observed)
        if (!cards.has(card)) {
          observer.unobserve(card);
          visible.delete(card);
          observed.delete(card);
          animations.get(card)?.cancel();
          animations.delete(card);
        }
      for (const card of cards)
        if (!observed.has(card)) {
          observer.observe(card);
          observed.add(card);
        }
      if (!visible.size) stop();
    };
    const pause = (event: Event) => {
      const card =
        event.target instanceof Element ? event.target.closest<HTMLElement>(selector) : null;
      if (card) {
        animations.get(card)?.cancel();
        animations.delete(card);
      }
    };
    const resume = () => {
      if (!canMove()) stop();
      else start();
    };
    sync();
    const mutations = new MutationObserver(sync);
    mutations.observe(root, { childList: true, subtree: true });
    root.addEventListener("pointerover", pause);
    root.addEventListener("focusin", pause);
    document.addEventListener("visibilitychange", resume);
    preference.addEventListener("change", resume);
    return () => {
      stop();
      observer.disconnect();
      mutations.disconnect();
      root.removeEventListener("pointerover", pause);
      root.removeEventListener("focusin", pause);
      document.removeEventListener("visibilitychange", resume);
      preference.removeEventListener("change", resume);
    };
  }, [rootRef]);
}
