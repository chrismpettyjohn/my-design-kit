import {slots} from '../utils/slots';
import {Icon} from './icons';
import {cx} from '../utils/cx';
import {Dynamic} from 'solid-js/web';
import {storage} from '../utils/storage';
import {copyText} from '../utils/clipboard';
import {createSignal, Show, splitProps, type JSX} from 'solid-js';

export function ListSection(props: {title?: JSX.Element; foot?: JSX.Element; collapse?: string; class?: string; children: JSX.Element}) {
  const s = slots(props, ['title', 'foot']);
  const foot = () => (
    <Show when={s.foot()}>
      <p class="dk-list-foot">{s.foot()}</p>
    </Show>
  );
  if (props.collapse) {
    const key = `dk-section:${props.collapse}`;
    const onToggle = (e: Event) => {
      const closed = !(e.currentTarget as HTMLDetailsElement).open;
      if (closed !== (storage.get(key) === 'closed')) storage.set(key, closed ? 'closed' : null);
    };
    return (
      <details class={cx('dk-list-section', props.class)} open={storage.get(key) !== 'closed'} onToggle={onToggle}>
        <summary class="dk-list-title">
          <span class="dk-list-title-text">{s.title()}</span>
          {Icon.chevron()}
        </summary>
        <div class="dk-group">{props.children}</div>
        {foot()}
      </details>
    );
  }
  return (
    <section class={cx('dk-list-section', props.class)}>
      <Show when={s.title()}>
        <div class="dk-list-title">{s.title()}</div>
      </Show>
      <div class="dk-group">{props.children}</div>
      {foot()}
    </section>
  );
}

export const Group = (props: {class?: string; children: JSX.Element}) => <div class={cx('dk-group', props.class)}>{props.children}</div>;

export type CellContentProps = {
  lead?: JSX.Element;
  title?: JSX.Element;
  detail?: JSX.Element;
  label?: JSX.Element;
  value?: JSX.Element;
  trailing?: JSX.Element;
  chevron?: boolean;
  checked?: boolean;
  children?: JSX.Element;
};

export function CellContent(props: CellContentProps) {
  const s = slots(props, ['lead', 'label', 'title', 'detail', 'value']);
  return (
    <>
      <Show when={s.lead()}>
        <span class="dk-cell-lead">{s.lead()}</span>
      </Show>
      <Show when={s.label()}>
        <span class="dk-cell-label">{s.label()}</span>
      </Show>
      <Show when={s.title() || s.detail()}>
        <span class="dk-cell-body">
          <span class="dk-cell-title">{s.title()}</span>
          <Show when={s.detail()}>
            <span class="dk-cell-detail">{s.detail()}</span>
          </Show>
        </span>
      </Show>
      {props.children}
      <Show when={s.value()}>
        <span class="dk-cell-value">{s.value()}</span>
      </Show>
      {props.trailing}
      <Show when={props.checked}>{Icon.check()}</Show>
      <Show when={props.chevron}>{Icon.chevron()}</Show>
    </>
  );
}

const CONTENT_KEYS = ['lead', 'title', 'detail', 'label', 'value', 'trailing', 'chevron', 'checked', 'children'] as const;

export type CellProps = CellContentProps & {
  indent?: boolean;
  action?: boolean;
  danger?: boolean;
  parent?: boolean;
  child?: boolean;
  stack?: boolean;
  href?: string;
  onClick?: JSX.EventHandler<HTMLElement, MouseEvent>;
  disabled?: boolean;
  class?: string;
} & Omit<JSX.HTMLAttributes<HTMLElement>, 'title' | 'onClick' | 'ref' | 'children'>;

export function Cell(props: CellProps) {
  const [content, own, rest] = splitProps(props, CONTENT_KEYS, ['indent', 'action', 'danger', 'parent', 'child', 'stack', 'href', 'onClick', 'disabled', 'class']);
  const lead = slots(content, ['lead']).lead;
  const tag = () => (own.href ? 'a' : own.onClick ? 'button' : 'div');
  return (
    <Dynamic
      component={tag() as 'div'}
      {...rest}
      {...(tag() === 'a' ? {href: own.href} : tag() === 'button' ? {type: 'button', disabled: own.disabled} : {})}
      onClick={own.onClick}
      class={cx(
        'dk-cell',
        !!lead() && 'lead',
        own.indent && 'indent',
        own.action && 'action',
        own.danger && 'danger',
        own.parent && 'parent',
        own.child && 'child',
        own.stack && 'stack',
        own.class,
      )}
    >
      <CellContent {...content} lead={lead()} />
    </Dynamic>
  );
}

export function CopyCell(props: {label: JSX.Element; value: string; copyLabel?: string; copiedLabel?: string; extra?: JSX.Element}) {
  const [done, setDone] = createSignal(false);
  return (
    <div class="dk-cell dk-copy-cell">
      <button
        type="button"
        class="dk-copy-hit"
        onClick={async e => {
          if (await copyText(props.value, e.currentTarget)) {
            setDone(true);
            setTimeout(() => setDone(false), 1500);
          }
        }}
      >
        <CellContent
          title={props.label}
          detail={<span class="dk-mono">{props.value}</span>}
          value={<span aria-live="polite">{done() ? (props.copiedLabel ?? 'Copied') : (props.copyLabel ?? 'Copy')}</span>}
        />
      </button>
      {props.extra}
    </div>
  );
}

const SWIPE_REVEAL = 80;
const SWIPE_SLOP = 8;

export function SwipeRow(props: {
  open: boolean;
  onOpen: (open: boolean) => void;
  onAction: () => void;
  actionLabel?: string;
  busy?: boolean;
  children: JSX.Element;
}) {
  const [drag, setDrag] = createSignal<number | null>(null);
  let start: {x: number; y: number; base: number} | null = null;
  let horizontal = false;

  const offset = () => drag() ?? (props.open ? -SWIPE_REVEAL : 0);

  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    start = {x: e.clientX, y: e.clientY, base: props.open ? -SWIPE_REVEAL : 0};
    horizontal = false;
  };
  const move = (e: PointerEvent) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!horizontal) {
      if (Math.abs(dy) > SWIPE_SLOP && Math.abs(dy) > Math.abs(dx)) return void (start = null);
      if (Math.abs(dx) < SWIPE_SLOP) return;
      horizontal = true;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    const x = start.base + dx;
    setDrag(x < -SWIPE_REVEAL ? -SWIPE_REVEAL + (x + SWIPE_REVEAL) / 3 : Math.min(0, x));
  };
  const up = () => {
    const d = drag();
    if (start && !horizontal && props.open) props.onOpen(false);
    else if (d != null) props.onOpen(d < -SWIPE_REVEAL / 2);
    start = null;
    horizontal = false;
    setDrag(null);
  };

  return (
    <div class="dk-cell dk-swipe">
      <button type="button" class="dk-swipe-action" tabindex={props.open ? 0 : -1} disabled={props.busy} onClick={() => props.onAction()}>
        {props.actionLabel ?? 'Delete'}
      </button>
      <div
        class="dk-swipe-content"
        classList={{dragging: drag() != null}}
        style={{transform: `translateX(${offset()}px)`}}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {props.children}
      </div>
    </div>
  );
}
