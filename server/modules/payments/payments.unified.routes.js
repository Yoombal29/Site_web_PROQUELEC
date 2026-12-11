'use strict';

const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const { getProvider, getAvailableProviders } = require('./providers');
const paymentService = require('./payments.service');

const SUPPORTED_CURRENCIES = new Set(['XOF', 'USD', 'EUR', 'GBP', 'NGN', 'GHS', 'KES']);
const AFRICAN_METHODS = new Set([
  'orange-money',
  'wave',
  'free-money',
  'card',
  'visa',
  'mastercard',
  'mobile-money',
]);

function normalizeAmount(rawAmount, currency = 'XOF') {
  const value = Number(rawAmount);
  if (!Number.isFinite(value) || value <= 0) {
    throw Object.assign(new Error('Montant invalide'), { status: 400, code: 'INVALID_AMOUNT' });
  }
  // XOF est une devise à unité entière. Les anciennes versions envoyaient parfois des centimes.
  if (currency === 'XOF') return Math.round(value);
  return Math.round(value * 100) / 100;
}

function normalizeStatus(status) {
  const value = String(status || '').toLowerCase();
  if (['completed', 'success', 'successful', 'paid', 'approved', 'accepted', '00'].includes(value)) return 'completed';
  if (['pending', 'processing', 'requires_payment', 'initiated'].includes(value)) return 'pending';
  if (['cancelled', 'canceled', 'expired', 'void'].includes(value)) return 'cancelled';
  return 'failed';
}

async function loadPaymentSettings() {
  const { Pool } = require('pg');
  if (!process.env.DATABASE_URL) return { defaultProvider: 'paydunya', providers: {}, apiKeys: {} };
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  try {
    let result;
    try {
      result = await pool.query(
        'SELECT key, value FROM public.site_settings WHERE key LIKE $1',
        ['payment_%'],
      );
    } catch (schemaError) {
      // Schéma historique: une seule ligne par site (id=1) contenant les colonnes de configuration.
      if (String(schemaError.message || '').includes('column "key"') || String(schemaError.message || '').includes('key')) {
        result = await pool.query('SELECT * FROM public.site_settings WHERE id = 1');
        result.rows = result.rows.map((row) => ({
          key: 'legacy_site_settings',
          value: JSON.stringify(row),
        }));
      } else {
        throw schemaError;
      }
    }

    const settings = {};
    result.rows.forEach((row) => {
      if (row.key === 'legacy_site_settings') {
        try {
          const legacy = JSON.parse(row.value);
          for (const [key, value] of Object.entries(legacy)) settings[key] = value;
        } catch { /* ignore malformed legacy row */ }
        return;
      }
      try { settings[row.key] = JSON.parse(row.value); } catch { settings[row.key] = row.value; }
    });
    return {
      defaultProvider: settings.payment_default_provider || 'paydunya',
      providers: settings.payment_providers || {},
      apiKeys: settings.payment_api_keys || {},
    };
  } finally {
    await pool.end();
  }
}

function safeProviderName(requested, defaultProvider) {
  const name = String(requested || defaultProvider || 'paydunya').trim().toLowerCase();
  if (!name) return 'paydunya';
  return name;
}

router.get('/payments/providers', async (_req, res) => {
  const settings = await loadPaymentSettings();
  const available = getAvailableProviders()
    .filter((item) => settings.providers[item.name]?.enabled !== false)
    .map((item) => {
      const provider = getProvider(item.name);
      return {
        ...item,
        configured: provider.isConfigured(),
        fee: provider.PROVIDER?.fee,
        settlement: provider.PROVIDER?.settlement,
      };
    });

  res.json({
    success: true,
    defaultProvider: settings.defaultProvider,
    methods: [
      { id: 'orange-money', label: 'Orange Money', providers: ['paydunya', 'paytech', 'cinetpay', 'orange', 'intouch'] },
      { id: 'wave', label: 'Wave', providers: ['paydunya', 'paytech', 'cinetpay', 'wave', 'intouch'] },
      { id: 'free-money', label: 'Free Money', providers: ['paydunya', 'paytech', 'cinetpay', 'free', 'intouch'] },
      { id: 'visa', label: 'Visa', providers: ['paydunya', 'cinetpay', 'fedapay', 'flutterwave', 'stripe'] },
      { id: 'mastercard', label: 'Mastercard', providers: ['paydunya', 'cinetpay', 'fedapay', 'flutterwave', 'stripe'] },
      { id: 'mobile-money', label: 'Mobile Money', providers: ['moneroo', 'bictorys', 'eversend', 'yabacash', 'cinetpay', 'flutterwave'] },
    ],
    providers: available,
  });
});

