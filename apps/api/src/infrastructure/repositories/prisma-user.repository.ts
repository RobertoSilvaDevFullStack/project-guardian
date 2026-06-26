import { Injectable } from '@nestjs/common';
import { UserRole as PrismaUserRole } from '@prisma/client';
import { UserRole } from '@guardian/shared';
import {
  CreateUserData,
  PaginatedUsers,
  UpdateUserData,
  User,
  UserRepository,
  UserWithPassword,
} from '../../domain';
import { PrismaService } from '../database/prisma.service';

function mapRole(role: PrismaUserRole): UserRole {
  return role as UserRole;
}

function toUser(record: {
  id: string;
  email: string;
  name: string;
  role: PrismaUserRole;
  createdAt: Date;
  updatedAt: Date;
}): User {
  return new User(
    record.id,
    record.email,
    record.name,
    mapRole(record.role),
    record.createdAt,
    record.updatedAt,
  );
}

@Injectable()
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<User | null> {
    const record = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
    });
    return record ? toUser(record) : null;
  }

  async findByEmail(email: string): Promise<UserWithPassword | null> {
    const record = await this.prisma.user.findFirst({
      where: { email, deletedAt: null },
    });

    if (!record) {
      return null;
    }

    return {
      ...toUser(record),
      passwordHash: record.passwordHash,
    };
  }

  async findAll(page: number, limit: number): Promise<PaginatedUsers> {
    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      this.prisma.user.findMany({
        where: { deletedAt: null },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where: { deletedAt: null } }),
    ]);

    return {
      users: records.map(toUser),
      total,
    };
  }

  async create(data: CreateUserData): Promise<User> {
    const record = await this.prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        passwordHash: data.passwordHash,
        role: data.role,
      },
    });

    return toUser(record);
  }

  async update(id: string, data: UpdateUserData): Promise<User> {
    const record = await this.prisma.user.update({
      where: { id },
      data: {
        email: data.email,
        name: data.name,
        passwordHash: data.passwordHash,
        role: data.role,
      },
    });

    return toUser(record);
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}
