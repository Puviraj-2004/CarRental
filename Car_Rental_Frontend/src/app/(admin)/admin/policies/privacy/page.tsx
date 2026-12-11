'use client';

import { useSession } from 'next-auth/react';
import { ConfigurationManagementView } from '@/features/admin/components/ConfigurationManagementView';
import { useLanguage } from '@/lib/LanguageContext';

export default function PolicyPage() {
  const { data: session } = useSession();
  const { t } = useLanguage();
  if (session?.user?.role !== 'SUPER_ADMIN') return null;
  return <ConfigurationManagementView policyKey="DOCUMENT_RETENTION" title={t('admin.menu.privacySettings')} />;
}
