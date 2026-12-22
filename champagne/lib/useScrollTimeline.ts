// Batch measurements before writing any SVG transforms. Only currently
// visible chapters need intermediate frames during a long jump.
type Track = {
  el: HTMLElement;
  lead: number;
  shown: number;
  target: number;
  seek: (p: number) => void;
};
const tracks = new Set<Track>();
let frame = 0,
  dirty = false,
  previous = 0;
function update(now: number) {
  frame = 0;
  const dt = previous ? Math.min(80, now - previous) : 16.67;
  const ease = 1 - Math.exp(-dt / 90);
  if (dirty) {
    const height = window.innerHeight;
    for (const item of tracks) {
      const { top, height: h } = item.el.getBoundingClientRect();
      const lead = item.lead * height;
      item.target = Math.max(
        0,
        Math.min(1, (lead - top) / Math.max(1, h - height + lead)),
      );
      if ((top >= height || top + h < 0) && item.target !== item.shown)
        item.shown = NaN;
    }
    dirty = false;
  }
  let pending = false;
  for (const item of tracks) {
    if (item.shown === item.target) continue;
    const gap = item.target - item.shown;
    const jump = !Number.isFinite(gap) || Math.abs(gap) < 0.00065;
    item.shown = jump ? item.target : item.shown + gap * ease;
    item.seek(item.shown);
    if (!jump) pending = true;
  }
  previous = pending ? now : 0;
  if (pending) frame = requestAnimationFrame(update);
}
function invalidate() {
  dirty = true;
  if (!frame) frame = requestAnimationFrame(update);
}
export function followScroll(
  el: HTMLElement,
  lead: number,
  seek: (p: number) => void,
) {
  const item: Track = { el, lead, seek, shown: NaN, target: 0 };
  tracks.add(item);
  window.addEventListener("scroll", invalidate, { passive: true });
  window.addEventListener("resize", invalidate);
  const observer = new ResizeObserver(invalidate);
  observer.observe(el);
  observer.observe(document.body);
  invalidate();
  return () => {
    observer.disconnect();
    tracks.delete(item);
    if (tracks.size) return;
    window.removeEventListener("scroll", invalidate);
    window.removeEventListener("resize", invalidate);
    cancelAnimationFrame(frame);
    frame = previous = 0;
  };
}
