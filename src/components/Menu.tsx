import {slots} from '../utils/slots';
import {Icon} from './icons';
import {cx, px} from '../utils/cx';
import {Dynamic} from 'solid-js/web';
import {onDismiss} from '../utils/dismiss';
import {createContext, createSignal, Show, splitProps, useContext, type JSX} from 'solid-js';

const MenuContext = createContext<{close: () => void}>();

export function Menu(props: {
  trigger: (p: {open: boolean; toggle: () => void}) => JSX.Element;
  align?: 'start' | 'end';
  minWidth?: number;
  children: JSX.Element;
}) {
  const [open, setOpen] = createSignal(false);
  let root: HTMLDivElement | undefined;
  const close = () => setOpen(false);
  onDismiss(() => root, close, open);
  return (
    <MenuContext.Provider value={{close}}>
      <div class="dk-menu" ref={root}>
        {props.trigger({
          get open() {
            return open();
          },
          toggle: () => setOpen(!open()),
        })}
        <Show when={open()}>
          <div class={cx('dk-menu-pop', props.align ?? 'end')} role="menu" style={{'min-width': px(props.minWidth)}}>
            {props.children}
          </div>
        </Show>
      </div>
    </MenuContext.Provider>
  );
}

export function MenuTrigger(props: {open: boolean; toggle: () => void; avatar?: JSX.Element; label?: JSX.Element}) {
  const s = slots(props, ['label']);
  return (
    <button type="button" class="dk-menu-trigger" aria-haspopup="menu" aria-expanded={props.open} onClick={() => props.toggle()}>
      {props.avatar}
      <Show when={s.label()}>
        <span class="dk-menu-trigger-label">{s.label()}</span>
      </Show>
    </button>
  );
}

export function MenuItem(
  props: {
    icon?: JSX.Element;
    checked?: boolean;
    danger?: boolean;
    active?: boolean;
    href?: string;
    keepOpen?: boolean;
    disabled?: boolean;
    onSelect?: () => void;
    children: JSX.Element;
  } & Omit<JSX.HTMLAttributes<HTMLElement>, 'onSelect' | 'ref'>,
) {
  const ctx = useContext(MenuContext);
  const [own, rest] = splitProps(props, ['icon', 'checked', 'danger', 'active', 'href', 'keepOpen', 'disabled', 'onSelect', 'children', 'class']);
  const s = slots(own, ['icon']);
  const select = (e: MouseEvent) => {
    if (own.disabled) return e.preventDefault();
    own.onSelect?.();
    if (!own.keepOpen) ctx?.close();
  };
  return (
    <Dynamic
      component={own.href ? 'a' : 'button'}
      type={own.href ? undefined : 'button'}
      href={own.href}
      role={own.checked === undefined ? 'menuitem' : 'menuitemradio'}
      aria-checked={own.checked}
      disabled={own.href ? undefined : own.disabled}
      aria-disabled={own.href && own.disabled ? true : undefined}
      {...rest}
      class={cx('dk-menu-item', own.danger && 'danger', own.active && 'active', own.class)}
      onClick={select}
    >
      <Show when={s.icon()}>
        <span class="dk-menu-item-icon">{s.icon()}</span>
      </Show>
      <span class="dk-menu-item-text">{own.children}</span>
      <Show when={own.checked}>{Icon.check()}</Show>
    </Dynamic>
  );
}

export const MenuHeader = (props: {title: JSX.Element; detail?: JSX.Element}) => (
  <div class="dk-menu-head">
    <span>{props.title}</span>
    <Show when={props.detail}>
      <span>{props.detail}</span>
    </Show>
  </div>
);

export const MenuLabel = (props: {children: JSX.Element}) => <div class="dk-menu-label">{props.children}</div>;

export const MenuSeparator = () => <div class="dk-menu-sep" role="separator" />;
