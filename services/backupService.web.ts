import * as DocumentPicker from 'expo-document-picker';
import { translate } from '@/i18n';
import { notifyDataChanged } from '@/database/events';
import type { Db } from '@/database/types';
import { buildBackup, parseBackup, restoreBackupData, type BackupFile } from './backupData';
import { IMAGE_ROOT } from './imageService.web';
import { base64ToBlob, blobToBase64, deletePrefix, getImage, putImage } from './webImageStore';

/**
 * Web version: same JSON backup format as the phone app. The file is handed to the
 * share sheet when the browser supports it (iPhone: Save to Files, AirDrop …),
 * otherwise downloaded.
 */
export async function exportBackup(db: Db): Promise<{ fileUri: string; bookCount: number; shared: boolean }> {
  const backup = await buildBackup(db, async (relativePath) => {
    const blob = await getImage(relativePath);
    return blob ? blobToBase64(blob) : null;
  });
  const stamp = new Date().toISOString().slice(0, 10);
  const name = `my-bookshelf-backup-${stamp}.json`;
  const file = new File([JSON.stringify(backup)], name, { type: 'application/json' });

  let shared = false;
  if (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: translate('settings.shareDialog') });
      shared = true;
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') shared = true; // user closed the sheet
    }
  }
  if (!shared) {
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }
  return { fileUri: name, bookCount: backup.data.books.length, shared };
}

export async function pickBackup(): Promise<BackupFile | null> {
  const result = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], multiple: false });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (!asset) return null;
  const text = asset.file ? await asset.file.text() : await (await fetch(asset.uri)).text();
  return parseBackup(text);
}

export async function restoreBackup(db: Db, backup: BackupFile): Promise<void> {
  try {
    await restoreBackupData(db, backup);
    await deletePrefix(`${IMAGE_ROOT}/`);
    for (const image of backup.data.book_images) {
      if (image.data_base64) await putImage(image.file_path, base64ToBlob(image.data_base64));
    }
  } finally {
    notifyDataChanged();
  }
}
