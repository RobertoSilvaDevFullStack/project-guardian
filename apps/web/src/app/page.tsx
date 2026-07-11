'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Activity, CheckCircle2, FolderKanban, XCircle } from 'lucide-react';
import type { ReactElement } from 'react';
import { AuthGuard } from '@/components/auth/auth-guard';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ApiError, fetchDashboard } from '@/lib/api-client';
import { useAuth } from '@/providers/auth-provider';
import { useLocale } from '@/providers/locale-provider';

function DashboardContent(): ReactElement {
  const { isLoggedIn } = useAuth();
  const { t, dateLocale } = useLocale();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['dashboard'],
    queryFn: fetchDashboard,
    enabled: isLoggedIn,
    refetchInterval: 60_000,
    retry: (failureCount, err) => {
      if (err instanceof ApiError && err.status === 401) {
        return false;
      }
      return failureCount < 1;
    },
  });

  const sessionExpired = isError && error instanceof ApiError && error.status === 401;

  function formatActivityType(type: string): string {
    switch (type) {
      case 'PROJECT_CREATED':
        return t('dashboard.activityProjectCreated');
      case 'PROJECT_UPDATED':
        return t('dashboard.activityProjectUpdated');
      case 'WORKSPACE_CREATED':
        return t('dashboard.activityWorkspaceCreated');
      default:
        return type;
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t('dashboard.title')}</h1>
          <p className="text-muted-foreground">{t('dashboard.subtitle')}</p>
        </div>

        {isLoading && <p className="text-sm text-muted-foreground">{t('dashboard.loading')}</p>}
        {isError && !sessionExpired && (
          <p className="text-sm text-red-600">
            {t('dashboard.loadFailed')}{' '}
            <button type="button" onClick={() => refetch()} className="underline">
              {t('common.retry')}
            </button>
          </p>
        )}
        {sessionExpired && (
          <p className="text-sm text-muted-foreground">{t('dashboard.sessionExpired')}</p>
        )}

        {data && (
          <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">
                    {t('dashboard.totalProjects')}
                  </CardTitle>
                  <FolderKanban className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{data.projects}</div>
                  <p className="text-xs text-muted-foreground">
                    {t('common.workspaces', { count: data.workspaces })}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">
                    {t('dashboard.activeProjects')}
                  </CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{data.healthyProjects}</div>
                  <p className="text-xs text-muted-foreground">{t('dashboard.activeHint')}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">
                    {t('dashboard.inactiveProjects')}
                  </CardTitle>
                  <XCircle className="h-4 w-4 text-red-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{data.failedProjects}</div>
                  <p className="text-xs text-muted-foreground">{t('dashboard.inactiveHint')}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">{t('dashboard.lastScan')}</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {data.lastScan ? t('common.available') : '—'}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {data.lastScan
                      ? new Date(data.lastScan).toLocaleString(dateLocale)
                      : t('dashboard.lastScanHint')}
                  </p>
                </CardContent>
              </Card>
            </div>

            {data.projects === 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>{t('dashboard.getStartedTitle')}</CardTitle>
                  <CardDescription>{t('dashboard.getStartedDescription')}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link
                    href="/settings"
                    className="text-sm font-medium text-primary underline underline-offset-4"
                  >
                    {t('dashboard.getStartedAction')}
                  </Link>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>{t('dashboard.recentActivity')}</CardTitle>
                <CardDescription>{t('dashboard.recentActivityDescription')}</CardDescription>
              </CardHeader>
              <CardContent>
                {data.recentActivity.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t('dashboard.noActivity')}</p>
                ) : (
                  <ul className="space-y-3">
                    {data.recentActivity.map((item) => (
                      <li
                        key={`${item.type}-${item.id}`}
                        className="flex items-center justify-between text-sm"
                      >
                        <div>
                          <p className="font-medium">{item.title}</p>
                          <p className="text-muted-foreground">{formatActivityType(item.type)}</p>
                        </div>
                        <time className="text-xs text-muted-foreground">
                          {new Date(item.timestamp).toLocaleString(dateLocale)}
                        </time>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </AppShell>
  );
}

export default function Page(): ReactElement {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  );
}
