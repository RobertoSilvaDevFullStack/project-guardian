'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FolderKanban, LayoutDashboard, ScrollText, Settings } from 'lucide-react';
import type { ReactNode } from 'react';
import { useLocale } from '@/providers/locale-provider';

export function Sidebar(): ReactNode {
  const pathname = usePathname();
  const { t } = useLocale();

  const navItems = [
    { label: t('nav.dashboard'), icon: LayoutDashboard, href: '/' },
    { label: t('nav.projects'), icon: FolderKanban, href: '/projects' },
    { label: t('nav.auditLogs'), icon: ScrollText, href: '/audit-logs' },
    { label: t('nav.settings'), icon: Settings, href: '/settings' },
  ];

  return (
    <aside className="flex w-56 flex-col border-r bg-card">
      <nav className="flex flex-col gap-1 p-4">
        {navItems.map((item) => {
          const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
