import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { ArrowLeft, ArrowLeftRight, ArrowRight, BookOpen, Check, Pencil, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import { ActionRow, BottomSheet } from '@/components/common';
import { useI18n } from '@/i18n/LanguageProvider';
import { bookService } from '@/services/bookService';
import type { BookWithDetails, ShelfWithCount } from '@/types/book';

interface BookActionSheetProps {
  book: BookWithDetails | null;
  shelves: ShelfWithCount[];
  /** Position of the book on its shelf, to enable/disable left & right moves */
  position: { index: number; count: number } | null;
  onClose: () => void;
}

export function BookActionSheet({ book, shelves, position, onClose }: BookActionSheetProps) {
  const db = useSQLiteContext();
  const [mode, setMode] = useState<'main' | 'move'>('main');
  const { t, shelfName } = useI18n();

  const close = () => {
    setMode('main');
    onClose();
  };

  const run = async (task: () => Promise<void>) => {
    try {
      await task();
      close();
    } catch (error) {
      Alert.alert(t('action.failed'), error instanceof Error ? error.message : t('common.error'));
    }
  };

  const confirmDelete = (target: BookWithDetails) => {
    Alert.alert(t('action.deleteTitle'), t('action.deleteMessage', { title: target.title }), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => run(() => bookService.deleteBook(db, target.id)) },
    ]);
  };

  return (
    <BottomSheet
      visible={book !== null}
      onClose={close}
      title={book?.title}
      subtitle={mode === 'move' ? t('action.chooseShelf') : (book?.author ?? undefined)}
    >
      {book ? (
        <ScrollView>
          {mode === 'main' ? (
            <>
              <ActionRow
                icon={BookOpen}
                label={t('action.viewDetails')}
                onPress={() => {
                  close();
                  router.push({ pathname: '/book/[id]', params: { id: String(book.id) } });
                }}
              />
              <ActionRow
                icon={Pencil}
                label={t('action.editInfo')}
                onPress={() => {
                  close();
                  router.push({ pathname: '/book/edit/[id]', params: { id: String(book.id) } });
                }}
              />
              <ActionRow
                icon={ArrowLeftRight}
                label={t('action.moveShelf')}
                showChevron
                disabled={shelves.length < 2}
                onPress={() => setMode('move')}
              />
              {book.shelfId !== null && position ? (
                <>
                  <ActionRow
                    icon={ArrowLeft}
                    label={t('action.moveLeft')}
                    disabled={position.index <= 0}
                    onPress={() => run(() => bookService.shiftOnShelf(db, book.id, book.shelfId ?? 0, -1))}
                  />
                  <ActionRow
                    icon={ArrowRight}
                    label={t('action.moveRight')}
                    disabled={position.index >= position.count - 1}
                    onPress={() => run(() => bookService.shiftOnShelf(db, book.id, book.shelfId ?? 0, 1))}
                  />
                </>
              ) : null}
              <ActionRow icon={Trash2} label={t('action.deleteBook')} destructive onPress={() => confirmDelete(book)} />
            </>
          ) : (
            <>
              <ActionRow icon={ArrowLeft} label={t('action.back')} onPress={() => setMode('main')} />
              {shelves.map((shelf) => (
                <ActionRow
                  key={shelf.id}
                  icon={shelf.id === book.shelfId ? Check : ArrowRight}
                  label={shelfName(shelf.name)}
                  description={t('common.books', { count: shelf.bookCount })}
                  disabled={shelf.id === book.shelfId}
                  onPress={() => run(() => bookService.moveToShelf(db, book.id, shelf.id))}
                />
              ))}
            </>
          )}
        </ScrollView>
      ) : null}
    </BottomSheet>
  );
}
