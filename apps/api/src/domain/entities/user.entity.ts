import { UserRole } from '@guardian/shared';

export class User {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly name: string,
    public readonly role: UserRole,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}
}

export interface UserWithPassword extends User {
  passwordHash: string;
}
