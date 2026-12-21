import { useEffect, type RefObject } from "react";

/** Animate one or two visible items on section entry, then leave a three-second gap. */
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
    let cycle = 0;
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
      const cards = Array.from(visible).filter(
        (card) => card.isConnected && !card.matches(":hover, :focus-within"),
      );
      let duration = 0;
      if (canMove() && cards.length) {
        const effects: Keyframe[][] = [
          [
            { transform: "translateX(-28px)", opacity: 0.35 },
            { transform: "translateX(0)", opacity: 1 },
          ],
          [
            { transform: "translateX(28px)", opacity: 0.35 },
            { transform: "translateX(0)", opacity: 1 },
          ],
          [
            { transform: "scale(0.94)", opacity: 0.4 },
            { transform: "scale(1)", opacity: 1 },
          ],
          [{ opacity: 0.25 }, { opacity: 1 }],
        ];
        const count = Math.min(2, cards.length);
        duration = 850 + (count - 1) * 100;
        for (let index = 0; index < count; index++) {
          const card = cards[(cursor + index) % cards.length];
          const animation = card.animate(effects[(cycle + index * 2) % effects.length], {
            duration: 850,
            delay: index * 100,
            easing: "cubic-bezier(.22,1,.36,1)",
          });
          animations.set(card, animation);
          const clear = () => {
            if (animations.get(card) === animation) animations.delete(card);
          };
          animation.onfinish = clear;
          animation.oncancel = clear;
        }
        cursor += count;
        cycle++;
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
        if (!visible.size) stop();
        else start();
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
