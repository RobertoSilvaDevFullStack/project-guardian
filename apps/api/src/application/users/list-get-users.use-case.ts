import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { User, USER_REPOSITORY, UserRepository } from '../../domain';

@Injectable()
export class ListUsersUseCase {
  constructor(@Inject(USER_REPOSITORY) private readonly userRepository: UserRepository) {}

  async execute(page: number, limit: number): Promise<{ users: User[]; total: number }> {
    return this.userRepository.findAll(page, limit);
  }
}

@Injectable()
export class GetUserUseCase {
  constructor(@Inject(USER_REPOSITORY) private readonly userRepository: UserRepository) {}

  async execute(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }
}
