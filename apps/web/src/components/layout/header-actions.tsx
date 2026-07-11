'use client';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/providers/auth-provider';

export function HeaderActions(): React.ReactElement {
  const { logout } = useAuth();

  return (
    <Button variant="outline" size="sm" onClick={() => void logout()}>
      Sign out
    </Button>
  );
}
