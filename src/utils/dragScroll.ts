import {createClickSwallow, DRAG_PX} from './gesture';

export function dragScroll(el: HTMLElement) {
  let start: {x: number; left: number} | null = null;
  const swallow = createClickSwallow();
  el.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    start = {x: e.clientX, left: el.scrollLeft};
    swallow.reset();
  });
  el.addEventListener('pointermove', e => {
    if (!start) return;
    const dx = e.clientX - start.x;
    if (!el.classList.contains('dragging')) {
      if (Math.abs(dx) < DRAG_PX) return;
      swallow.arm();
      el.setPointerCapture(e.pointerId);
      el.classList.add('dragging');
    }
    el.scrollLeft = start.left - dx;
  });
  const end = () => {
    start = null;
    el.classList.remove('dragging');
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('click', swallow.listener, true);
}
