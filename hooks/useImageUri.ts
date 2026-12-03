import { resolveImageUri } from '@/services/imageService';

/** URI to show a stored book photo, or null when there is none. (Web: see useImageUri.web.ts) */
export function useImageUri(relativePath: string | null | undefined): string | null {
  return relativePath ? resolveImageUri(relativePath) : null;
}
