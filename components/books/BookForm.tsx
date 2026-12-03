import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Save } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Chip, SectionTitle, StarRating, TextField, ThemedText } from '@/components/common';
import { fromDateInput, parseOptionalInt, toDateInput } from '@/constants/format';
import { statusKey } from '@/constants/readingStatus';
import { useI18n } from '@/i18n/LanguageProvider';
import { useImageDrafts } from '@/hooks/useImageDrafts';
import { bookService, ValidationError, type ImageChanges } from '@/services/bookService';
import { useImageUri } from '@/hooks/useImageUri';
import { pickFromLibrary } from '@/services/imageService';
import { useTheme } from '@/theme';
import { READING_STATUSES, type BookImage, type BookWithDetails, type ReadingStatus, type ShelfWithCount } from '@/types/book';
import type { DraftImage, ImageTarget } from '@/types/image';
import { BookImagePicker } from './BookImagePicker';

type Slot = { kind: 'none' } | { kind: 'existing'; image: BookImage } | { kind: 'draft'; draft: DraftImage };

interface BookFormProps {
  book?: BookWithDetails;
  shelves: ShelfWithCount[];
  onSaved: (bookId: number) => void;
}

interface FormValues {
  title: string;
  author: string;
  isbn: string;
  publisher: string;
  pageCount: string;
  category: string;
  description: string;
  status: ReadingStatus;
  rating: number | null;
  dateAdded: string;
  shelfId: number | null;
}

type Errors = Partial<Record<keyof FormValues, string>>;

function initialValues(book: BookWithDetails | undefined, shelves: ShelfWithCount[]): FormValues {
  return {
    title: book?.title ?? '',
    author: book?.author ?? '',
    isbn: book?.isbn ?? '',
    publisher: book?.publisher ?? '',
    pageCount: book?.pageCount ? String(book.pageCount) : '',
    category: book?.category ?? '',
    description: book?.description ?? '',
    status: book?.status ?? 'want_to_read',
    rating: book?.rating ?? null,
    dateAdded: toDateInput(book?.createdAt ?? new Date().toISOString()),
    shelfId: book?.shelfId ?? shelves[0]?.id ?? null,
  };
}

const slotFrom = (image: BookImage | null | undefined): Slot => (image ? { kind: 'existing', image } : { kind: 'none' });

function slotUri(slot: Slot, storedUri: string | null): string | null {
  if (slot.kind === 'draft') return slot.draft.uri;
  if (slot.kind === 'existing') return storedUri;
  return null;
}

