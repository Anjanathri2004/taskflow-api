import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Controller('tasks')
@UseGuards(AuthGuard('jwt'))
export class TasksController {
  constructor(private service: TasksService) {}

  @Post()
  create(@Req() req, @Body() body: CreateTaskDto) {
    return this.service.create(req.user.userId, body);
  }

  @Get()
  findAll(@Req() req) {
    return this.service.findAll(req.user.userId);
  }

  @Put(':id')
  update(@Req() req, @Param('id') id: string, @Body() body: UpdateTaskDto) {
    return this.service.update(req.user.userId, Number(id), body);
  }

  @Delete(':id')
  remove(@Req() req, @Param('id') id: string) {
    return this.service.remove(req.user.userId, Number(id));
  }
}
