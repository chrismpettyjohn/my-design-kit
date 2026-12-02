import {cx} from '../utils/cx';
import {Dynamic} from 'solid-js/web';
import {slots} from '../utils/slots';
import {For, Show, splitProps, type JSX} from 'solid-js';

export type Tone = 'ok' | 'warn' | 'bad' | 'info' | 'neutral';

export function Badge(props: {tone?: Tone; class?: string; children: JSX.Element}) {
  return <span class={cx('dk-badge', props.tone !== 'neutral' && props.tone, props.class)}>{props.children}</span>;
}

export function Chip(props: {pressed?: boolean; onClick?: () => void; children: JSX.Element}) {
  return (
    <Dynamic
      component={props.onClick ? 'button' : 'span'}
      type={props.onClick ? 'button' : undefined}
      class="dk-chip"
      aria-pressed={props.onClick ? props.pressed : undefined}
      onClick={() => props.onClick?.()}
    >
      {props.children}
    </Dynamic>
  );
}

export function Chips(props: {items: readonly string[]; class?: string}) {
  return (
    <ul class={cx('dk-chips', props.class)}>
      <For each={props.items}>{item => <li class="dk-chip">{item}</li>}</For>
    </ul>
  );
}

export function StatusDot(props: {tone?: 'ok' | 'warn' | 'bad' | 'idle'; size?: 'sm' | 'lg'; corner?: boolean; label?: string}) {
  return (
    <span
      class={cx('dk-status-dot', props.tone, props.size === 'lg' && 'lg', props.corner && 'corner')}
      role={props.label ? 'img' : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : true}
    />
  );
}

export function Alert(props: {tone?: 'bad' | 'warn' | 'ok' | 'info'; icon?: JSX.Element; children: JSX.Element} & JSX.HTMLAttributes<HTMLDivElement>) {
  const [own, rest] = splitProps(props, ['tone', 'icon', 'children', 'class']);
  const s = slots(own, ['icon']);
  return (
    <div role="status" {...rest} class={cx('dk-alert', own.tone, own.class)}>
      <Show when={s.icon()}>
        <span class="dk-alert-icon">{s.icon()}</span>
      </Show>
      <div class="dk-alert-body">{own.children}</div>
    </div>
  );
}

export function EmptyState(props: {art?: JSX.Element; title: JSX.Element; children?: JSX.Element; action?: JSX.Element}) {
  const s = slots(props, ['art', 'children']);
  return (
    <div class="dk-empty">
      <Show when={s.art()}>
        <div class="dk-empty-art">{s.art()}</div>
      </Show>
      <h2>{props.title}</h2>
      <Show when={s.children()}>
        <p>{s.children()}</p>
      </Show>
      {props.action}
    </div>
  );
}
