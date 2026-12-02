export const cx = (...values: (string | false | null | undefined)[]) => values.filter(Boolean).join(' ');

export const px = (n: number | undefined) => (n == null ? undefined : `${n}px`);
