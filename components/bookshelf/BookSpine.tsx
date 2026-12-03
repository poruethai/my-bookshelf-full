import { ImagePlus } from 'lucide-react-native';
import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useI18n } from '@/i18n/LanguageProvider';
import { useImageUri } from '@/hooks/useImageUri';
import { useTheme } from '@/theme';
import type { BookWithDetails } from '@/types/book';
import type { SpineSize } from './spineLayout';

/** The look of a spine: the user's photo, or a clearly-marked placeholder asking for one. */
export function SpineFace({ book, size }: { book: BookWithDetails; size: SpineSize }) {
  const { colors, shadows } = useTheme();
  const { t } = useI18n();
  const [failed, setFailed] = useState(false);
  const uri = useImageUri(book.spine?.filePath);
  const hasPhoto = !!uri && !failed;

  return (
    <View style={[{ width: size.width, height: size.height }, shadows.book]}>
      {hasPhoto && uri ? (
        <View style={[styles.fill, styles.clip]}>
          <Image source={{ uri }} style={styles.fill} resizeMode="cover" onError={() => setFailed(true)} />
          {/* Subtle curvature & depth so the photo reads as a physical spine */}
          <View pointerEvents="none" style={[styles.edgeLeft, { backgroundColor: 'rgba(255,248,235,0.16)' }]} />
          <View pointerEvents="none" style={[styles.edgeRight, { backgroundColor: 'rgba(20,12,6,0.28)' }]} />
          <View pointerEvents="none" style={[styles.topShade, { backgroundColor: 'rgba(20,12,6,0.18)' }]} />
        </View>
      ) : (
        <View
          style={[
            styles.fill,
            styles.placeholder,
            { backgroundColor: colors.spinePlaceholder.background, borderColor: colors.spinePlaceholder.border },
          ]}
        >
          <ImagePlus size={Math.min(16, size.width - 6)} color={colors.spinePlaceholder.icon} strokeWidth={1.8} />
          <View
            style={[
              styles.verticalTextWrap,
              {
                width: size.height - 34,
                height: size.width,
                left: (size.width - (size.height - 34)) / 2,
                top: 28 + (size.height - 34 - size.width) / 2,
                transform: [{ rotate: '-90deg' }],
              },
            ]}
          >
            <Text numberOfLines={1} style={[styles.verticalText, { color: colors.textSecondary, fontSize: Math.min(11, size.width * 0.38) }]}>
              {failed ? t('spine.missingFile') : book.title}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { width: '100%', height: '100%' },
  clip: { overflow: 'hidden', borderTopLeftRadius: 1.5, borderTopRightRadius: 1.5 },
  edgeLeft: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 2 },
  edgeRight: { position: 'absolute', right: 0, top: 0, bottom: 0, width: 3 },
  topShade: { position: 'absolute', left: 0, right: 0, top: 0, height: 2 },
  placeholder: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 2,
    alignItems: 'center',
    paddingTop: 6,
    overflow: 'hidden',
  },
  verticalTextWrap: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  verticalText: { fontWeight: '600', textAlign: 'center' },
});
