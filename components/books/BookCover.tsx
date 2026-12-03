import { BookImage as BookImageIcon } from 'lucide-react-native';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/common';
import { useI18n } from '@/i18n/LanguageProvider';
import { useImageUri } from '@/hooks/useImageUri';
import { useTheme } from '@/theme';
import type { BookImage } from '@/types/book';

interface BookCoverProps {
  image: BookImage | null;
  title: string;
  width: number;
  /** Defaults to a 2:3 book proportion, or the photo's own ratio when known */
  height?: number;
}

export function BookCover({ image, title, width, height }: BookCoverProps) {
  const { colors, radius, shadows } = useTheme();
  const [failed, setFailed] = useState(false);
  const { t } = useI18n();
  const uri = useImageUri(image?.filePath);
  const ratio = image?.width && image.height ? image.height / image.width : 1.5;
  const h = height ?? Math.round(width * Math.min(1.7, Math.max(1.1, ratio)));

  if (!image || failed || !uri) {
    return (
      <View
        style={[
          styles.placeholder,
          { width, height: h, borderRadius: radius.sm, backgroundColor: colors.surfaceSunken, borderColor: colors.border },
        ]}
        accessibilityLabel={t('detail.coverMissing', { title })}
      >
        <BookImageIcon size={Math.min(28, width * 0.4)} color={colors.textMuted} strokeWidth={1.5} />
        {width >= 72 ? (
          <ThemedText variant="caption" color="textMuted" align="center" numberOfLines={3} style={{ marginTop: 4, paddingHorizontal: 4 }}>
            {title}
          </ThemedText>
        ) : null}
      </View>
    );
  }
  return (
    <View style={[{ width, height: h, borderRadius: radius.sm }, shadows.md]}>
      <Image
        source={{ uri }}
        style={{ width, height: h, borderRadius: radius.sm }}
        resizeMode="cover"
        onError={() => setFailed(true)}
        accessibilityLabel={t('detail.coverOf', { title })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  placeholder: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderStyle: 'dashed' },
});
