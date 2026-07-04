import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';

describe('TenantGuard (e2e)', () => {
  let app: INestApplication<App>;
  let tenantAId: string;
  let tenantBId: string;
  let ownerUserId: string;
  let ownerEmail: string;
  let adminToken: string;
  let ownerToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    await app.init();

    const tenantA = await request(app.getHttpServer())
      .post('/tenants')
      .send({ name: 'Restaurant A' })
      .expect(201);
    tenantAId = tenantA.body.id;

    const tenantB = await request(app.getHttpServer())
      .post('/tenants')
      .send({ name: 'Restaurant B' })
      .expect(201);
    tenantBId = tenantB.body.id;

    ownerEmail = `tenant-guard-owner-${Date.now()}@example.com`;
    const owner = await request(app.getHttpServer())
      .post('/users')
      .send({
        email: ownerEmail,
        password: 'password123',
        firstName: 'Owner',
        lastName: 'A',
      })
      .expect(201);
    ownerUserId = owner.body.id;

    await request(app.getHttpServer())
      .post(`/users/${ownerUserId}/roles`)
      .send({ roleId: 4 })
      .expect(201);

    const adminEmail = `tenant-guard-admin-${Date.now()}@example.com`;
    const admin = await request(app.getHttpServer())
      .post('/users')
      .send({
        email: adminEmail,
        password: 'password123',
        firstName: 'Platform',
        lastName: 'Admin',
      })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/users/${admin.body.id}/roles`)
      .send({ roleId: 2 })
      .expect(201);

    const adminLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: adminEmail,
        password: 'password123',
      })
      .expect(201);
    adminToken = adminLogin.body.access_token;

    await request(app.getHttpServer())
      .post(`/restaurant/${ownerUserId}/profile`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ tenantId: tenantAId, jobTitle: 'Owner' })
      .expect(201);

    const ownerLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: ownerEmail,
        password: 'password123',
      })
      .expect(201);
    ownerToken = ownerLogin.body.access_token;
    expect(ownerLogin.body.user.tenantId).toBe(tenantAId);
  });

  afterAll(async () => {
    await app.close();
  });

  it('allows access when JWT tenant matches path tenant_id', () => {
    return request(app.getHttpServer())
      .get(`/tenants/${tenantAId}/menu`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .set('X-Request-Id', 'test-request-allowed')
      .expect(200)
      .expect((res) => {
        expect(res.body.tenantId).toBe(tenantAId);
        expect(res.headers['x-request-id']).toBe('test-request-allowed');
      });
  });

  it('denies cross-tenant access with 403', () => {
    return request(app.getHttpServer())
      .get(`/tenants/${tenantBId}/menu`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .set('X-Request-Id', 'test-request-denied')
      .expect(403)
      .expect((res) => {
        expect(res.body.message).toBe('Cross-tenant access denied');
        expect(res.headers['x-request-id']).toBe('test-request-denied');
      });
  });

  it('denies cross-tenant body tenant_id with 403', () => {
    return request(app.getHttpServer())
      .post(`/restaurant/${ownerUserId}/profile`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ tenantId: tenantBId, jobTitle: 'Hacker' })
      .expect(403);
  });
});
