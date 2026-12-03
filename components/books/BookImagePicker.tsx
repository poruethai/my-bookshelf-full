import { Camera, Crop, Images, Trash2 } from 'lucide-react-native';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/common';
import type { TranslationKey } from '@/i18n';
import { useI18n } from '@/i18n/LanguageProvider';
import { useTheme } from '@/theme';
import type { ImageTarget } from '@/types/image';

interface BookImagePickerProps {
  target: ImageTarget;
  /** URI of the current image (draft or stored), if any */
  uri: string | null;
  onCamera: () => void;
  onLibrary: () => void;
  onEdit: () => void;
  onRemove: () => void;
}

const LABEL: Record<ImageTarget, { title: TranslationKey; hint: TranslationKey }> = {
  spine: { title: 'form.spineTitle', hint: 'form.spineHint' },
  cover: { title: 'form.coverTitle', hint: 'form.coverHint' },
};

export function BookImagePicker({ target, uri, onCamera, onLibrary, onEdit, onRemove }: BookImagePickerProps) {
  const { colors, radius, spacing } = useTheme();
  const { t } = useI18n();
  const title = t(LABEL[target].title);
  const frame = target === 'spine' ? { width: 56, height: 170 } : { width: 116, height: 170 };

  return (
    <View style={[styles.root, { marginRight: spacing.lg }]}>
      <ThemedText variant="label">{title}</ThemedText>
      <ThemedText variant="caption" color="textMuted" style={{ marginBottom: spacing.sm }}>
        {t(LABEL[target].hint)}
      </ThemedText>
      <Pressable
        onPress={uri ? onEdit : onCamera}
        accessibilityRole="button"
        accessibilityLabel={uri ? t('form.editImage', { name: title }) : t('form.takeImage', { name: title })}
        style={[
          frame,
          {
            borderRadius: radius.sm,
            borderWidth: uri ? 0 : 1,
            borderStyle: 'dashed',
            borderColor: colors.borderStrong,
            backgroundColor: colors.surfaceSunken,
            overflow: 'hidden',
            alignItems: 'center',
            justifyContent: 'center',
          },
        ]}
      >
        {uri ? (
          <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        ) : (
          <Camera size={22} color={colors.textMuted} strokeWidth={1.6} />
        )}
      </Pressable>
      <View style={[styles.actions, { marginTop: spacing.sm }]}>
        <SmallAction icon={Camera} label={t('common.camera')} onPress={onCamera} />
        <SmallAction icon={Images} label={t('common.library')} onPress={onLibrary} />
        {uri ? <SmallAction icon={Crop} label={t('common.edit')} onPress={onEdit} /> : null}
        {uri ? <SmallAction icon={Trash2} label={t('common.delete')} onPress={onRemove} destructive /> : null}
      </View>
    </View>
  );
}

function SmallAction({
  icon: Icon,
  label,
  onPress,
  destructive,
}: {
  icon: typeof Camera;
  label: string;
  onPress: () => void;
  destructive?: boolean;
}) {
  const { colors } = useTheme();
  const color = destructive ? colors.danger : colors.primary;
  return (
    <Pressable onPress={onPress} hitSlop={6} accessibilityRole="button" accessibilityLabel={label} style={styles.small}>
      <Icon size={16} color={color} strokeWidth={1.8} />
      <ThemedText variant="caption" style={{ color, marginLeft: 4 }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  small: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
});
