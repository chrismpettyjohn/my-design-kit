import {Dynamic} from 'solid-js/web';
import {cx, px} from '../utils/cx';
import {splitProps, type JSX} from 'solid-js';

export type ButtonVariant = 'primary' | 'ink' | 'secondary' | 'gray' | 'tinted' | 'danger' | 'plain';
export type ButtonSize = 'sm' | 'md' | 'lg';

type Common = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  round?: boolean;
  icon?: JSX.Element;
  class?: string;
  children?: JSX.Element;
};

export type ButtonProps = Common &
  (({href?: undefined} & JSX.ButtonHTMLAttributes<HTMLButtonElement>) | ({href: string} & JSX.AnchorHTMLAttributes<HTMLAnchorElement>));

export function Button(props: ButtonProps) {
  const [own, rest] = splitProps(props, ['variant', 'size', 'block', 'round', 'icon', 'class', 'children']);
  const isLink = () => (rest as {href?: string}).href !== undefined;
  return (
    <Dynamic
      component={(isLink() ? 'a' : 'button') as 'button'}
      type={isLink() ? undefined : 'button'}
      {...(rest as JSX.ButtonHTMLAttributes<HTMLButtonElement>)}
      class={cx(
        'dk-btn',
        own.variant !== 'primary' && own.variant,
        own.size !== 'md' && own.size,
        own.block && 'block',
        own.round && 'round',
        own.class,
      )}
    >
      {own.icon}
      {own.children}
    </Dynamic>
  );
}

export function IconButton(
  props: {label: string; tinted?: boolean; spinning?: boolean; size?: number; children: JSX.Element} & Omit<
    JSX.ButtonHTMLAttributes<HTMLButtonElement>,
    'children'
  >,
) {
  const [own, rest] = splitProps(props, ['label', 'tinted', 'spinning', 'size', 'class', 'children', 'style']);
  return (
    <button
      type="button"
      aria-label={own.label}
      title={own.label}
      {...rest}
      class={cx('dk-icon-btn', own.tinted && 'tinted', own.spinning && 'spin', own.class)}
      style={{'--dk-icon-btn-size': px(own.size)}}
    >
      {own.children}
    </button>
  );
}

export function PillButton(props: {hidden?: boolean; onClick: () => void; children: JSX.Element}) {
  return (
    <button type="button" class="dk-pill-btn" disabled={props.hidden} aria-hidden={props.hidden} onClick={() => props.onClick()}>
      {props.children}
    </button>
  );
}