export function BookForm({ book, shelves, onSaved }: BookFormProps) {
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const { colors, spacing, status: statusColors } = useTheme();
  const [values, setValues] = useState<FormValues>(() => initialValues(book, shelves));
  const [slots, setSlots] = useState<Record<ImageTarget, Slot>>(() => ({
    cover: slotFrom(book?.cover),
    spine: slotFrom(book?.spine),
  }));
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const { t, shelfName } = useI18n();
  const storedUris: Record<ImageTarget, string | null> = {
    cover: useImageUri(slots.cover.kind === 'existing' ? slots.cover.image.filePath : null),
    spine: useImageUri(slots.spine.kind === 'existing' ? slots.spine.image.filePath : null),
  };

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  useImageDrafts(
    useCallback((target: ImageTarget, draft: DraftImage) => {
      setSlots((s) => ({ ...s, [target]: { kind: 'draft', draft } }));
    }, []),
  );

  const openCamera = (target: ImageTarget) => router.push({ pathname: '/camera', params: { target } });
  const openEditor = (target: ImageTarget, uri: string) =>
    router.push({ pathname: '/image-editor', params: { uri, target } });
  const openLibrary = async (target: ImageTarget) => {
    try {
      const image = await pickFromLibrary();
      if (image) openEditor(target, image.uri);
    } catch (e) {
      Alert.alert(t('form.libraryFailed'), e instanceof Error ? e.message : '');
    }
  };

  const imageChanges = (): ImageChanges => {
    const change = (target: ImageTarget): ImageChanges[ImageTarget] => {
      const slot = slots[target];
      const original = target === 'cover' ? book?.cover : book?.spine;
      if (slot.kind === 'draft') return { action: 'replace', draft: slot.draft };
      if (slot.kind === 'none' && original) return { action: 'remove' };
      return { action: 'keep' };
    };
    return { cover: change('cover'), spine: change('spine') };
  };

  const submit = async () => {
    const nextErrors: Errors = {};
    if (!values.title.trim()) nextErrors.title = t('form.titleRequired');
    const pageCount = parseOptionalInt(values.pageCount);
    if (pageCount === undefined || pageCount === 0) nextErrors.pageCount = t('form.pageCountInvalid');
    const createdAt = fromDateInput(values.dateAdded);
    if (!createdAt) nextErrors.dateAdded = t('form.dateInvalid');
    if (values.isbn.trim() && !/^[0-9Xx-\s]{10,17}$/.test(values.isbn.trim())) nextErrors.isbn = t('form.isbnInvalid');
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !createdAt || pageCount === undefined) return;

    setSaving(true);
    try {
      const input = {
        title: values.title,
        author: values.author,
        isbn: values.isbn,
        publisher: values.publisher,
        pageCount,
        category: values.category,
        description: values.description,
        status: values.status,
        rating: values.rating,
        createdAt,
      };
      if (book) {
        await bookService.updateBook(db, book.id, input, imageChanges(), values.shelfId);
        onSaved(book.id);
      } else {
        const id = await bookService.createBook(db, input, imageChanges(), values.shelfId);
        onSaved(id);
      }
    } catch (e) {
      setSaving(false);
      const message = e instanceof Error ? e.message : t('common.error');
      if (e instanceof ValidationError) Alert.alert(t('common.incomplete'), message);
      else Alert.alert(t('common.saveFailed'), message);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: spacing.xl, paddingTop: spacing.sm, paddingBottom: insets.bottom + 120 }}
      >
        <View style={styles.images}>
          {(['spine', 'cover'] as const).map((target) => {
            const uri = slotUri(slots[target], storedUris[target]);
            return (
              <BookImagePicker
                key={target}
                target={target}
                uri={uri}
                onCamera={() => openCamera(target)}
                onLibrary={() => openLibrary(target)}
                onEdit={() => uri && openEditor(target, uri)}
                onRemove={() => setSlots((s) => ({ ...s, [target]: { kind: 'none' } }))}
              />
            );
          })}
        </View>

        <SectionTitle>{t('form.bookInfo')}</SectionTitle>
        <TextField label={t('form.title')} required value={values.title} onChangeText={(t) => set('title', t)} error={errors.title} returnKeyType="next" />
        <TextField label={t('form.author')} value={values.author} onChangeText={(t) => set('author', t)} />
        <TextField label={t('form.publisher')} value={values.publisher} onChangeText={(t) => set('publisher', t)} />
        <View style={styles.row}>
          <View style={styles.flex}>
            <TextField
              label={t('form.pageCount')}
              value={values.pageCount}
              onChangeText={(t) => set('pageCount', t.replace(/[^0-9]/g, ''))}
              keyboardType="number-pad"
              error={errors.pageCount}
            />
          </View>
          <View style={{ width: spacing.md }} />
          <View style={styles.flex}>
            <TextField label={t('form.category')} value={values.category} onChangeText={(t) => set('category', t)} placeholder={t('form.categoryPlaceholder')} />
          </View>
        </View>
        <TextField
          label={t('form.isbn')}
          value={values.isbn}
          onChangeText={(t) => set('isbn', t)}
          keyboardType="numbers-and-punctuation"
          error={errors.isbn}
        />
        <TextField label={t('form.description')} value={values.description} onChangeText={(t) => set('description', t)} multiline />
        <TextField
          label={t('form.dateAdded')}
          value={values.dateAdded}
          onChangeText={(t) => set('dateAdded', t)}
          error={errors.dateAdded}
          hint={t('form.dateHint')}
          keyboardType="numbers-and-punctuation"
        />

        <SectionTitle>{t('form.status')}</SectionTitle>
        <View style={styles.wrap}>
          {READING_STATUSES.map((s) => (
            <Chip key={s} label={t(statusKey(s))} selected={values.status === s} tone={statusColors[s]} onPress={() => set('status', s)} />
          ))}
        </View>

        <SectionTitle>{t('form.rating')}</SectionTitle>
        <StarRating value={values.rating} onChange={(r) => set('rating', r)} />

        {shelves.length > 0 ? (
          <>
            <SectionTitle>{t('form.shelf')}</SectionTitle>
            <View style={styles.wrap}>
              {shelves.map((shelf) => (
                <Chip key={shelf.id} label={shelfName(shelf.name)} selected={values.shelfId === shelf.id} onPress={() => set('shelfId', shelf.id)} />
              ))}
            </View>
          </>
        ) : null}
      </ScrollView>

      <View
        style={[
          styles.footer,
          { backgroundColor: colors.background, borderTopColor: colors.border, padding: spacing.lg, paddingBottom: insets.bottom + spacing.md },
        ]}
      >
        {slots.spine.kind === 'none' ? (
          <ThemedText variant="caption" color="textMuted" align="center" style={{ marginBottom: spacing.sm }}>
            {t('form.noSpine')}
          </ThemedText>
        ) : null}
        <Button label={book ? t('form.saveEdit') : t('form.saveNew')} icon={Save} onPress={submit} loading={saving} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  images: { flexDirection: 'row' },
  row: { flexDirection: 'row' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopWidth: StyleSheet.hairlineWidth },
});
