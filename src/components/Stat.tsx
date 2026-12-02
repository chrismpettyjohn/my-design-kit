import {cx} from '../utils/cx';
import {Dynamic} from 'solid-js/web';
import {slots} from '../utils/slots';
import {Show, type JSX} from 'solid-js';

export function StatGrid(props: {columns?: number; class?: string; children: JSX.Element}) {
  return (
    <div class={cx('dk-stats', props.class)} style={{'--dk-stats-cols': props.columns}}>
      {props.children}
    </div>
  );
}

export type StatState = 'alert' | 'stale' | 'empty';

export function Stat(props: {
  icon?: JSX.Element;
  color?: string;
  value?: JSX.Element;
  unit?: JSX.Element;
  label: JSX.Element;
  sub?: JSX.Element;
  progress?: number;
  tone?: 'ok' | 'warn' | 'bad';
  state?: StatState;
  softIcon?: boolean;
  onClick?: () => void;
  class?: string;
}) {
  const s = slots(props, ['icon', 'value', 'unit', 'sub']);
  return (
    <Dynamic
      component={props.onClick ? 'button' : 'div'}
      type={props.onClick ? 'button' : undefined}
      class={cx('dk-stat', props.tone, props.state, props.softIcon && 'soft', props.class)}
      style={{'--dk-stat-c': props.color}}
      onClick={() => props.onClick?.()}
    >
      <div class="dk-stat-top">
        <Show when={s.icon()}>
          <span class="dk-stat-icon">{s.icon()}</span>
        </Show>
        <Show when={s.value() != null}>
          <span class="dk-stat-value">
            {s.value()}
            <Show when={s.unit()}>
              <small>{s.unit()}</small>
            </Show>
          </span>
        </Show>
      </div>
      <Show when={props.progress != null}>
        <Meter value={props.progress!} />
      </Show>
      <div class="dk-stat-text">
        <span class="dk-stat-label">{props.label}</span>
        <Show when={s.sub()}>
          <span class="dk-stat-sub">{s.sub()}</span>
        </Show>
      </div>
    </Dynamic>
  );
}

export function Meter(props: {value: number; color?: string; label?: string}) {
  const v = () => Math.max(0, Math.min(1, props.value));
  return (
    <div
      class="dk-meter"
      role="meter"
      aria-label={props.label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v() * 100)}
      style={{'--dk-meter-c': props.color}}
    >
      <span style={{'--dk-meter-v': v()}} />
    </div>
  );
}
