import { router } from 'expo-router';
import { ErrorState, Screen } from '@/components/common';
import { useI18n } from '@/i18n/LanguageProvider';

export default function NotFoundScreen() {
  const { t } = useI18n();
  return (
    <Screen edges={['bottom']}>
      <ErrorState
        title={t('notFound.title')}
        message={t('notFound.message')}
        retryLabel={t('notFound.action')}
        onRetry={() => router.replace('/')}
      />
    </Screen>
  );
}
