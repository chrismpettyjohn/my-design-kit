import {slots} from '../utils/slots';
import {Icon} from './icons';
import {Cell, Group, ListSection} from './List';
import {px} from '../utils/cx';
import {createAction} from '../utils/action';
import {createEffect, createMemo, createSignal, For, onCleanup, Show, type JSX} from 'solid-js';

type StackEntry = {close: () => void};
const [sheetStack, setSheetStack] = createSignal<StackEntry[]>([]);

export type SheetProps = {
  open: boolean;
  onClose: () => void;
  onCancel?: () => void;
  title?: JSX.Element;
  done?: JSX.Element;
  closeButton?: boolean;
  closeLabel?: string;
  cancelLabel?: string;
  backLabel?: string;
  width?: number;
  locked?: boolean;
  children: JSX.Element;
};

export function Sheet(props: SheetProps) {
  let el!: HTMLDialogElement;
  const entry: StackEntry = {close: () => props.onClose()};
  const depth = createMemo(() => (props.open ? sheetStack().indexOf(entry) : -1));
  const nested = () => depth() > 0;
  const covered = createMemo(() => depth() >= 0 && depth() < sheetStack().length - 1);
  const [popped, setPopped] = createSignal(false);
  createEffect(() => {
    if (props.open && !el.open) {
      setSheetStack(s => [...s, entry]);
      el.showModal();
    } else if (!props.open && el.open) {
      setSheetStack(s => s.filter(e => e !== entry));
      el.close();
    }
  });
  createEffect<boolean>(was => {
    const now = covered();
    if (was && !now) setPopped(true);
    return now;
  }, false);
  onCleanup(() => setSheetStack(s => s.filter(e => e !== entry)));
  const dismissAll = () => [...sheetStack()].reverse().forEach(e => e.close());
  const cancel = () => (props.onCancel ?? props.onClose)();
  return (
    <dialog
      ref={el}
      class="dk-sheet"
      classList={{nested: nested(), covered: covered(), popped: popped()}}
      style={{'--dk-sheet-width': px(props.width)}}
      onAnimationEnd={e => e.target === el && setPopped(false)}
      onKeyDown={e => e.key === 'Escape' && props.locked && e.preventDefault()}
      onCancel={e => props.locked && e.preventDefault()}
      onClose={() => props.open && props.onClose()}
      onClick={e => e.target === el && !props.locked && dismissAll()}
    >
      <Show when={props.open}>
        <header class="dk-sheet-bar">
          <Show
            when={nested()}
            fallback={
              <Show when={props.closeButton !== false} fallback={<div />}>
                <button type="button" onClick={cancel}>
                  {props.done ? (props.cancelLabel ?? 'Cancel') : (props.closeLabel ?? 'Close')}
                </button>
              </Show>
            }
          >
            <button type="button" class="dk-sheet-back" onClick={cancel}>
              {Icon.chevron()}
              {props.backLabel ?? 'Back'}
            </button>
          </Show>
          <h2>{props.title}</h2>
          <div>{props.done}</div>
        </header>
        <div class="dk-sheet-body">{props.children}</div>
      </Show>
    </dialog>
  );
}

export function SheetHero(props: {art?: JSX.Element; title: JSX.Element; sub?: JSX.Element; children?: JSX.Element}) {
  const s = slots(props, ['sub']);
  return (
    <div class="dk-sheet-hero">
      {props.art}
      <h1>{props.title}</h1>
      <Show when={s.sub()}>
        <p>{s.sub()}</p>
      </Show>
      {props.children}
    </div>
  );
}

export type SheetAction = {label: string; danger?: boolean} & ({run: () => void; expand?: never} | {expand: () => JSX.Element; run?: never});

export function ActionSheet(props: {open: boolean; onClose: () => void; title?: JSX.Element; actions: SheetAction[]}) {
  const [openLabel, setOpenLabel] = createSignal<string | null>(null);
  createEffect(() => {
    if (!props.open) setOpenLabel(null);
  });
  return (
    <Sheet open={props.open} onClose={props.onClose} title={props.title} closeButton={false}>
      <Group>
        <For each={props.actions}>
          {a => (
            <>
              <Cell
                action={!a.danger}
                danger={a.danger}
                aria-expanded={a.expand ? openLabel() === a.label : undefined}
                onClick={() => {
                  if (a.expand) setOpenLabel(openLabel() === a.label ? null : a.label);
                  else {
                    props.onClose();
                    a.run();
                  }
                }}
              >
                {a.label}
              </Cell>
              <Show when={a.expand && openLabel() === a.label}>{a.expand!()}</Show>
            </>
          )}
        </For>
      </Group>
    </Sheet>
  );
}

export const formValue = (e: SubmitEvent, name: string) => String(new FormData(e.currentTarget as HTMLFormElement).get(name) ?? '').trim();

export function FormSheet(props: {
  open: boolean;
  title: JSX.Element;
  onClose: () => void;
  onSubmit: (e: SubmitEvent) => Promise<unknown>;
  doneLabel?: string;
  foot?: JSX.Element;
  before?: JSX.Element;
  after?: JSX.Element;
  children: JSX.Element;
}) {
  const {busy, error, setError, run} = createAction();
  let form!: HTMLFormElement;
  return (
    <Sheet
      open={props.open}
      title={props.title}
      onClose={() => {
        setError('');
        props.onClose();
      }}
      done={
        <button type="button" disabled={busy()} onClick={() => form.requestSubmit()}>
          {props.doneLabel ?? 'Done'}
        </button>
      }
    >
      <form
        ref={form}
        onSubmit={e => {
          e.preventDefault();
          void run(() => props.onSubmit(e));
        }}
      >
        {props.before}
        <ListSection foot={error() ? <span class="dk-error">{error()}</span> : props.foot}>{props.children}</ListSection>
        <button hidden />
      </form>
      {props.after}
    </Sheet>
  );
}
