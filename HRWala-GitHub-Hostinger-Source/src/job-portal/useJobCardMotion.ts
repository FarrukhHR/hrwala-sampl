import { useEffect, type RefObject } from "react";

/** Small, occasional movements for visible jobs, without changing their layout. */
export function useJobCardMotion(rootRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !window.IntersectionObserver || !Element.prototype.animate) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const visible = new Set<HTMLElement>();
    const observed = new Set<HTMLElement>();
    const animations = new Map<HTMLElement, Animation>();
    let timer: ReturnType<typeof setTimeout>;
    let step = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const card = entry.target as HTMLElement;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.55) visible.add(card);
          else {
            visible.delete(card);
            animations.get(card)?.cancel();
            animations.delete(card);
          }
        }
      },
      { threshold: [0, 0.55] },
    );
    const sync = () => {
      const cards = new Set(root.querySelectorAll<HTMLElement>(".public-job-card"));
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
    };
    const stop = () => {
      animations.forEach((animation) => animation.cancel());
      animations.clear();
    };
    const pause = (event: Event) => {
      const card =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>(".public-job-card")
          : null;
      if (card) {
        animations.get(card)?.cancel();
        animations.delete(card);
      }
    };
    const tick = () => {
      let duration = 0;
      if (
        !preference.matches &&
        !document.hidden &&
        !document.querySelector('[aria-modal="true"]')
      ) {
        const cards = Array.from(visible).filter(
          (card) => card.isConnected && !card.matches(":hover, :focus-within"),
        );
        if (cards.length) {
          const card = cards[step % cards.length];
          const effects: Keyframe[][] = [
            [
              { transform: "translateX(-12px)", opacity: 0.72 },
              { transform: "translateX(0)", opacity: 1 },
            ],
            [
              { transform: "translateX(12px)", opacity: 0.72 },
              { transform: "translateX(0)", opacity: 1 },
            ],
            [
              { transform: "scale(0.97)", opacity: 0.75 },
              { transform: "scale(1)", opacity: 1 },
            ],
            [{ opacity: 0.62 }, { opacity: 1 }],
          ];
          duration = 850;
          const animation = card.animate(effects[step % effects.length], {
            duration,
            easing: "cubic-bezier(.22,1,.36,1)",
          });
          animations.set(card, animation);
          const clear = () => {
            if (animations.get(card) === animation) animations.delete(card);
          };
          animation.onfinish = clear;
          animation.oncancel = clear;
          step++;
        }
      }
      timer = setTimeout(tick, 3000 + duration);
    };
    const visibility = () => {
      if (document.hidden) stop();
    };
    sync();
    const mutations = new MutationObserver(sync);
    mutations.observe(root, { childList: true, subtree: true });
    timer = setTimeout(tick, 3000);
    root.addEventListener("pointerover", pause);
    root.addEventListener("focusin", pause);
    document.addEventListener("visibilitychange", visibility);
    preference.addEventListener("change", stop);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      mutations.disconnect();
      stop();
      root.removeEventListener("pointerover", pause);
      root.removeEventListener("focusin", pause);
      document.removeEventListener("visibilitychange", visibility);
      preference.removeEventListener("change", stop);
    };
  }, [rootRef]);
}
