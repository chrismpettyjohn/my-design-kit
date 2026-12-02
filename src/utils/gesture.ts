export const DRAG_PX = 5;
export const SWIPE_PX = 50;

export function createClickSwallow() {
  let armed = false;
  return {
    arm: () => (armed = true),
    reset: () => (armed = false),
    listener: {
      capture: true,
      handleEvent(e: MouseEvent) {
        if (!armed) return;
        armed = false;
        e.stopPropagation();
        e.preventDefault();
      },
    },
  };
}

export function createSwipe(onSwipe: (step: 1 | -1) => void) {
  let x: number | null = null;
  const swallow = createClickSwallow();
  return {
    onPointerDown: (e: PointerEvent) => {
      x = e.clientX;
      swallow.reset();
    },
    onPointerUp: (e: PointerEvent) => {
      if (x == null) return;
      const dx = e.clientX - x;
      x = null;
      if (Math.abs(dx) < SWIPE_PX) return;
      swallow.arm();
      onSwipe(dx > 0 ? -1 : 1);
    },
    onPointerCancel: () => (x = null),
    'on:click': swallow.listener,
  };
}
