import { useEffect, useState, type PropsWithChildren } from 'react';
import { Keyboard, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '@/i18n/LanguageProvider';
import { useTheme } from '@/theme';
import { ThemedText } from './ThemedText';

interface BottomSheetProps extends PropsWithChildren {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
}

/** Height of the on-screen keyboard, so sheet content can sit above it (Modal ignores adjustResize). */
function useKeyboardHeight(): number {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const show = Keyboard.addListener(showEvent, (e) => setHeight(e.endCoordinates.height));
    const hide = Keyboard.addListener(hideEvent, () => setHeight(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return height;
}

export function BottomSheet({ visible, onClose, title, subtitle, children }: BottomSheetProps) {
  const { colors, radius, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const keyboardHeight = useKeyboardHeight();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View
        style={[
          styles.root,
          {
            paddingTop: insets.top + spacing.lg,
            paddingBottom: (keyboardHeight > 0 ? keyboardHeight : insets.bottom) + spacing.xl,
          },
        ]}
      >
        <Pressable
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]}
          onPress={() => {
            Keyboard.dismiss();
            onClose();
          }}
          accessibilityLabel={t('common.close')}
        />
        <View
          style={{
            backgroundColor: colors.background,
            borderRadius: radius.lg,
            marginHorizontal: spacing.lg,
            paddingTop: spacing.lg,
            paddingBottom: spacing.lg,
            maxHeight: '100%',
          }}
        >
          {title ? (
            <View style={{ paddingHorizontal: spacing.xl, marginBottom: spacing.sm }}>
              <ThemedText variant="heading" numberOfLines={2}>
                {title}
              </ThemedText>
              {subtitle ? (
                <ThemedText variant="caption" color="textSecondary" numberOfLines={1}>
                  {subtitle}
                </ThemedText>
              ) : null}
            </View>
          ) : null}
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center' },
});
