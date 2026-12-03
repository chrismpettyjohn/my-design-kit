import {Icon} from './icons';
import {PillButton} from './Button';
import {createSwipe} from '../utils/gesture';
import {createEffect, createMemo, createSelector, createSignal, For, on, Show} from 'solid-js';
import {addDays, addMonths, daysInMonth, dayKey, isFuture, longDay, midnight, monthOf, weekday, weekOf} from '../utils/date';

const MAX_DOTS = 3;
const STEP: Record<string, number> = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7};
const MONTH = new Intl.DateTimeFormat(undefined, {month: 'long'});
const MONTH_YEAR = new Intl.DateTimeFormat(undefined, {month: 'long', year: 'numeric'});

export type DayPickerProps = {
  selected: Date;
  onSelect: (d: Date) => void;
  dots?: (d: Date) => string[];
  describe?: (d: Date) => string;
  allowFuture?: boolean;
};

const blocked = (p: DayPickerProps, d: Date) => !p.allowFuture && isFuture(d);
const sameTime = (a: Date, b: Date) => a.getTime() === b.getTime();

function createSlide(page: () => Date) {
  const [dir, setDir] = createSignal(0);
  createEffect(on(page, (n, prev) => prev != null && setDir(Math.sign(n.getTime() - prev.getTime()))));
  return dir;
}

const arrowKeys = (p: DayPickerProps) => (e: KeyboardEvent) => {
  const n = STEP[e.key];
  if (!n) return;
  e.preventDefault();
  const next = addDays(p.selected, n);
  if (blocked(p, next)) return;
  const group = e.currentTarget as HTMLElement;
  p.onSelect(next);
  queueMicrotask(() => group.querySelector<HTMLElement>('[aria-checked="true"]')?.focus());
};

function DayCell(p: {picker: DayPickerProps; day: Date; picked: boolean; dow?: boolean}) {
  const extra = () => p.picker.describe?.(p.day);
  const label = longDay(p.day);
  return (
    <button
      type="button"
      role="radio"
      class="dk-cal-day"
      classList={{today: dayKey(p.day) === dayKey(new Date())}}
      aria-checked={p.picked}
      aria-label={extra() ? `${label}, ${extra()}` : label}
      tabindex={p.picked ? 0 : -1}
      disabled={blocked(p.picker, p.day)}
      onClick={() => p.picker.onSelect(p.day)}
    >
      <Show when={p.dow}>
        <span class="dk-cal-dow">{weekday(p.day)}</span>
      </Show>
      <span class="dk-cal-num">{p.day.getDate()}</span>
      <span class="dk-cal-dots">
        <For each={p.picker.dots?.(p.day).slice(0, MAX_DOTS)}>{c => <i style={{background: c}} />}</For>
      </span>
    </button>
  );
}

function Days(p: {picker: DayPickerProps; days: Date[]; dow?: boolean}) {
  const picked = createSelector(() => dayKey(p.picker.selected));
  return <For each={p.days}>{d => <DayCell picker={p.picker} day={d} picked={picked(dayKey(d))} dow={p.dow} />}</For>;
}

function NavButton(p: {unit: string; next?: boolean; disabled?: boolean; onClick: () => void}) {
  return (
    <button
      type="button"
      class="dk-cal-nav"
      classList={{next: p.next}}
      aria-label={`${p.next ? 'Next' : 'Previous'} ${p.unit}`}
      disabled={p.disabled}
      onClick={() => p.onClick()}
    >
      {Icon.chevron()}
    </button>
  );
}

export function WeekStrip(p: DayPickerProps) {
  const week = createMemo(() => weekOf(p.selected), undefined, {equals: sameTime});
  const days = createMemo(() => Array.from({length: 7}, (_, i) => addDays(week(), i)));
  const dir = createSlide(week);
  const atLatest = () => blocked(p, addDays(week(), 7));
  const shift = (n: number) => {
    if (n > 0 && atLatest()) return;
    const next = addDays(p.selected, 7 * n);
    p.onSelect(blocked(p, next) ? midnight(new Date()) : next);
  };
  return (
    <div class="dk-week" {...createSwipe(shift)}>
      <NavButton unit="week" onClick={() => shift(-1)} />
      <div class="dk-week-days" role="radiogroup" aria-label="Day" style={{'--dk-dir': dir()}} onKeyDown={arrowKeys(p)}>
        <Days picker={p} days={days()} dow />
      </div>
      <NavButton unit="week" next disabled={atLatest()} onClick={() => shift(1)} />
    </div>
  );
}

export function MonthCalendar(p: DayPickerProps & {todayLabel?: string}) {
  const month = createMemo(() => monthOf(p.selected), undefined, {equals: sameTime});
  const days = createMemo(() => Array.from({length: daysInMonth(month())}, (_, i) => addDays(month(), i)));
  const header = Array.from({length: 7}, (_, i) => weekday(addDays(weekOf(new Date()), i)));
  const dir = createSlide(month);
  const thisMonth = () => sameTime(month(), monthOf(new Date()));
  const title = () => (month().getFullYear() === new Date().getFullYear() ? MONTH : MONTH_YEAR).format(month());
  const today = () => p.onSelect(midnight(new Date()));
  const shift = (n: number) => {
    if (n > 0 && !p.allowFuture && thisMonth()) return;
    const next = addMonths(month(), n);
    if (sameTime(next, monthOf(new Date()))) today();
    else p.onSelect(next);
  };
  return (
    <div class="dk-month" {...createSwipe(shift)}>
      <div class="dk-month-head">
        <span class="dk-month-title" aria-live="polite">
          {title()}
        </span>
        <PillButton hidden={thisMonth()} onClick={today}>
          {p.todayLabel ?? 'Today'}
        </PillButton>
        <NavButton unit="month" onClick={() => shift(-1)} />
        <NavButton unit="month" next disabled={!p.allowFuture && thisMonth()} onClick={() => shift(1)} />
      </div>
      <div class="dk-month-grid" aria-hidden="true">
        <For each={header}>{d => <span class="dk-cal-dow">{d}</span>}</For>
      </div>
      <div class="dk-month-grid" role="radiogroup" aria-label="Day" style={{'--dk-dir': dir(), '--dk-lead': month().getDay()}} onKeyDown={arrowKeys(p)}>
        <Days picker={p} days={days()} />
      </div>
    </div>
  );
}
