const STORAGE_KEY = 'guardian.monitor-settings';

export interface MonitorSettings {
  rootPath: string;
  workspaceId: string;
  maxDepth: number;
}

const DEFAULT_ROOT_PATH = process.env.NEXT_PUBLIC_MONITOR_ROOT_PATH?.trim() || 'G:/PROJETOS';

export function getDefaultMonitorSettings(): MonitorSettings {
  return {
    rootPath: DEFAULT_ROOT_PATH,
    workspaceId: '',
    maxDepth: 4,
  };
}

export function loadMonitorSettings(): MonitorSettings {
  if (typeof window === 'undefined') {
    return getDefaultMonitorSettings();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return getDefaultMonitorSettings();
    }

    const parsed = JSON.parse(raw) as Partial<MonitorSettings>;
    return {
      rootPath: parsed.rootPath?.trim() || DEFAULT_ROOT_PATH,
      workspaceId: parsed.workspaceId ?? '',
      maxDepth: parsed.maxDepth ?? 4,
    };
  } catch {
    return getDefaultMonitorSettings();
  }
}

export function saveMonitorSettings(settings: MonitorSettings): void {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}
