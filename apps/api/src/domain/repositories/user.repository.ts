import { UserRole } from '@guardian/shared';
import { User, UserWithPassword } from '../entities/user.entity';

export interface CreateUserData {
  email: string;
  name: string;
  passwordHash: string;
  role: UserRole;
}

export interface UpdateUserData {
  email?: string;
  name?: string;
  passwordHash?: string;
  role?: UserRole;
}

export interface PaginatedUsers {
  users: User[];
  total: number;
}

export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<UserWithPassword | null>;
  findAll(page: number, limit: number): Promise<PaginatedUsers>;
  create(data: CreateUserData): Promise<User>;
  update(id: string, data: UpdateUserData): Promise<User>;
  softDelete(id: string): Promise<void>;
}

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');
