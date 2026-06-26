import { ConflictException, Inject, Injectable } from '@nestjs/common';
import { UserRole } from '@guardian/shared';
import { User, USER_REPOSITORY, UserRepository } from '../../domain';
import { PASSWORD_HASHER, PasswordHasher } from '../../domain/services/password-hasher.interface';

export interface CreateUserInput {
  email: string;
  name: string;
  password: string;
  role?: UserRole;
}

@Injectable()
export class CreateUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: UserRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(input: CreateUserInput): Promise<User> {
    const existing = await this.userRepository.findByEmail(input.email);

    if (existing) {
      throw new ConflictException('Email already in use');
    }

    const passwordHash = await this.passwordHasher.hash(input.password);

    return this.userRepository.create({
      email: input.email,
      name: input.name,
      passwordHash,
      role: input.role ?? UserRole.VIEWER,
    });
  }
}
