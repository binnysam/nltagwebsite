"use client";

import { useEffect } from "react";

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
/** Below this width every distance is halved. */
const SMALL = 561;

/** The band a picture belongs to: its progress across the screen drives the movement. */
const area = (el: HTMLElement) => el.closest<HTMLElement>("[data-parallax-area]") ?? el;

type Mover = (el: HTMLElement, scroll: number, screen: number, scale: number) => void;

/** `data-parallax` values. Distances in CSS pixels; transform and opacity only. */
const movers: Record<string, Mover> = {
  /** Opening words: drift down behind the figure and fade. */
  lead(el, scroll, _screen, scale) {
    el.style.transform = `translate3d(0, ${scroll * 0.3 * scale}px, 0)`;
    el.style.opacity = String(clamp(1 - scroll / 420, 0, 1));
    el.style.pointerEvents = scroll > 400 ? "none" : "";
  },
  /** Opening figure: moves a little slower than the page. */
  figure(el, scroll, _screen, scale) {
    el.style.transform = `translate3d(0, ${clamp(scroll * 0.1 * scale, 0, 90)}px, 0)`;
  },
  /** Portrait: rises into its band as the band arrives. */
  rise(el, _scroll, screen, scale) {
    const top = area(el).getBoundingClientRect().top;
    const seen = clamp((screen - top) / (screen * 0.69), 0, 1);
    el.style.transform = `translate3d(0, ${(1 - seen) * 56 * scale}px, 0)`;
  },
  /** Standing figure: slides slowly past while its band crosses the screen. */
  drift(el, _scroll, screen, scale) {
    const box = area(el).getBoundingClientRect();
    const seen = clamp((screen - box.top) / (screen + box.height), 0, 1);
    el.style.transform = `translate3d(0, ${(seen - 0.5) * 90 * scale}px, 0)`;
  },
};

/**
 * Scroll movement of the public site: `data-reveal` blocks fade in once, `data-parallax` pictures
 * drift. Renders nothing. Pages are complete without it: only blocks that start below the screen
 * are hidden, and with "reduce motion" it does nothing at all.
 */
export function PageMotion() {
  useEffect(() => {
    if (typeof window.matchMedia !== "function" || typeof IntersectionObserver !== "function") return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)"); // token-audit-ignore: a media query, not a style value
    if (still.matches) return;

    const kind = (el: HTMLElement) => (el.dataset.reveal?.endsWith("card") ? "-card" : "");
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const el = e.target as HTMLElement;
        el.dataset.reveal = `in${kind(el)}`;
        seen.unobserve(el);
      }
    }, { rootMargin: "0px 0px -8% 0px" }); // token-audit-ignore: observer margin in the form the browser API needs
    const waiting: HTMLElement[] = [];
    for (const el of document.querySelectorAll<HTMLElement>("[data-reveal]")) {
      const box = el.getBoundingClientRect();
      // Cards further along a sideways row would only appear while it is being scrolled: leave them.
      if (box.top < window.innerHeight || box.left >= window.innerWidth) continue;
      el.dataset.reveal = `wait${kind(el)}`;
      waiting.push(el);
      seen.observe(el);
    }

    const moving = [...document.querySelectorAll<HTMLElement>("[data-parallax]")].flatMap((el) => {
      const move = movers[el.dataset.parallax ?? ""];
      return move ? [{ el, move }] : [];
    });
    let frame = 0;
    const draw = () => {
      frame = 0;
      const scale = window.innerWidth < SMALL ? 0.5 : 1;
      for (const { el, move } of moving) move(el, Math.max(0, window.scrollY), window.innerHeight, scale);
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const clear = () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      for (const { el } of moving) { el.style.transform = ""; el.style.opacity = ""; el.style.pointerEvents = ""; }
      for (const el of waiting) el.dataset.reveal = kind(el) ? "card" : "";
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
    if (moving.length) {
      window.addEventListener("scroll", ask, { passive: true });
      window.addEventListener("resize", ask);
      draw();
    }
    // Turning on "reduce motion" while a page is open stops everything at once.
    still.addEventListener("change", clear, { once: true });
    return () => { still.removeEventListener("change", clear); clear(); };
  }, []);
  return null;
}
