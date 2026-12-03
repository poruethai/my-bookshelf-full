import { useSQLiteContext } from 'expo-sqlite';
import { Pencil, Send, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { BottomSheet, Button, ThemedText } from '@/components/common';
import { formatDateTime } from '@/constants/format';
import { useI18n } from '@/i18n/LanguageProvider';
import { readingService } from '@/services/readingService';
import { useTheme } from '@/theme';
import type { BookNote } from '@/types/book';

export function NoteList({ bookId, notes }: { bookId: number; notes: BookNote[] }) {
  const db = useSQLiteContext();
  const { colors, radius, spacing, typography } = useTheme();
  const [draft, setDraft] = useState('');
  const { t } = useI18n();
  const [editing, setEditing] = useState<BookNote | null>(null);
  const [editText, setEditText] = useState('');

  const run = async (task: () => Promise<void>) => {
    try {
      await task();
      return true;
    } catch (e) {
      Alert.alert(t('common.failed'), e instanceof Error ? e.message : t('common.error'));
      return false;
    }
  };

  const inputStyle = [
    typography.body,
    styles.input,
    { color: colors.text, backgroundColor: colors.surfaceRaised, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md },
  ];

  return (
    <View>
      <View style={styles.composer}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder={t('notes.placeholder')}
          placeholderTextColor={colors.textMuted}
          multiline
          style={[inputStyle, styles.flex]}
          accessibilityLabel={t('notes.new')}
        />
        <Pressable
          disabled={!draft.trim()}
          onPress={async () => {
            if (await run(() => readingService.addNote(db, bookId, draft))) setDraft('');
          }}
          accessibilityRole="button"
          accessibilityLabel={t('common.save')}
          style={[styles.send, { backgroundColor: draft.trim() ? colors.primary : colors.surfaceSunken, borderRadius: radius.pill, marginLeft: spacing.sm }]}
        >
          <Send size={18} color={draft.trim() ? colors.onPrimary : colors.textMuted} />
        </Pressable>
      </View>

      {notes.length === 0 ? (
        <ThemedText variant="caption" color="textMuted" style={{ marginTop: spacing.sm }}>
          {t('notes.empty')}
        </ThemedText>
      ) : (
        notes.map((note) => (
          <View key={note.id} style={[styles.note, { borderBottomColor: colors.divider, paddingVertical: spacing.md }]}>
            <ThemedText variant="body">{note.content}</ThemedText>
            <View style={styles.noteMeta}>
              <ThemedText variant="caption" color="textMuted" style={styles.flex}>
                {formatDateTime(note.updatedAt)}
              </ThemedText>
              <Pressable
                hitSlop={8}
                onPress={() => {
                  setEditing(note);
                  setEditText(note.content);
                }}
                accessibilityLabel={t('notes.edit')}
                style={{ marginLeft: spacing.md }}
              >
                <Pencil size={16} color={colors.textSecondary} />
              </Pressable>
              <Pressable
                hitSlop={8}
                onPress={() =>
                  Alert.alert(t('notes.deleteTitle'), t('notes.deleteMessage'), [
                    { text: t('common.cancel'), style: 'cancel' },
                    { text: t('common.delete'), style: 'destructive', onPress: () => run(() => readingService.deleteNote(db, note.id)) },
                  ])
                }
                accessibilityLabel={t('notes.deleteTitle')}
                style={{ marginLeft: spacing.lg }}
              >
                <Trash2 size={16} color={colors.danger} />
              </Pressable>
            </View>
          </View>
        ))
      )}

      <BottomSheet visible={editing !== null} onClose={() => setEditing(null)} title={t('notes.edit')}>
        <View style={{ paddingHorizontal: spacing.xl }}>
          <TextInput value={editText} onChangeText={setEditText} multiline style={[inputStyle, { minHeight: 120 }]} autoFocus />
          <Button
            label={t('common.save')}
            style={{ marginTop: spacing.md }}
            onPress={async () => {
              if (editing && (await run(() => readingService.updateNote(db, editing.id, editText)))) setEditing(null);
            }}
          />
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  composer: { flexDirection: 'row', alignItems: 'center' },
  input: { borderWidth: 1, minHeight: 48, textAlignVertical: 'top' },
  send: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  note: { borderBottomWidth: StyleSheet.hairlineWidth },
  noteMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
});
