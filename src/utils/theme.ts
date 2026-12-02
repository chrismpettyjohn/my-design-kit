export type ColorScheme = 'auto' | 'light' | 'dark';
export type ThemeVariant = 'site' | 'app';

export function applyTheme(opts: {scheme?: ColorScheme; variant?: ThemeVariant}, root: HTMLElement = document.documentElement) {
  if (opts.scheme !== undefined) {
    if (opts.scheme === 'auto') root.removeAttribute('data-dk-scheme');
    else root.setAttribute('data-dk-scheme', opts.scheme);
  }
  if (opts.variant !== undefined) {
    if (opts.variant === 'site') root.removeAttribute('data-dk-variant');
    else root.setAttribute('data-dk-variant', opts.variant);
  }
}
