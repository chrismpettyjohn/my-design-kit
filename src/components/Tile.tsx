import {Dynamic} from 'solid-js/web';
import {cx, px} from '../utils/cx';
import {Show, type JSX} from 'solid-js';

export const COLOR_NAMES = ['orange', 'cyan', 'green', 'indigo', 'graphite', 'red', 'blue', 'teal', 'yellow', 'pink', 'purple', 'gray'] as const;

export type GradientName = (typeof COLOR_NAMES)[number];

const isName = (c: string): c is GradientName => (COLOR_NAMES as readonly string[]).includes(c);

export const gradient = (c: GradientName | (string & {})) => (isName(c) ? `var(--dk-grad-${c})` : c);

export const solidColor = (c: GradientName | (string & {})) => (isName(c) ? `var(--dk-${c === 'graphite' ? 'gray' : c})` : c);

export function IconTile(props: {color?: GradientName | (string & {}); size?: number; round?: boolean; soft?: boolean; muted?: boolean; children: JSX.Element}) {
  return (
    <span
      class={cx('dk-icon-tile', props.round && 'round', props.soft && 'soft', props.muted && 'muted')}
      style={{
        '--dk-tile-c': props.soft && props.color ? solidColor(props.color) : undefined,
        background: !props.soft && props.color ? gradient(props.color) : undefined,
        '--dk-tile-size': px(props.size),
      }}
    >
      {props.children}
    </span>
  );
}

const hue = (name: string) => [...name].reduce((h, ch) => h + ch.charCodeAt(0) * 37, 0) % 360;

export function Avatar(props: {name: string; src?: string | null; size?: number}) {
  return (
    <span class="dk-avatar" role="img" aria-label={props.name} style={{background: `hsl(${hue(props.name)} 70% 60%)`, '--dk-avatar-size': px(props.size)}}>
      <Show when={props.src} fallback={props.name.slice(0, 1).toUpperCase()}>
        <img src={props.src!} alt="" />
      </Show>
    </span>
  );
}

export function Portrait(props: {src: string; alt?: string; size?: number; href?: string}) {
  return (
    <Dynamic component={props.href ? 'a' : 'span'} href={props.href} class="dk-portrait" style={{'--dk-portrait-size': px(props.size)}}>
      <img src={props.src} alt={props.alt ?? ''} width={props.size ?? 96} height={props.size ?? 96} />
    </Dynamic>
  );
}

export function LogoTile(props: {src?: string; initials?: string; background?: string; fit?: 'contain' | 'cover' | 'fill'}) {
  return (
    <div class={cx('dk-logo-tile', props.fit !== 'contain' && props.fit)} style={{'background-color': props.background}} aria-hidden="true">
      <Show when={props.src} fallback={<span>{props.initials}</span>}>
        <img src={props.src} alt="" loading="lazy" />
      </Show>
    </div>
  );
}
