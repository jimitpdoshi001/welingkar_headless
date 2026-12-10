/**
 * Scrolls a horizontal row by whole cards, so an arrow click never leaves a card
 * cut in half. Step = distance between the first two cards (card width + gap);
 * moves as many whole cards as fit in the visible width (at least one).
 */
export function scrollRowByItems(el: HTMLElement | null, dir: 1 | -1) {
  if (!el) return;
  const [a, b] = Array.from(el.children) as HTMLElement[];
  const step = a && b ? b.offsetLeft - a.offsetLeft : a?.offsetWidth || el.clientWidth;
  if (step <= 0) return;
  const count = Math.max(1, Math.floor((el.clientWidth + 1) / step));
  // Snap the target to a card boundary (rounding fixes sub-pixel drift).
  const current = Math.round(el.scrollLeft / step);
  el.scrollTo({ left: (current + dir * count) * step, behavior: "smooth" });
}
