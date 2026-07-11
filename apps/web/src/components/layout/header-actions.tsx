'use client';

import { Button } from '@/components/ui/button';
import { LocaleSwitcher } from '@/components/layout/locale-switcher';
import { useLocale } from '@/providers/locale-provider';
import { useAuth } from '@/providers/auth-provider';

export function HeaderActions(): React.ReactElement {
  const { logout } = useAuth();
  const { t } = useLocale();

  return (
    <div className="flex items-center gap-2">
      <LocaleSwitcher />
      <Button variant="outline" size="sm" onClick={() => void logout()}>
        {t('header.signOut')}
      </Button>
    </div>
  );
}
