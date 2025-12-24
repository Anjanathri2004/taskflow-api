import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('AuthService (Unit)', () => {
  let service: AuthService;

  const mockUser = {
    id: 1,
    email: 'test@test.com',
    password: 'hashedPassword',
  };

  const mockUserRepo = {
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockUsersService = {
    findByEmail: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('mockToken'),
  };

  beforeEach(async () => {
    jest.spyOn(bcrypt, 'compare').mockResolvedValue(true);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: mockUserRepo },
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should generate token for valid credentials', async () => {
    mockUsersService.findByEmail.mockResolvedValue(mockUser);

    const result = await service.login({
      email: 'test@test.com',
      password: 'password',
    });

    expect(result).toEqual({
      access_token: 'mockToken',
    });
  });

  it('should throw error for invalid user', async () => {
    mockUsersService.findByEmail.mockResolvedValue(null);

    await expect(
      service.login({ email: 'wrong@test.com', password: 'password' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
