import { useEffect, useState } from 'react';
import { cachedImageUrl, imageUrl } from '@/services/webImageStore';

/** Web: loads the photo from IndexedDB and returns an object URL once it is ready. */
export function useImageUri(relativePath: string | null | undefined): string | null {
  const [loaded, setLoaded] = useState<{ path: string; url: string | null } | null>(null);

  useEffect(() => {
    if (!relativePath || cachedImageUrl(relativePath)) return;
    let cancelled = false;
    imageUrl(relativePath)
      .then((url) => {
        if (!cancelled) setLoaded({ path: relativePath, url });
      })
      .catch(() => {
        if (!cancelled) setLoaded({ path: relativePath, url: null });
      });
    return () => {
      cancelled = true;
    };
  }, [relativePath]);

  if (!relativePath) return null;
  return cachedImageUrl(relativePath) ?? (loaded?.path === relativePath ? loaded.url : null);
}
