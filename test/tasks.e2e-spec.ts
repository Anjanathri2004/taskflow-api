import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Tasks Module (E2E)', () => {
  let app: INestApplication;
  let token: string;
  let taskId: number;

  beforeAll(async () => {
    const moduleFixture: TestingModule =
      await Test.createTestingModule({
        imports: [AppModule],
      }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // 🔐 Login to get JWT
    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'test@test.com',
        password: '123456',
      });

    token = loginRes.body.access_token;
  });

  afterAll(async () => {
    await app.close();
  });

  // ✅ CREATE TASK
  it('should create a task', async () => {
    const res = await request(app.getHttpServer())
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'E2E Task',
        description: 'Testing task creation',
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');

    taskId = res.body.id;
  });

  // ✅ GET ALL TASKS
  it('should get all tasks', async () => {
    const res = await request(app.getHttpServer())
      .get('/tasks')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  // ✅ UPDATE TASK
  it('should update a task', async () => {
    const res = await request(app.getHttpServer())
      .put(`/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Updated Task Title',
      });

    expect(res.status).toBe(200);
  });

  // ✅ DELETE TASK
  it('should delete a task', async () => {
    const res = await request(app.getHttpServer())
      .delete(`/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
  });

  // ❌ UNAUTHORIZED ACCESS
  it('should block access without JWT', async () => {
    const res = await request(app.getHttpServer()).get('/tasks');
    expect(res.status).toBe(401);
  });
});
