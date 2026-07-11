'use client';

import { useQuery } from '@tanstack/react-query';
import { Activity, CheckCircle2, FolderKanban, XCircle } from 'lucide-react';
import type { ReactElement } from 'react';
import { AuthGuard } from '@/components/auth/auth-guard';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ApiError, fetchDashboard } from '@/lib/api-client';
import { useAuth } from '@/providers/auth-provider';

function formatActivityType(type: string): string {
  switch (type) {
    case 'PROJECT_CREATED':
      return 'Project created';
    case 'PROJECT_UPDATED':
      return 'Project updated';
    case 'WORKSPACE_CREATED':
      return 'Workspace created';
    default:
      return type;
  }
}

function DashboardContent(): ReactElement {
  const { isLoggedIn } = useAuth();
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

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Overview of your monitored projects</p>
        </div>

        {isLoading && <p className="text-sm text-muted-foreground">Loading dashboard...</p>}
        {isError && !sessionExpired && (
          <p className="text-sm text-red-600">
            Failed to load dashboard.{' '}
            <button type="button" onClick={() => refetch()} className="underline">
              Retry
            </button>
          </p>
        )}
        {sessionExpired && (
          <p className="text-sm text-muted-foreground">Session expired. Redirecting to login...</p>
        )}

        {data && (
          <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
                  <FolderKanban className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{data.projects}</div>
                  <p className="text-xs text-muted-foreground">{data.workspaces} workspaces</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Active Projects</CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{data.healthyProjects}</div>
                  <p className="text-xs text-muted-foreground">Projects marked as active</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Inactive Projects</CardTitle>
                  <XCircle className="h-4 w-4 text-red-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{data.failedProjects}</div>
                  <p className="text-xs text-muted-foreground">Projects marked as inactive</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Last Scan</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{data.lastScan ? 'Available' : '—'}</div>
                  <p className="text-xs text-muted-foreground">
                    {data.lastScan ?? 'Scanner not yet configured (Sprint 2)'}
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest project and workspace changes</CardDescription>
              </CardHeader>
              <CardContent>
                {data.recentActivity.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No activity yet. Create a workspace or project.
                  </p>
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
                          {new Date(item.timestamp).toLocaleString()}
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
