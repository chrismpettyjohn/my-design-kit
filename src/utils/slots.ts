import {children, type JSX} from 'solid-js';

type Slots<P, K extends keyof P> = {[k in K]-?: () => JSX.Element};

export function slots<P, K extends keyof P>(props: P, keys: readonly K[]): Slots<P, K> {
  const out = {} as Slots<P, K>;
  for (const k of keys) out[k] = children(() => props[k] as JSX.Element) as () => JSX.Element;
  return out;
}