router.post('/payments/checkout', async (req, res) => {
  try {
    const {
      provider: requestedProvider,
      amount: rawAmount,
      currency: rawCurrency = 'XOF',
      description = 'Paiement PROQUELEC',
      metadata = {},
      customer = {},
      methods = [],
      phone,
      returnUrl,
      cancelUrl,
    } = req.body || {};

    const currency = String(rawCurrency).toUpperCase();
    if (!SUPPORTED_CURRENCIES.has(currency)) {
      return res.status(400).json({ success: false, error: 'Devise non prise en charge' });
    }

    const amount = normalizeAmount(rawAmount, currency);
    const settings = await loadPaymentSettings();
    const providerName = safeProviderName(requestedProvider, settings.defaultProvider);

    if (settings.providers?.[providerName]?.enabled === false) {
      return res.status(409).json({ success: false, error: `Le fournisseur ${providerName} est désactivé` });
    }

    let provider;
    try {
      provider = getProvider(providerName);
    } catch (error) {
      return res.status(400).json({ success: false, error: error.message });
    }

    if (!provider.isConfigured()) {
      return res.status(503).json({
        success: false,
        code: 'PROVIDER_NOT_CONFIGURED',
        error: `${provider.PROVIDER.label} n’est pas configuré côté serveur`,
      });
    }

    const normalizedMethods = [...new Set(methods.map((method) => String(method).toLowerCase()))]
      .filter((method) => AFRICAN_METHODS.has(method));

    const session = await provider.processPayment({
      amount,
      currency,
      description,
      metadata: {
        ...metadata,
        origin: 'proquelec-builder',
        createdAt: new Date().toISOString(),
      },
      customer,
      phone: phone || customer.phone,
      methods: normalizedMethods,
      returnUrl,
      cancelUrl,
    });

    res.status(201).json({
      success: true,
      provider: providerName,
      id: session.transactionId || session.id || session.token,
      token: session.transactionId || session.token,
      url: session.paymentUrl || session.url || null,
      status: normalizeStatus(session.status),
      currency,
      amount,
      raw: process.env.NODE_ENV === 'development' ? session.raw : undefined,
    });
  } catch (error) {
    console.error('[PAYMENTS] Checkout error:', error);
    res.status(error.status || 500).json({
      success: false,
      code: error.code || 'PAYMENT_ERROR',
      error: error.message || 'Impossible de créer le paiement',
    });
  }
});

router.get('/payments/status/:provider/:transactionId', async (req, res) => {
  try {
    const providerName = safeProviderName(req.params.provider, 'paydunya');
    const provider = getProvider(providerName);
    if (!provider.isConfigured()) {
      return res.status(503).json({ success: false, error: `${provider.PROVIDER.label} n’est pas configuré` });
    }
    const result = await provider.verifyPayment(req.params.transactionId);
    res.json({
      success: true,
      provider: providerName,
      id: req.params.transactionId,
      status: normalizeStatus(result.status),
      data: result.data || null,
    });
  } catch (error) {
    res.status(error.status || 500).json({ success: false, error: error.message });
  }
});

router.post('/webhooks/payments/:provider', async (req, res) => {
  const providerName = String(req.params.provider).toLowerCase();
  try {
    const provider = getProvider(providerName);
    const event = typeof provider.handleWebhook === 'function'
      ? provider.handleWebhook(req.body)
      : null;

    if (!event) return res.status(202).json({ success: true, ignored: true });

    const transactionId = event.transactionId;
    const status = normalizeStatus(event.status);

    // Mise à jour locale des commandes si la transaction correspond à payment_token.
    try {
      const { pool } = require('../../core/database');
      if (transactionId && pool) {
        await pool.query(
          `UPDATE public.orders
           SET payment_status = $1,
               status = CASE WHEN $1 = 'completed' THEN 'confirmed' ELSE status END,
               updated_at = NOW()
           WHERE payment_token = $2 OR payment_token = $3`,
          [status, String(transactionId), String(event.reference || transactionId)],
        );
      }
    } catch (dbError) {
      console.warn(`[WEBHOOK ${providerName}] DB update failed:`, dbError.message);
    }

    res.status(200).json({ success: true, provider: providerName, transactionId, status });
  } catch (error) {
    console.error(`[WEBHOOK ${providerName}] Error:`, error);
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = { router, basePath: '/api' };
