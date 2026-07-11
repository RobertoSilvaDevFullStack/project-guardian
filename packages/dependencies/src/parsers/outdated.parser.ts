import type { OutdatedEntry } from '../types';

function normalizeVersion(value: unknown): string | null {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return null;
  }

  return value.trim();
}

export function parsePnpmOutdated(stdout: string): OutdatedEntry[] {
  const trimmed = stdout.trim();
  if (!trimmed) {
    return [];
  }

  const parsed = JSON.parse(trimmed) as Array<Record<string, unknown>>;
  if (!Array.isArray(parsed)) {
    return [];
  }

  return parsed
    .map((entry) => ({
      name: typeof entry.name === 'string' ? entry.name : '',
      current: normalizeVersion(entry.current),
      wanted: normalizeVersion(entry.wanted),
      latest: normalizeVersion(entry.latest),
    }))
    .filter((entry) => entry.name.length > 0);
}

export function parseNpmOutdated(stdout: string): OutdatedEntry[] {
  const trimmed = stdout.trim();
  if (!trimmed) {
    return [];
  }

  const parsed = JSON.parse(trimmed) as Record<string, Record<string, unknown>>;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return [];
  }

  return Object.entries(parsed).map(([name, entry]) => ({
    name,
    current: normalizeVersion(entry.current),
    wanted: normalizeVersion(entry.wanted),
    latest: normalizeVersion(entry.latest),
  }));
}
