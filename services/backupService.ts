import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { translate } from '@/i18n';
import { notifyDataChanged } from '@/database/events';
import type { Db } from '@/database/types';
import { buildBackup, parseBackup, restoreBackupData, type BackupFile } from './backupData';
import { IMAGE_ROOT } from './imageService';

/**
 * Backup = one JSON file containing all tables and the photos (base64).
 * The file is created locally and handed to the OS share sheet, so the user
 * decides where it goes (Files, AirDrop, USB …). Nothing is uploaded by the app.
 */
export async function exportBackup(db: Db): Promise<{ fileUri: string; bookCount: number; shared: boolean }> {
  const backup = await buildBackup(db, async (relativePath) => {
    const file = new File(Paths.document, relativePath);
    return file.exists ? file.base64() : null;
  });
  const stamp = new Date().toISOString().slice(0, 10);
  const file = new File(Paths.cache, `my-bookshelf-backup-${stamp}.json`);
  if (file.exists) file.delete();
  file.create();
  file.write(JSON.stringify(backup));

  let shared = false;
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'application/json',
      dialogTitle: translate('settings.shareDialog'),
      UTI: 'public.json',
    });
    shared = true;
  }
  return { fileUri: file.uri, bookCount: backup.data.books.length, shared };
}

/** Lets the user pick a backup file and validates it. Returns null if cancelled. */
export async function pickBackup(): Promise<BackupFile | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/plain', '*/*'],
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (result.canceled) return null;
  const asset = result.assets[0];
  if (!asset) return null;
  const text = await new File(asset.uri).text();
  return parseBackup(text);
}

/** Restores a validated backup, replacing all current data and photos. */
export async function restoreBackup(db: Db, backup: BackupFile): Promise<void> {
  // 1. Write photos to a staging folder first so a failure leaves current data untouched.
  const staging = new Directory(Paths.document, 'restore-staging');
  if (staging.exists) staging.delete();
  staging.create({ intermediates: true });
  try {
    for (const image of backup.data.book_images) {
      if (!image.data_base64) continue;
      const target = new File(staging, image.file_path);
      const parent = target.parentDirectory;
      if (!parent.exists) parent.create({ intermediates: true, idempotent: true });
      target.create();
      target.write(image.data_base64, { encoding: 'base64' });
    }

    // 2. Replace database content in one transaction.
    await restoreBackupData(db, backup);

    // 3. Replace photo files.
    const live = new Directory(Paths.document, IMAGE_ROOT);
    if (live.exists) live.delete();
    for (const image of backup.data.book_images) {
      const staged = new File(staging, image.file_path);
      if (!staged.exists) continue;
      const destination = new File(Paths.document, image.file_path);
      const parent = destination.parentDirectory;
      if (!parent.exists) parent.create({ intermediates: true, idempotent: true });
      staged.move(destination);
    }
  } finally {
    if (staging.exists) staging.delete();
    notifyDataChanged();
  }
}
