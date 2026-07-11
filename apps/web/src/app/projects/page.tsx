'use client';

import { useQuery } from '@tanstack/react-query';
import { FolderKanban } from 'lucide-react';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { AuthGuard } from '@/components/auth/auth-guard';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ApiError, fetchProjects } from '@/lib/api-client';
import { useLocale } from '@/providers/locale-provider';

function ProjectsContent(): ReactElement {
  const { t } = useLocale();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['projects'],
    queryFn: () => fetchProjects({ limit: 100 }),
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{t('projects.title')}</h1>
            <p className="text-muted-foreground">{t('projects.subtitle')}</p>
          </div>
          <Button asChild variant="outline">
            <Link href="/settings">{t('projects.scanFolders')}</Link>
          </Button>
        </div>

        {isLoading && <p className="text-sm text-muted-foreground">{t('projects.loading')}</p>}

        {isError && (
          <p className="text-sm text-red-600">
            {error instanceof ApiError ? error.message : t('projects.loadFailed')}{' '}
            <button type="button" onClick={() => refetch()} className="underline">
              {t('common.retry')}
            </button>
          </p>
        )}

        {data && data.data.length === 0 && (
          <Card>
            <CardHeader>
              <CardTitle>{t('projects.emptyTitle')}</CardTitle>
              <CardDescription>{t('projects.emptyDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href="/settings">{t('projects.goToSettings')}</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {data && data.data.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FolderKanban className="h-5 w-5" />
                {t('projects.total', { count: data.meta.total })}
              </CardTitle>
              <CardDescription>{t('projects.listDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y">
                {data.data.map((project) => (
                  <li
                    key={project.id}
                    className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-medium">{project.name}</p>
                      <p className="truncate text-sm text-muted-foreground">{project.localPath}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 text-sm">
                      <span className="rounded-full bg-secondary px-2 py-1 text-secondary-foreground">
                        {project.packageManager ?? t('common.unknown')}
                      </span>
                      <span
                        className={project.isActive ? 'text-green-700' : 'text-muted-foreground'}
                      >
                        {project.isActive ? t('common.active') : t('common.inactive')}
                      </span>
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

export default function ProjectsPage(): ReactElement {
  return (
    <AuthGuard>
      <ProjectsContent />
    </AuthGuard>
  );
}
