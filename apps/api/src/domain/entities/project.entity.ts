import { PackageManager } from '@guardian/shared';

export class Project {
  constructor(
    public readonly id: string,
    public readonly workspaceId: string,
    public readonly name: string,
    public readonly slug: string,
    public readonly localPath: string,
    public readonly repositoryUrl: string | null,
    public readonly packageManager: PackageManager | null,
    public readonly isActive: boolean,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}
}
