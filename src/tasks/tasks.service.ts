import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './task.entity';
import { User } from '../users/user.entity';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task) private taskRepo: Repository<Task>,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  async create(userId: number, data) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    return this.taskRepo.save({ ...data, user });
  }

  findAll(userId: number) {
    return this.taskRepo.find({ where: { user: { id: userId } } });
  }

  async update(userId: number, id: number, data) {
    const task = await this.taskRepo.findOne({
      where: { id, user: { id: userId } },
    });
    if (!task) throw new NotFoundException('Task not found');
    Object.assign(task, data);
    return this.taskRepo.save(task);
  }

  async remove(userId: number, id: number) {
    const task = await this.taskRepo.findOne({
      where: { id, user: { id: userId } },
    });
    if (!task) throw new NotFoundException('Task not found');
    return this.taskRepo.remove(task);
  }
}
