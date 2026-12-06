type NotifyParams = {
  text: string;
  duration?: number;
};

type ToastListener = () => void;

let toasterReady = false;
const readyListeners = new Set<ToastListener>();
const pending: NotifyParams[] = [];

/** Subscribe to the first toast request so LazyToaster can mount on demand. */
export function onToastRequested(listener: ToastListener) {
  if (toasterReady) {
    listener();
    return () => {};
  }
  readyListeners.add(listener);
  // A toast fired before LazyToaster's effect subscribed would otherwise sit
  // in `pending` forever — notify immediately when there is already a queue.
  if (pending.length > 0) listener();
  return () => {
    readyListeners.delete(listener);
  };
}

export function markToasterReady() {
  if (toasterReady) return;
  toasterReady = true;
  for (const listener of readyListeners) listener();
  readyListeners.clear();

  if (pending.length === 0) return;
  void import('react-hot-toast').then((mod) => {
    for (const item of pending.splice(0)) {
      mod.default(item.text, {
        duration: item.duration ?? 5000,
        className: 'bg-(--color-bg-panel) shadow-(--shadow-md)',
        style: {
          padding: '10px 20px',
          color: 'var(--color-ink-2)',
          border: '1px solid var(--color-border)',
        },
      });
    }
  });
}

export const toast = ({ text, duration = 5000 }: NotifyParams) => {
  for (const listener of readyListeners) listener();

  if (!toasterReady) {
    pending.push({ text, duration });
    return;
  }

  void import('react-hot-toast').then((mod) => {
    mod.default(text, {
      duration,
      className: 'bg-(--color-bg-panel) shadow-(--shadow-md)',
      style: {
        padding: '10px 20px',
        color: 'var(--color-ink-2)',
        border: '1px solid var(--color-border)',
      },
    });
  });
};
