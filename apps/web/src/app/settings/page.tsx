'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FolderSearch, RefreshCw, Save } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState, type FormEvent, type ReactElement } from 'react';
import { AuthGuard } from '@/components/auth/auth-guard';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ApiError,
  createWorkspace,
  discoverProjects,
  fetchWorkspaces,
  registerDiscoveredProjects,
} from '@/lib/api-client';
import {
  getDefaultMonitorSettings,
  loadMonitorSettings,
  saveMonitorSettings,
  type MonitorSettings,
} from '@/lib/monitor-settings';
import { useLocale } from '@/providers/locale-provider';

const inputClassName =
  'flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm';

function SettingsContent(): ReactElement {
  const { t } = useLocale();
  const queryClient = useQueryClient();
  const [settings, setSettings] = useState<MonitorSettings>(getDefaultMonitorSettings);
  const [workspaceName, setWorkspaceName] = useState('Principal');
  const [previewCount, setPreviewCount] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSettings(loadMonitorSettings());
  }, []);

  const workspacesQuery = useQuery({
    queryKey: ['workspaces'],
    queryFn: () => fetchWorkspaces(),
  });

  useEffect(() => {
    if (!settings.workspaceId && workspacesQuery.data?.data[0]) {
      setSettings((current) => ({
        ...current,
        workspaceId: workspacesQuery.data.data[0].id,
      }));
    }
  }, [settings.workspaceId, workspacesQuery.data]);

  const createWorkspaceMutation = useMutation({
    mutationFn: createWorkspace,
    onSuccess: (workspace) => {
      setSettings((current) => ({ ...current, workspaceId: workspace.id }));
      void queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      setFeedback(t('settings.workspaceCreated', { name: workspace.name }));
      setError(null);
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : t('settings.createWorkspaceFailed'));
    },
  });

  const previewMutation = useMutation({
    mutationFn: () => discoverProjects(settings.rootPath, settings.maxDepth),
    onSuccess: (result) => {
      setPreviewCount(result.count);
      setFeedback(t('settings.previewFound', { count: result.count, path: settings.rootPath }));
      setError(null);
    },
    onError: (err) => {
      setPreviewCount(null);
      setError(err instanceof ApiError ? err.message : t('settings.discoveryFailed'));
    },
  });

  const registerMutation = useMutation({
    mutationFn: () =>
      registerDiscoveredProjects({
        workspaceId: settings.workspaceId,
        rootPath: settings.rootPath,
        maxDepth: settings.maxDepth,
      }),
    onSuccess: (result) => {
      saveMonitorSettings(settings);
      setFeedback(
        t('settings.registerSuccess', {
          discovered: result.discovered,
          created: result.created,
          updated: result.updated,
        }),
      );
      setError(null);
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['projects'] });
      void queryClient.invalidateQueries({ queryKey: ['workspaces'] });
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : t('settings.registrationFailed'));
    },
  });

  function handleSaveSettings(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    saveMonitorSettings(settings);
    setFeedback(t('settings.settingsSaved'));
    setError(null);
  }

  const isBusy =
    previewMutation.isPending || registerMutation.isPending || createWorkspaceMutation.isPending;

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t('settings.title')}</h1>
          <p className="text-muted-foreground">{t('settings.subtitle')}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t('settings.workspaceTitle')}</CardTitle>
            <CardDescription>{t('settings.workspaceDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {workspacesQuery.isLoading && (
              <p className="text-sm text-muted-foreground">{t('settings.loadingWorkspaces')}</p>
            )}

            {workspacesQuery.data && workspacesQuery.data.data.length > 0 && (
              <div className="space-y-2">
                <label htmlFor="workspace" className="text-sm font-medium">
                  {t('settings.activeWorkspace')}
                </label>
                <select
                  id="workspace"
                  value={settings.workspaceId}
                  onChange={(event) =>
                    setSettings((current) => ({ ...current, workspaceId: event.target.value }))
                  }
                  className={inputClassName}
                >
                  {workspacesQuery.data.data.map((workspace) => (
                    <option key={workspace.id} value={workspace.id}>
                      {workspace.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {workspacesQuery.data?.data.length === 0 && (
              <div className="space-y-3 rounded-md border border-dashed p-4">
                <p className="text-sm text-muted-foreground">{t('settings.noWorkspace')}</p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    value={workspaceName}
                    onChange={(event) => setWorkspaceName(event.target.value)}
                    className={inputClassName}
                    placeholder={t('settings.workspaceNamePlaceholder')}
                  />
                  <Button
                    type="button"
                    onClick={() => createWorkspaceMutation.mutate({ name: workspaceName })}
                    disabled={createWorkspaceMutation.isPending || workspaceName.trim().length < 2}
                  >
                    {t('settings.createWorkspace')}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('settings.scannerTitle')}</CardTitle>
            <CardDescription>{t('settings.scannerDescription')}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="rootPath" className="text-sm font-medium">
                  {t('settings.monitorRootPath')}
                </label>
                <input
                  id="rootPath"
                  value={settings.rootPath}
                  onChange={(event) =>
                    setSettings((current) => ({ ...current, rootPath: event.target.value }))
                  }
                  className={inputClassName}
                  placeholder="G:/PROJETOS"
                  required
                />
                <p className="text-xs text-muted-foreground">{t('settings.monitorRootPathHint')}</p>
              </div>

              <div className="space-y-2">
                <label htmlFor="maxDepth" className="text-sm font-medium">
                  {t('settings.scanDepth')}
                </label>
                <input
                  id="maxDepth"
                  type="number"
                  min={1}
                  max={10}
                  value={settings.maxDepth}
                  onChange={(event) =>
                    setSettings((current) => ({
                      ...current,
                      maxDepth: Number(event.target.value) || 4,
                    }))
                  }
                  className={inputClassName}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <Button type="submit" variant="outline" disabled={isBusy}>
                  <Save className="h-4 w-4" />
                  {t('settings.saveSettings')}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isBusy || !settings.rootPath.trim()}
                  onClick={() => previewMutation.mutate()}
                >
                  <FolderSearch className="h-4 w-4" />
                  {previewMutation.isPending
                    ? t('settings.previewScanning')
                    : t('settings.previewDiscovery')}
                </Button>
                <Button
                  type="button"
                  disabled={isBusy || !settings.workspaceId || !settings.rootPath.trim()}
                  onClick={() => registerMutation.mutate()}
                >
                  <RefreshCw className="h-4 w-4" />
                  {registerMutation.isPending
                    ? t('settings.registerSubmitting')
                    : t('settings.registerProjects')}
                </Button>
              </div>
            </form>

            {previewCount !== null && (
              <p className="mt-4 text-sm text-muted-foreground">
                {t('settings.previewResult', { count: previewCount })}
              </p>
            )}
          </CardContent>
        </Card>

        {feedback && <p className="text-sm text-green-700">{feedback}</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}

        <p className="text-sm text-muted-foreground">
          {t('settings.footerBeforeProjects')}{' '}
          <Link href="/projects" className="font-medium text-foreground underline">
            {t('nav.projects')}
          </Link>{' '}
          {t('settings.footerBetween')}{' '}
          <Link href="/" className="font-medium text-foreground underline">
            {t('nav.dashboard')}
          </Link>
          {t('settings.footerAfterDashboard')}
        </p>
      </div>
    </AppShell>
  );
}

export default function SettingsPage(): ReactElement {
  return (
    <AuthGuard>
      <SettingsContent />
    </AuthGuard>
  );
}
