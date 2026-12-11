'use strict';
const axios = require('axios');

const PROVIDER = {
  name: 'moneroo',
  label: 'Moneroo',
  icon: 'globe',
  fee: 'Selon contrat',
  settlement: 'Selon contrat',
  target: 'Mobile Money Afrique de l’Ouest et cartes',
};

const API_URL = process.env.MONEROO_API_URL || 'https://api.moneroo.io/v1';
const API_KEY = process.env.MONEROO_API_KEY || '';

async function processPayment({ amount, currency = 'XOF', description, metadata = {}, methods = [], customer = {}, returnUrl, cancelUrl }) {
  if (!API_KEY) throw new Error('Moneroo API not configured');
  const response = await axios.post(`${API_URL}/payments`, {
    amount,
    currency,
    description,
    methods,
    metadata,
    customer,
    return_url: returnUrl || `${process.env.SITE_URL || 'https://proquelec.sn'}/payment/success`,
    cancel_url: cancelUrl || `${process.env.SITE_URL || 'https://proquelec.sn'}/payment/cancel`,
    callback_url: `${process.env.SITE_URL || 'https://proquelec.sn'}/api/webhooks/payments/moneroo`,
  }, { headers: { Authorization: `Bearer ${API_KEY}`, 'Content-Type': 'application/json' } });
  return {
    success: true,
    provider: 'moneroo',
    transactionId: response.data?.id || response.data?.transaction_id,
    paymentUrl: response.data?.checkout_url || response.data?.payment_url,
    status: response.data?.status || 'pending',
    raw: response.data,
  };
}

async function verifyPayment(transactionId) {
  if (!API_KEY) throw new Error('Moneroo API not configured');
  const response = await axios.get(`${API_URL}/payments/${transactionId}`, {
    headers: { Authorization: `Bearer ${API_KEY}` },
  });
  return { success: true, status: response.data?.status === 'success' ? 'completed' : 'pending', data: response.data };
}

function handleWebhook(payload) {
  return {
    event: payload.event,
    transactionId: payload.data?.id || payload.transaction_id,
    status: payload.event === 'payment.success' || payload.status === 'success' ? 'completed' : 'failed',
    amount: payload.data?.amount || payload.amount,
  };
}

module.exports = {
  PROVIDER,
  processPayment,
  verifyPayment,
  handleWebhook,
  isConfigured: () => Boolean(API_KEY),
};
