import {slots} from '../utils/slots';
import {cx} from '../utils/cx';
import {Dynamic} from 'solid-js/web';
import {dragScroll} from '../utils/dragScroll';
import {createSignal, For, onCleanup, onMount, Show, splitProps, type JSX} from 'solid-js';

export function Segmented<T extends string>(props: {
  value: T;
  options: readonly T[] | readonly {value: T; label: JSX.Element}[];
  onChange: (v: T) => void;
  label?: string;
  disabled?: boolean;
  class?: string;
}) {
  const opts = () => props.options.map(o => (typeof o === 'string' ? {value: o, label: o as JSX.Element} : o));
  return (
    <div class={cx('dk-segmented', props.class)} role="radiogroup" aria-label={props.label} aria-disabled={props.disabled || undefined}>
      <For each={opts()}>
        {o => (
          <button
            type="button"
            role="radio"
            class="dk-segment"
            aria-checked={props.value === o.value}
            disabled={props.disabled}
            onClick={() => props.value !== o.value && props.onChange(o.value)}
          >
            {o.label}
          </button>
        )}
      </For>
    </div>
  );
}

export function Toggle(props: {checked: boolean; onChange: (v: boolean) => void; label?: string; disabled?: boolean}) {
  return (
    <button
      type="button"
      role="switch"
      class="dk-toggle"
      aria-checked={props.checked}
      aria-label={props.label}
      disabled={props.disabled}
      onClick={() => props.onChange(!props.checked)}
    />
  );
}

export function Field(props: {label?: JSX.Element; outline?: boolean; multiline?: boolean} & JSX.InputHTMLAttributes<HTMLInputElement>) {
  const [own, rest] = splitProps(props, ['label', 'outline', 'multiline', 'class']);
  const s = slots(own, ['label']);
  const control = () => (
    <Dynamic component={own.multiline ? 'textarea' : 'input'} {...rest} class={cx('dk-field', own.outline && 'outline', own.class)} />
  );
  return (
    <Show when={s.label()} fallback={control()}>
      <label class="dk-field-label">
        {s.label()}
        {control()}
      </label>
    </Show>
  );
}

export function SearchField(props: {value: string; onInput: (v: string) => void; placeholder?: string; label?: string}) {
  return (
    <input
      class="dk-search"
      type="search"
      autocomplete="off"
      placeholder={props.placeholder ?? 'Search'}
      aria-label={props.label ?? props.placeholder ?? 'Search'}
      value={props.value}
      onInput={e => props.onInput(e.currentTarget.value)}
    />
  );
}

const EDGE_PX = 2;

export function Scroller(props: {class?: string; label?: string; role?: JSX.HTMLAttributes<HTMLDivElement>['role']; children: JSX.Element}) {
  let track!: HTMLDivElement;
  const [prev, setPrev] = createSignal(false);
  const [next, setNext] = createSignal(false);
  let frame = 0;
  const measure = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      setPrev(track.scrollLeft > EDGE_PX);
      setNext(track.scrollLeft + track.clientWidth < track.scrollWidth - EDGE_PX);
    });
  };
  onMount(() => {
    dragScroll(track);
    const picked = track.querySelector<HTMLElement>('[aria-checked="true"]');
    if (picked) {
      const t = track.getBoundingClientRect();
      const r = picked.getBoundingClientRect();
      track.scrollLeft += r.left - t.left - (t.width - r.width) / 2;
    }
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    onCleanup(() => {
      ro.disconnect();
      cancelAnimationFrame(frame);
    });
  });
  return (
    <div
      ref={track}
      class={cx('dk-scroller', props.class)}
      classList={{'fade-l': prev(), 'fade-r': next()}}
      role={props.role ?? 'radiogroup'}
      aria-label={props.label}
      onScroll={measure}
    >
      {props.children}
    </div>
  );
}

export function SwatchPicker<T extends string>(props: {value: T; options: readonly {value: T; color: string; label: string}[]; onChange: (v: T) => void; label?: string}) {
  return (
    <Scroller class="dk-swatches" label={props.label ?? 'Color'}>
      <For each={props.options}>
        {o => (
          <button
            type="button"
            role="radio"
            class="dk-swatch"
            aria-checked={props.value === o.value}
            aria-label={o.label}
            title={o.label}
            style={{background: o.color}}
            onClick={() => props.onChange(o.value)}
          />
        )}
      </For>
    </Scroller>
  );
}

export function GlyphPicker<T extends string>(props: {
  value: T;
  options: readonly {value: T; glyph: () => JSX.Element; label: string}[];
  onChange: (v: T) => void;
  color?: string;
  label?: string;
}) {
  return (
    <Scroller class="dk-glyphs" label={props.label ?? 'Icon'}>
      <For each={props.options}>
        {o => (
          <button
            type="button"
            role="radio"
            class="dk-glyph"
            aria-checked={props.value === o.value}
            style={{'--dk-glyph-on': props.color}}
            onClick={() => props.onChange(o.value)}
          >
            <span class="dk-glyph-ic">{o.glyph()}</span>
            <span class="dk-glyph-label">{o.label}</span>
          </button>
        )}
      </For>
    </Scroller>
  );
}
