import { useEffect } from 'react';
import { imageDraftStore } from '@/stores/imageDraftStore';
import type { DraftImage, ImageTarget } from '@/types/image';

/** Receives images finished in the editor screen and hands them to the form. */
export function useImageDrafts(onDraft: (target: ImageTarget, draft: DraftImage) => void) {
  useEffect(() => {
    const deliver = () => {
      for (const target of ['cover', 'spine'] as const) {
        const draft = imageDraftStore.take(target);
        if (draft) onDraft(target, draft);
      }
    };
    deliver();
    return imageDraftStore.subscribe(deliver);
  }, [onDraft]);
}
