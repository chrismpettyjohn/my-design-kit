import {Dynamic} from 'solid-js/web';
import {cx, px} from '../utils/cx';
import {slots} from '../utils/slots';
import {For, Show, splitProps, type JSX} from 'solid-js';

export function Container(props: {narrow?: boolean; as?: 'main' | 'div' | 'section'; class?: string; children: JSX.Element}) {
  return (
    <Dynamic component={props.as ?? 'main'} class={cx('dk-container', props.narrow && 'narrow', props.class)}>
      {props.children}
    </Dynamic>
  );
}

export function Navbar(props: {brand: JSX.Element; tone?: 'plain' | 'tinted' | 'blur'; tint?: string; sticky?: boolean; children?: JSX.Element}) {
  const s = slots(props, ['children']);
  return (
    <header class={cx('dk-navbar', props.tone !== 'plain' && props.tone, props.sticky === false && 'static')} style={{'--dk-navbar-tint': props.tint}}>
      <div class="dk-navbar-inner">
        {props.brand}
        <Show when={s.children()}>
          <div class="dk-navbar-end">{s.children()}</div>
        </Show>
      </div>
    </header>
  );
}

export function Brand(props: {href?: string; mark?: JSX.Element; badge?: boolean; large?: boolean; name: JSX.Element; nameAs?: 'span' | 'h1'}) {
  const s = slots(props, ['mark']);
  return (
    <Dynamic component={props.href ? 'a' : 'span'} href={props.href} class={cx('dk-brand', props.large && 'large')}>
      <Show when={s.mark()}>
        <Show when={props.badge !== false} fallback={s.mark()}>
          <span class="dk-brand-badge">{s.mark()}</span>
        </Show>
      </Show>
      <Dynamic component={props.nameAs ?? 'span'} style={props.nameAs === 'h1' ? {font: 'inherit', 'letter-spacing': 'inherit'} : undefined}>
        {props.name}
      </Dynamic>
    </Dynamic>
  );
}

export type FooterLink = {label: string; href: string; rel?: string};

export function Footer(props: {start?: JSX.Element; links?: FooterLink[]; children?: JSX.Element}) {
  return (
    <footer class="dk-footer">
      <div class="dk-footer-inner">
        <span>{props.start}</span>
        <Show when={props.links?.length}>
          <ul>
            <For each={props.links}>
              {l => (
                <li>
                  <a href={l.href} rel={l.rel}>
                    {l.label}
                  </a>
                </li>
              )}
            </For>
          </ul>
        </Show>
        {props.children}
      </div>
    </footer>
  );
}

export function PageHead(props: {title?: JSX.Element; sub?: JSX.Element; lead?: JSX.Element; small?: boolean; children?: JSX.Element}) {
  const s = slots(props, ['title', 'sub', 'lead']);
  const text = () => (
    <div class="dk-page-head-text">
      <Show when={s.title()}>
        <h1>{s.title()}</h1>
      </Show>
      <Show when={s.sub()}>
        <p>{s.sub()}</p>
      </Show>
    </div>
  );
  return (
    <header class={cx('dk-page-head', props.small && 'small')}>
      <Show when={s.lead()} fallback={text()}>
        <div class="dk-page-head-text dk-page-head-lead">
          <span class="dk-lead">{s.lead()}</span>
          {text()}
        </div>
      </Show>
      {props.children}
    </header>
  );
}

export function Hero(props: {eyebrow?: JSX.Element; title?: JSX.Element; lede?: JSX.Element; actions?: JSX.Element; children?: JSX.Element}) {
  const s = slots(props, ['eyebrow', 'title', 'actions', 'lede']);
  return (
    <header class="dk-hero">
      <Show when={s.eyebrow()}>
        <span class="dk-hero-eyebrow dk-meta">{s.eyebrow()}</span>
      </Show>
      <Show when={s.title()}>
        <h1>{s.title()}</h1>
      </Show>
      <Show when={s.actions()}>
        <Actions>{s.actions()}</Actions>
      </Show>
      <Show when={s.lede()}>
        <Lede>{s.lede()}</Lede>
      </Show>
      {props.children}
    </header>
  );
}

export function Section(props: {heading?: JSX.Element; lede?: JSX.Element; aside?: JSX.Element; children?: JSX.Element} & JSX.HTMLAttributes<HTMLElement>) {
  const [own, rest] = splitProps(props, ['heading', 'lede', 'aside', 'children', 'class']);
  const s = slots(own, ['heading', 'lede', 'aside']);
  return (
    <section {...rest} class={cx('dk-section', own.class)}>
      <Show when={s.heading() || s.aside()}>
        <div class="dk-section-head">
          <div class="dk-section-heading">
            <Show when={s.heading()}>
              <h2>{s.heading()}</h2>
            </Show>
            <Show when={s.lede()}>
              <p class="dk-section-lede">{s.lede()}</p>
            </Show>
          </div>
          {s.aside()}
        </div>
      </Show>
      {own.children}
    </section>
  );
}

export const Lede = (props: {children: JSX.Element}) => <p class="dk-lede">{props.children}</p>;

export const Meta = (props: {as?: 'p' | 'span' | 'time'; datetime?: string; children: JSX.Element}) => (
  <Dynamic component={props.as ?? 'span'} class="dk-meta" datetime={props.datetime}>
    {props.children}
  </Dynamic>
);

export const Actions = (props: {children: JSX.Element}) => <div class="dk-actions">{props.children}</div>;

export const Prose = (props: {innerHTML?: string; children?: JSX.Element; class?: string}) => (
  <Show when={props.innerHTML !== undefined} fallback={<div class={cx('dk-prose', props.class)}>{props.children}</div>}>
    <div class={cx('dk-prose', props.class)} innerHTML={props.innerHTML} />
  </Show>
);

export const Stack = (props: {gap?: number; class?: string; children: JSX.Element}) => (
  <div class={cx('dk-stack', props.class)} style={{'--dk-stack-gap': px(props.gap)}}>
    {props.children}
  </div>
);

export const Row = (props: {gap?: number; class?: string; children: JSX.Element}) => (
  <div class={cx('dk-row', props.class)} style={{'--dk-row-gap': px(props.gap)}}>
    {props.children}
  </div>
);

export function AuthCard(props: {logo?: JSX.Element; title: JSX.Element; lede?: JSX.Element; error?: JSX.Element; children?: JSX.Element}) {
  const s = slots(props, ['logo', 'lede', 'error']);
  return (
    <div class="dk-auth">
      <div class="dk-auth-card">
        <Show when={s.logo()}>
          <span class="dk-auth-logo">{s.logo()}</span>
        </Show>
        <h1>{props.title}</h1>
        <Show when={s.lede()}>
          <p>{s.lede()}</p>
        </Show>
        <Show when={s.error()}>
          <p class="dk-error">{s.error()}</p>
        </Show>
        {props.children}
      </div>
    </div>
  );
}
