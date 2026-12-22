import { useEffect, useRef, useState, type RefObject } from "react";

const chapelDuration = 3350;

// Manual input interrupts the guided tour.
export function useTour(root: RefObject<HTMLElement | null>) {
  const [playing, setPlaying] = useState(false);
  const start = useRef<() => void>(() => {});
  useEffect(() => {
    const main = root.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      running = false;
    let dwell = 0;
    let unfolding: HTMLElement | null = null;
    const finishCard = () => {
      unfolding?.removeAttribute("data-unfolding");
      unfolding = null;
    };
    const stop = () => {
      finishCard();
      window.clearTimeout(dwell);
      cancelAnimationFrame(frame);
      frame = 0;
      if (running) setPlaying(false);
      running = false;
    };
    const offset = (el: HTMLElement) =>
      el.getBoundingClientRect().top + window.scrollY;
    const chapterTop = (el: HTMLElement) =>
      offset(el) - parseFloat(getComputedStyle(el).scrollMarginTop);
    const end = (el: HTMLElement) =>
      offset(el) + Math.max(0, el.offsetHeight - window.innerHeight);
    const move = (y: number) =>
      window.scrollTo({ top: y, behavior: "instant" });
    const landing = (el: HTMLElement, fraction = el.dataset.landing) =>
      offset(el) + (end(el) - offset(el)) * Number(fraction);
    function glide(
      target: number | (() => number),
      duration: number,
      done?: () => void,
    ) {
      let y = typeof target === "number" ? target : target();
      let width = innerWidth,
        height = innerHeight;
      const a = scrollY;
      let before = performance.now(),
        elapsed = 0;
      function tick(now: number) {
        elapsed += Math.max(0, Math.min(64, now - before));
        before = now;
        const p = Math.min(1, elapsed / duration);
        // Mobile toolbars can resize the viewport during the glide.
        if (
          typeof target === "function" &&
          (width !== innerWidth || height !== innerHeight)
        ) {
          width = innerWidth;
          height = innerHeight;
          y = target();
        }
        move(a + (y - a) * p * p * (3 - 2 * p));
        if (p < 1) frame = requestAnimationFrame(tick);
        else {
          frame = 0;
          done?.();
        }
      }
      frame = requestAnimationFrame(tick);
    }
    const paper = main.querySelector<HTMLElement>("#top")!;
    const paperStop = () => landing(paper, paper.dataset.chapelStop);
    const stops = () => {
      const list = [paperStop(), end(paper)];
      main
        .querySelectorAll<HTMLElement>("#couple,#sunset,#families,#celebration,#rsvp,#blessing")
        .forEach((el) => {
          const top = chapterTop(el);
          const bottom = end(el);
          list.push(top);
          const count = bottom - top < 0.12 * innerHeight
            ? 0 : Math.ceil((bottom - top) / (0.8 * innerHeight));
          for (let i = 1; i <= count; i++)
            list.push(top + ((bottom - top) * i) / count);
        });
      const limit = document.documentElement.scrollHeight - innerHeight;
      return list.map((y) => Math.min(limit, y));
    };
    function next() {
      if (!running) return;
      const y = stops().find((value) => value > scrollY + 8);
      if (y === undefined) {
        stop();
        return;
      }
      glide(
        y,
        y === paperStop()
          ? chapelDuration
          : Math.max(
              1400,
              Math.min(4200, (2200 * (y - scrollY)) / innerHeight),
            ),
        () => {
          dwell = window.setTimeout(next, 2800);
        },
      );
    }
    start.current = () => {
      if (running) {
        stop();
        return;
      }
      if (motion.matches) return;
      stop();
      const last = document.documentElement.scrollHeight - innerHeight;
      if (scrollY >= last - 8) move(0);
      running = true;
      setPlaying(true);
      next();
    };
    function cancel(e: Event) {
      // A second tap must not strand the card between its closed and open states.
      // Guests can still take over by dragging, scrolling or navigating elsewhere.
      if (
        unfolding &&
        (e.type === "pointerdown" ||
          e.type === "touchstart" ||
          (e instanceof KeyboardEvent && e.repeat))
      )
        return;
      if (
        e.target instanceof Element &&
        e.target.closest("[data-playing]") &&
        (e.type === "pointerdown" ||
          e.type === "touchstart" ||
          (e instanceof KeyboardEvent && ["Enter", " "].includes(e.key)))
      )
        return;
      stop();
    }
    function navigate(e: MouseEvent) {
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey ||
        e.button !== 0 ||
        motion.matches ||
        !(e.target instanceof Element)
      )
        return;
      const button = e.target.closest<HTMLElement>("a[href^='#']");
      if (!button) return;
      const stopAt = button.dataset.stopAt;
      const anchor = stopAt ? null : button.getAttribute("href");
      const dest = anchor ? document.getElementById(anchor.slice(1)) : paper;
      if (!dest || unfolding === dest) {
        if (dest) e.preventDefault();
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      stop();
      if (stopAt) {
        unfolding = dest;
        dest.setAttribute("data-unfolding", "");
      }
      const target = () => stopAt ? landing(dest, stopAt) : chapterTop(dest);
      const distance = Math.abs(target() - scrollY) / innerHeight;
      glide(
        target,
        stopAt === paper.dataset.chapelStop
          ? chapelDuration
          : stopAt
            ? Math.min(2450, 850 + distance * 1200)
            : Math.min(850, 350 + distance * 180),
        () => {
          finishCard();
          if (anchor && location.hash !== anchor)
            history.replaceState(history.state, "", anchor);
          if (stopAt) {
            button.focus({ preventScroll: true });
            return;
          }
          if (!dest.hasAttribute("tabindex")) dest.tabIndex = -1;
          dest.focus({ preventScroll: true });
        },
      );
    }
    // Intercept only the original next-scene buttons. Let menu links
    // hide their menu through React before handling the jump.
    const click = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("nav a")) return;
      navigate(e);
    };
    const menuClick = (e: MouseEvent) => {
      if (
        e.target instanceof Element &&
        main.contains(e.target) &&
        e.target.closest("nav a")
      )
        navigate(e);
    };
    main.addEventListener("click", click, true);
    document.addEventListener("click", menuClick);
    const events = ["pointerdown", "touchstart", "touchmove", "keydown"];
    events.forEach((name) =>
      window.addEventListener(name, cancel, { passive: true }),
    );
    window.addEventListener("wheel", cancel, { passive: true });
    document.addEventListener("visibilitychange", stop);
    motion.addEventListener("change", stop);
    return () => {
      finishCard();
      cancelAnimationFrame(frame);
      window.clearTimeout(dwell);
      main.removeEventListener("click", click, true);
      document.removeEventListener("click", menuClick);
      events.forEach((name) => window.removeEventListener(name, cancel));
      window.removeEventListener("wheel", cancel);
      document.removeEventListener("visibilitychange", stop);
      motion.removeEventListener("change", stop);
    };
  }, [root]);
  return { playing, toggleTour: () => start.current() };
}
