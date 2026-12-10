/**
 * Tests pour le module de routes Auth & Users
 */
// @vitest-environment node
const express = require('express');
const request = require('supertest');
const jsonwebtoken = require('jsonwebtoken');
const assert = require('node:assert/strict');

process.env.JWT_SECRET = 'test-secret';

// Mock pool
const mockPool = {
  query: vi.fn(),
  connect: vi.fn(() =>
    Promise.resolve({
      query: vi.fn(),
      release: vi.fn(),
    })
  ),
};

// Mock dependencies
const bcrypt = {
  hash: vi.fn((pwd) => Promise.resolve(`hashed_${pwd}`)),
  compare: vi.fn((pwd, hash) => Promise.resolve(hash === `hashed_${pwd}`)),
};

const jwt = {
  sign: vi.fn((payload, secret) => `token_${payload.email}_${secret}`),
};

const JWT_SECRET = 'test-secret';
const sendNewUserNotification = vi.fn(() => Promise.resolve({ success: true }));

const { mountAuthUsersRoutes } = require('../../routes/inline/auth-users');

function createTestApp() {
  const app = express();
  app.use(express.json());
  mountAuthUsersRoutes(app, mockPool, { bcrypt, jwt, JWT_SECRET, sendNewUserNotification });
  return app;
}

describe('Auth & Users Routes', () => {
  let app;

  beforeAll(() => {
    app = createTestApp();
  });

  afterEach(() => {
    mockPool.query.mockReset();
    vi.clearAllMocks();
  });

  describe('POST /api/auth/login', () => {
    it('devrait rejeter un email manquant', async () => {
      const res = await request(app).post('/api/auth/login').send({ password: 'test123' });

      assert.equal(res.status, 400);
      assert.equal(res.body.error, 'Email et mot de passe requis');
    });

    it('devrait rejeter des identifiants invalides', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@test.com', password: 'wrong' });

      assert.equal(res.status, 401);
      assert.equal(res.body.error, 'Identifiants invalides');
    });

    it('devrait authentifier un utilisateur valide', async () => {
      mockPool.query.mockResolvedValueOnce({
        rows: [
          {
            id: '1',
            email: 'test@test.com',
            password_hash: 'hashed_password123',
            role: 'admin',
            is_active: true,
          },
        ],
      });

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@test.com', password: 'password123' });

      assert.equal(res.status, 200);
      assert.ok(res.body.access_token);
      assert.equal(res.body.user.email, 'test@test.com');
    });
  });

  describe('POST /api/auth/register', () => {
    it('devrait rejeter un mot de passe trop court', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'test@test.com', password: '12345' });

      assert.equal(res.status, 400);
      assert.ok(res.body.error.includes('6 caractères'));
    });
  });

  describe('GET /api/users', () => {
    it('devrait retourner la liste des utilisateurs', async () => {
      mockPool.query.mockResolvedValueOnce({
        rows: [
          { id: '1', email: 'admin@test.com', role: 'admin', status: true, created_at: new Date() },
          { id: '2', email: 'user@test.com', role: 'user', status: true, created_at: new Date() },
        ],
      });

      const token = jsonwebtoken.sign(
        { id: '1', email: 'admin@test.com', role: 'admin' },
        JWT_SECRET
      );

      const res = await request(app).get('/api/users').set('Authorization', `Bearer ${token}`);

      assert.equal(res.status, 200);
      assert.equal(res.body.length, 2);
    });
  });
});
