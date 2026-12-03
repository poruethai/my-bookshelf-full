type Listener = () => void;

const listeners = new Set<Listener>();

/** Notify hooks that stored data changed so they can reload. */
export function notifyDataChanged(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeDataChanged(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
