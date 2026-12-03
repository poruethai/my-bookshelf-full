import { ImageFormat, Skia } from '@shopify/react-native-skia';
import { translate } from '@/i18n';
import type { DraftImage, ImageAdjustments } from '@/types/image';
import { adjustmentMatrix, hasAdjustments } from './imageAdjustments';
import { newDraftFile } from './imageService';

/**
 * Bakes brightness/contrast into a new JPEG on-device using Skia.
 * Returns the input unchanged when no adjustment is set.
 */
export async function applyAdjustments(image: DraftImage, adjustments: ImageAdjustments): Promise<DraftImage> {
  if (!hasAdjustments(adjustments)) return image;

  const data = await Skia.Data.fromURI(image.uri);
  const source = Skia.Image.MakeImageFromEncoded(data);
  if (!source) throw new Error(translate('editor.readFailed'));

  const width = source.width();
  const height = source.height();
  const surface = Skia.Surface.MakeOffscreen(width, height);
  if (!surface) throw new Error(translate('editor.processFailed'));

  const paint = Skia.Paint();
  paint.setColorFilter(Skia.ColorFilter.MakeMatrix(adjustmentMatrix(adjustments)));
  surface.getCanvas().drawImage(source, 0, 0, paint);
  surface.flush();

  const snapshot = surface.makeImageSnapshot().makeNonTextureImage();
  if (!snapshot) throw new Error(translate('editor.processFailed'));
  const base64 = snapshot.encodeToBase64(ImageFormat.JPEG, 92);

  const file = newDraftFile('jpg');
  file.create();
  file.write(base64, { encoding: 'base64' });
  return { uri: file.uri, width, height };
}
