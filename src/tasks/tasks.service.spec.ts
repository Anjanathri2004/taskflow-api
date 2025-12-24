import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Task } from './task.entity';
import { User } from '../users/user.entity';
import { NotFoundException } from '@nestjs/common';

describe('TasksService (Unit)', () => {
  let service: TasksService;

  const mockTaskRepo = {
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  const mockUserRepo = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: getRepositoryToken(Task),
          useValue: mockTaskRepo,
        },
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepo,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  it('should create a task for a user', async () => {
    const userId = 1;
    const taskData = { title: 'Test Task' };

    mockUserRepo.findOne.mockResolvedValue({ id: userId });
    mockTaskRepo.save.mockResolvedValue({
      id: 1,
      title: 'Test Task',
    });

    const result = await service.create(userId, taskData);

    expect(result.title).toBe('Test Task');
    expect(mockUserRepo.findOne).toHaveBeenCalledWith({
      where: { id: userId },
    });
  });

  it('should return all tasks for a user', async () => {
    const userId = 1;

    mockTaskRepo.find.mockResolvedValue([
      { id: 1, title: 'Task 1' },
    ]);

    const result = await service.findAll(userId);

    expect(result.length).toBe(1);
    expect(mockTaskRepo.find).toHaveBeenCalledWith({
      where: { user: { id: userId } },
    });
  });

  it('should update a task', async () => {
    const userId = 1;
    const taskId = 1;

    mockTaskRepo.findOne.mockResolvedValue({
      id: taskId,
      title: 'Old Task',
    });

    mockTaskRepo.save.mockResolvedValue({
      id: taskId,
      title: 'Updated Task',
    });

    const result = await service.update(userId, taskId, {
      title: 'Updated Task',
    });

    expect(result.title).toBe('Updated Task');
  });

  it('should throw error if task not found while updating', async () => {
    mockTaskRepo.findOne.mockResolvedValue(null);

    await expect(
      service.update(1, 99, { title: 'No Task' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('should remove a task', async () => {
    const task = { id: 1, title: 'Task to delete' };

    mockTaskRepo.findOne.mockResolvedValue(task);
    mockTaskRepo.remove.mockResolvedValue(task);

    const result = await service.remove(1, 1);

    expect(result.id).toBe(1);
  });
});
