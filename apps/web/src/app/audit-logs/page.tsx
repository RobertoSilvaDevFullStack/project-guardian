'use client';

import { useQuery } from '@tanstack/react-query';
import { ScrollText } from 'lucide-react';
import type { ReactElement } from 'react';
import type { AuditActionKind } from '@guardian/types';
import { AuthGuard } from '@/components/auth/auth-guard';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ApiError, fetchAuditLogs } from '@/lib/api-client';
import { useLocale } from '@/providers/locale-provider';

function formatAction(action: AuditActionKind, t: (key: string) => string): string {
  const key = `audit.actions.${action}`;
  const translated = t(key);
  return translated === key ? action : translated;
}

function AuditLogsContent(): ReactElement {
  const { t, dateLocale } = useLocale();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['audit-logs'],
    queryFn: () => fetchAuditLogs({ limit: 100 }),
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t('audit.title')}</h1>
          <p className="text-muted-foreground">{t('audit.subtitle')}</p>
        </div>

        {isLoading && <p className="text-sm text-muted-foreground">{t('audit.loading')}</p>}

        {isError && (
          <p className="text-sm text-red-600">
            {error instanceof ApiError ? error.message : t('audit.loadFailed')}{' '}
            <button type="button" onClick={() => refetch()} className="underline">
              {t('common.retry')}
            </button>
          </p>
        )}

        {data && data.data.length === 0 && (
          <Card>
            <CardHeader>
              <CardTitle>{t('audit.emptyTitle')}</CardTitle>
              <CardDescription>{t('audit.emptyDescription')}</CardDescription>
            </CardHeader>
          </Card>
        )}

        {data && data.data.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ScrollText className="h-5 w-5" />
                {t('audit.total', { count: data.meta.total })}
              </CardTitle>
              <CardDescription>{t('audit.listDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y">
                {data.data.map((log) => (
                  <li
                    key={log.id}
                    className="flex flex-col gap-2 py-4 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="font-medium">{formatAction(log.action, t)}</p>
                      <p className="text-sm text-muted-foreground">
                        {log.userEmail ?? t('audit.systemUser')}
                        {log.projectName ? ` · ${log.projectName}` : ''}
                      </p>
                      {log.message && (
                        <p className="truncate text-sm text-muted-foreground">{log.message}</p>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-col items-start gap-1 text-sm sm:items-end">
                      <span
                        className={log.result === 'success' ? 'text-green-700' : 'text-red-600'}
                      >
                        {log.result === 'success' ? t('audit.success') : t('audit.failed')}
                      </span>
                      <time className="text-xs text-muted-foreground">
                        {new Date(log.createdAt).toLocaleString(dateLocale)}
                      </time>
                      {log.ipAddress && (
                        <span className="text-xs text-muted-foreground">{log.ipAddress}</span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}

export default function AuditLogsPage(): ReactElement {
  return (
    <AuthGuard>
      <AuditLogsContent />
    </AuthGuard>
  );
}
