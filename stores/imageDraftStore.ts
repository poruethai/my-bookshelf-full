import type { DraftImage, ImageTarget } from '@/types/image';

type Listener = () => void;

let pending: Partial<Record<ImageTarget, DraftImage>> = {};
const listeners = new Set<Listener>();

/**
 * Hand-off between the image editor screen and the book form screen.
 * Only holds file URIs of temporary images; nothing is persisted here.
 */
export const imageDraftStore = {
  set(target: ImageTarget, draft: DraftImage) {
    pending = { ...pending, [target]: draft };
    listeners.forEach((l) => l());
  },
  take(target: ImageTarget): DraftImage | undefined {
    const draft = pending[target];
    if (draft) {
      const next = { ...pending };
      delete next[target];
      pending = next;
    }
    return draft;
  },
  clear() {
    pending = {};
  },
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
