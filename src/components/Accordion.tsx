import {CellContent} from './List';
import {createContext, createSignal, onCleanup, onMount, Show, useContext, type JSX} from 'solid-js';

type AccordionItem = {el: HTMLDetailsElement; body: () => HTMLElement | undefined; isOpen: () => boolean; close: (ms?: number) => void};
type AccordionLink = Set<AccordionItem>;
const AccordionLinkContext = createContext<AccordionLink | undefined>();

const ACC_MS = 380;
const ACC_MS_MAX = 700;
const ACC_GAP = 12;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const reducedMotion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : undefined;
const duration = (px: number) => (reducedMotion?.matches ? 0 : Math.min(ACC_MS_MAX, ACC_MS + Math.sqrt(Math.max(0, px - 100)) * 10));

function tween(ms: number, frame: (k: number, t: number) => void, done?: () => void) {
  if (ms <= 0) {
    frame(1, 1);
    done?.();
    return;
  }
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / ms);
    frame(easeOut(t), t);
    if (t < 1) requestAnimationFrame(step);
    else done?.();
  };
  requestAnimationFrame(step);
}

const othersOpen = (link: AccordionLink | undefined, el: HTMLDetailsElement) =>
  link ? [...link].filter(o => o.el !== el && o.isOpen() && !o.el.contains(el)) : [];

function scroller(el: HTMLElement) {
  for (let n = el.parentElement; n; n = n.parentElement) {
    const y = getComputedStyle(n).overflowY;
    if ((y === 'auto' || y === 'scroll') && n.scrollHeight > n.clientHeight) return n;
  }
  return document.scrollingElement as HTMLElement;
}

function scrollAlongside(el: HTMLElement, closed: {el: HTMLElement; height: number}[], ms: number) {
  const before = closed.filter(
    c => c.el.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING && !closed.some(o => o !== c && o.el.contains(c.el)),
  );
  const shrink = before.reduce((sum, c) => sum + c.height, 0);
  const sc = scroller(el);
  const top = sc === document.scrollingElement ? 0 : sc.getBoundingClientRect().top;
  const from = sc.scrollTop;
  const to = Math.max(0, from + el.getBoundingClientRect().top - top - shrink - ACC_GAP);
  if (Math.abs(to - from) < 1) return;
  tween(ms, k => (sc.scrollTop = from + (to - from) * k));
}

export function Accordion(props: {label: JSX.Element; value?: JSX.Element; open?: boolean; onToggle?: (open: boolean) => void; children: JSX.Element}) {
  const link = useContext(AccordionLinkContext);
  let el!: HTMLDetailsElement;
  let body: HTMLDivElement | undefined;
  let run = 0;
  const [shown, setShown] = createSignal(!!props.open);
  const [target, setTarget] = createSignal(!!props.open);

  const prepareOpen = () => {
    if (!shown()) {
      el.open = true;
      setShown(true);
      if (!body?.isConnected) return 0;
      body.style.height = '0px';
      body.style.overflow = 'hidden';
      body.style.opacity = '0';
    }
    return body?.isConnected ? body.scrollHeight - body.offsetHeight : 0;
  };

  const animate = (open: boolean, ms?: number) => {
    if (open === target()) return;
    const token = ++run;
    setTarget(open);
    props.onToggle?.(open);
    if (open) prepareOpen();
    const b = body;
    if (!b?.isConnected) return;
    const from = b.offsetHeight;
    const to = open ? b.scrollHeight : 0;
    const fadeFrom = Number(b.style.opacity || (open ? 0 : 1));
    const fadeTo = open ? 1 : 0;
    b.style.height = `${from}px`;
    b.style.overflow = 'hidden';
    tween(
      ms ?? duration(Math.abs(to - from)),
      (k, t) => {
        if (token !== run) return;
        b.style.height = `${from + (to - from) * k}px`;
        b.style.opacity = String(fadeFrom + (fadeTo - fadeFrom) * (open ? t : k));
      },
      () => {
        if (token !== run) return;
        b.style.height = '';
        b.style.overflow = '';
        b.style.opacity = '';
        if (!open) {
          el.open = false;
          setShown(false);
        }
      },
    );
  };

  const item: AccordionItem = {el: undefined!, body: () => body, isOpen: target, close: ms => animate(false, ms)};
  onMount(() => {
    item.el = el;
    link?.add(item);
  });
  onCleanup(() => link?.delete(item));

  const onClick = (e: MouseEvent) => {
    e.preventDefault();
    if (target()) return animate(false);
    const others = othersOpen(link, el);
    const closed = others.map(o => ({el: o.el, height: o.body()?.offsetHeight ?? 0}));
    const ms = duration(Math.max(prepareOpen(), ...closed.map(c => c.height)));
    others.forEach(o => o.close(ms));
    animate(true, ms);
    scrollAlongside(el, closed, ms);
  };
  const onToggle = () => {
    if (!el.open) return;
    othersOpen(link, el).forEach(o => o.close());
    if (!target()) {
      setTarget(true);
      setShown(true);
      props.onToggle?.(true);
    }
  };
  return (
    <details ref={el} class="dk-acc" classList={{closing: !target()}} open={props.open} onToggle={onToggle}>
      <summary class="dk-cell" onClick={onClick}>
        <CellContent title={props.label} value={props.value} chevron />
      </summary>
      <Show when={shown()}>
        <div ref={body} class="dk-acc-body">
          {props.children}
        </div>
      </Show>
    </details>
  );
}

export function AccordionGroup(props: {children: JSX.Element}) {
  const link = useContext(AccordionLinkContext) ?? new Set<AccordionItem>();
  return <AccordionLinkContext.Provider value={link}>{props.children}</AccordionLinkContext.Provider>;
}
