import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { UserRole } from '@guardian/shared';
import { User, USER_REPOSITORY, UserRepository } from '../../domain';
import { PASSWORD_HASHER, PasswordHasher } from '../../domain/services/password-hasher.interface';

export interface UpdateUserInput {
  id: string;
  email?: string;
  name?: string;
  password?: string;
  role?: UserRole;
}

@Injectable()
export class UpdateUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: UserRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(input: UpdateUserInput): Promise<User> {
    const existing = await this.userRepository.findById(input.id);

    if (!existing) {
      throw new NotFoundException('User not found');
    }

    const passwordHash = input.password
      ? await this.passwordHasher.hash(input.password)
      : undefined;

    return this.userRepository.update(input.id, {
      email: input.email,
      name: input.name,
      passwordHash,
      role: input.role,
    });
  }
}

@Injectable()
export class DeleteUserUseCase {
  constructor(@Inject(USER_REPOSITORY) private readonly userRepository: UserRepository) {}

  async execute(id: string): Promise<void> {
    const existing = await this.userRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('User not found');
    }

    await this.userRepository.softDelete(id);
  }
}
