import { Shield } from 'lucide-react';
import type { ReactNode } from 'react';
import { HeaderActions } from './header-actions';

export function Header(): ReactNode {
  return (
    <header className="flex h-14 items-center border-b bg-card px-6">
      <div className="flex items-center gap-2 font-semibold">
        <Shield className="h-5 w-5" />
        <span>Project Guardian</span>
      </div>
      <div className="ml-auto">
        <HeaderActions />
      </div>
    </header>
  );
}
