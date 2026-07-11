export interface Messages {
  app: {
    name: string;
    description: string;
  };
  common: {
    loading: string;
    retry: string;
    unknown: string;
    active: string;
    inactive: string;
    available: string;
    workspaces: string;
    projects: string;
  };
  nav: {
    dashboard: string;
    projects: string;
    settings: string;
    auditLogs: string;
  };
  header: {
    signOut: string;
    language: string;
  };
  login: {
    title: string;
    subtitle: string;
    email: string;
    password: string;
    submit: string;
    submitting: string;
    invalidCredentials: string;
    serviceUnavailable: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    loading: string;
    loadFailed: string;
    sessionExpired: string;
    totalProjects: string;
    activeProjects: string;
    inactiveProjects: string;
    activeHint: string;
    inactiveHint: string;
    lastScan: string;
    lastScanHint: string;
    getStartedTitle: string;
    getStartedDescription: string;
    getStartedAction: string;
    recentActivity: string;
    recentActivityDescription: string;
    noActivity: string;
    activityProjectCreated: string;
    activityProjectUpdated: string;
    activityWorkspaceCreated: string;
  };
  projects: {
    title: string;
    subtitle: string;
    scanFolders: string;
    loading: string;
    loadFailed: string;
    emptyTitle: string;
    emptyDescription: string;
    goToSettings: string;
    total: string;
    listDescription: string;
  };
  settings: {
    title: string;
    subtitle: string;
    workspaceTitle: string;
    workspaceDescription: string;
    loadingWorkspaces: string;
    activeWorkspace: string;
    noWorkspace: string;
    workspaceNamePlaceholder: string;
    createWorkspace: string;
    scannerTitle: string;
    scannerDescription: string;
    monitorRootPath: string;
    monitorRootPathHint: string;
    scanDepth: string;
    saveSettings: string;
    previewDiscovery: string;
    previewScanning: string;
    registerProjects: string;
    registerSubmitting: string;
    previewResult: string;
    settingsSaved: string;
    workspaceCreated: string;
    previewFound: string;
    registerSuccess: string;
    createWorkspaceFailed: string;
    discoveryFailed: string;
    registrationFailed: string;
    footerBeforeProjects: string;
    footerBetween: string;
    footerAfterDashboard: string;
  };
  errors: {
    sessionExpired: string;
  };
  audit: {
    title: string;
    subtitle: string;
    loading: string;
    loadFailed: string;
    emptyTitle: string;
    emptyDescription: string;
    total: string;
    listDescription: string;
    systemUser: string;
    success: string;
    failed: string;
    actions: {
      user_login: string;
      user_logout: string;
      project_registered: string;
      dependency_scan: string;
      dependency_update: string;
      build_executed: string;
      git_pull: string;
      git_commit: string;
      git_push: string;
      workspace_created: string;
    };
  };
}
