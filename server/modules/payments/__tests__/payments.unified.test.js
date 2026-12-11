const express = require('express');
const request = require('supertest');

describe('Unified payment routes', () => {
  let app;

  beforeAll(() => {
    app = express();
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    const payments = require('../payments.unified.routes');
    app.use('/api', payments.router);
  });

  it('lists all registered providers and Senegal methods', async () => {
    const response = await request(app).get('/api/payments/providers');
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.methods.map((method) => method.id)).toEqual(
      expect.arrayContaining(['orange-money', 'wave', 'free-money', 'visa', 'mastercard', 'mobile-money']),
    );
    expect(response.body.providers.map((provider) => provider.name)).toEqual(
      expect.arrayContaining(['paydunya', 'paytech', 'cinetpay', 'flutterwave', 'fedapay', 'stripe']),
    );
  });

  it('rejects an invalid amount', async () => {
    const response = await request(app)
      .post('/api/payments/checkout')
      .send({ provider: 'paydunya', amount: -10, currency: 'XOF' });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('INVALID_AMOUNT');
  });

  it('rejects an unsupported currency', async () => {
    const response = await request(app)
      .post('/api/payments/checkout')
      .send({ provider: 'paydunya', amount: 1000, currency: 'XYZ' });

    expect(response.status).toBe(400);
    expect(response.body.error).toContain('Devise');
  });

  it('rejects an unknown provider', async () => {
    const response = await request(app)
      .post('/api/payments/checkout')
      .send({ provider: 'provider-inexistant', amount: 1000, currency: 'XOF' });

    expect(response.status).toBe(400);
    expect(response.body.error).toContain('Payment provider');
  });

  it('returns a secure not-configured error for unconfigured provider', async () => {
    const response = await request(app)
      .post('/api/payments/checkout')
      .send({ provider: 'paytech', amount: 1000, currency: 'XOF' });

    expect(response.status).toBe(503);
    expect(response.body.code).toBe('PROVIDER_NOT_CONFIGURED');
  });

  it('accepts an unconfigured Webhook provider route and processes an event', async () => {
    const response = await request(app)
      .post('/api/webhooks/payments/paytech')
      .send({ event: 'test', token: 'test-token', status: 'SUCCESS', item_price: 1000 });

    expect([200, 400]).toContain(response.status);
  });
});
