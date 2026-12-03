import {slots} from '../utils/slots';
import {cx, px} from '../utils/cx';
import {For, Show, type JSX} from 'solid-js';

export type PostSummary = {href: string; title: string; description?: string; date?: Date};

const POST_DATE = new Intl.DateTimeFormat('en-US', {year: 'numeric', month: 'long', day: 'numeric'});
const formatDate = (d: Date) => POST_DATE.format(d);

export function PostList(props: {posts: readonly PostSummary[]; headingLevel?: 2 | 3; format?: (d: Date) => string}) {
  return (
    <ul class="dk-post-list">
      <For each={props.posts}>
        {post => (
          <li>
            <a href={post.href}>
              <Show when={post.date}>
                <time class="dk-meta" datetime={post.date!.toISOString()}>
                  {(props.format ?? formatDate)(post.date!)}
                </time>
              </Show>
              <Show when={props.headingLevel === 2} fallback={<h3>{post.title}</h3>}>
                <h2>{post.title}</h2>
              </Show>
              <Show when={post.description}>
                <p>{post.description}</p>
              </Show>
            </a>
          </li>
        )}
      </For>
    </ul>
  );
}

export function Timeline(props: {children: JSX.Element}) {
  return <ol class="dk-timeline">{props.children}</ol>;
}

export function TimelineItem(props: {logo?: JSX.Element; title: JSX.Element; meta?: JSX.Element; children?: JSX.Element}) {
  const s = slots(props, ['meta']);
  return (
    <li class="dk-timeline-item">
      {props.logo ?? <span />}
      <div class="dk-timeline-head">
        <h3>{props.title}</h3>
        <Show when={s.meta()}>
          <p class="dk-meta">{s.meta()}</p>
        </Show>
      </div>
      <div class="dk-timeline-body">{props.children}</div>
    </li>
  );
}

export function SpecGrid(props: {children: JSX.Element}) {
  return <dl class="dk-spec-grid">{props.children}</dl>;
}

export function Spec(props: {term: JSX.Element; description?: JSX.Element; children?: JSX.Element}) {
  const s = slots(props, ['description', 'children']);
  return (
    <div>
      <dt>{props.term}</dt>
      <Show when={s.description()}>
        <dd>{s.description()}</dd>
      </Show>
      <Show when={s.children()}>
        <dd>{s.children()}</dd>
      </Show>
    </div>
  );
}

export function Marquee<T>(props: {items: readonly T[]; children: (item: T, copy: boolean) => JSX.Element; slot?: number; duration?: number; label?: string; class?: string}) {
  return (
    <div
      class={cx('dk-marquee', props.class)}
      role="region"
      aria-label={props.label}
      style={{'--dk-marquee-slot': px(props.slot), '--dk-marquee-duration': props.duration ? `${props.duration}s` : undefined}}
    >
      <div class="dk-marquee-track">
        <For each={[false, true]}>
          {copy => (
            <ul aria-hidden={copy ? 'true' : undefined}>
              <For each={props.items}>{item => <li>{props.children(item, copy)}</li>}</For>
            </ul>
          )}
        </For>
      </div>
    </div>
  );
}
