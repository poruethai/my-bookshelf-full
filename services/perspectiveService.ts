import { FilterMode, ImageFormat, MipmapMode, Skia } from '@shopify/react-native-skia';
import { translate } from '@/i18n';
import type { DraftImage } from '@/types/image';
import { newDraftFile } from './imageService';
import { homography, isValidQuad, outputSize, quadFromRect, type Quad } from './perspective';

/**
 * Cuts the four-corner area out of the photo and straightens it into a flat
 * rectangle (like a document scanner), on-device with Skia.
 */
export async function warpQuad(image: DraftImage, quad: Quad, maxLongSide: number): Promise<DraftImage> {
  if (!isValidQuad(quad)) throw new Error(translate('editor.quadInvalid'));

  const data = await Skia.Data.fromURI(image.uri);
  const source = Skia.Image.MakeImageFromEncoded(data);
  if (!source) throw new Error(translate('editor.readFailed'));

  const { width, height } = outputSize(quad, maxLongSide);
  const surface = Skia.Surface.MakeOffscreen(width, height);
  if (!surface) throw new Error(translate('editor.processFailed'));

  const target = quadFromRect({ originX: 0, originY: 0, width, height });
  const canvas = surface.getCanvas();
  canvas.concat(Skia.Matrix(homography(quad, target)));
  const full = Skia.XYWHRect(0, 0, source.width(), source.height());
  canvas.drawImageRectOptions(source, full, full, FilterMode.Linear, MipmapMode.Linear, Skia.Paint());
  surface.flush();

  const snapshot = surface.makeImageSnapshot().makeNonTextureImage();
  if (!snapshot) throw new Error(translate('editor.processFailed'));
  const base64 = snapshot.encodeToBase64(ImageFormat.JPEG, 92);

  const file = newDraftFile('jpg');
  file.create();
  file.write(base64, { encoding: 'base64' });
  return { uri: file.uri, width, height };
}
