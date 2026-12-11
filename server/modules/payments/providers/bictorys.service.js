'use strict';
const axios = require('axios');

const PROVIDER = {
  name: 'bictorys',
  label: 'Bictorys',
  icon: 'globe',
  fee: 'Selon contrat',
  settlement: 'Selon contrat',
  target: 'Paiements Mobile Money, cartes et entreprises africaines',
};

const API_URL = process.env.BICTORYS_API_URL || 'https://api.bictorys.com/v1';
const API_KEY = process.env.BICTORYS_API_KEY || '';

async function processPayment({ amount, currency = 'XOF', description, metadata = {}, methods = [], customer = {}, returnUrl, cancelUrl }) {
  if (!API_KEY) throw new Error('Bictorys API not configured');
  const response = await axios.post(`${API_URL}/payments`, {
    amount,
    currency,
    description,
    payment_methods: methods,
    metadata,
    customer,
    success_url: returnUrl || `${process.env.SITE_URL || 'https://proquelec.sn'}/payment/success`,
    cancel_url: cancelUrl || `${process.env.SITE_URL || 'https://proquelec.sn'}/payment/cancel`,
    webhook_url: `${process.env.SITE_URL || 'https://proquelec.sn'}/api/webhooks/payments/bictorys`,
  }, { headers: { Authorization: `Bearer ${API_KEY}`, 'Content-Type': 'application/json' } });
  return {
    success: true,
    provider: 'bictorys',
    transactionId: response.data?.id || response.data?.transaction_id,
    paymentUrl: response.data?.checkout_url || response.data?.payment_url,
    status: response.data?.status || 'pending',
    raw: response.data,
  };
}

async function verifyPayment(transactionId) {
  if (!API_KEY) throw new Error('Bictorys API not configured');
  const response = await axios.get(`${API_URL}/payments/${transactionId}`, {
    headers: { Authorization: `Bearer ${API_KEY}` },
  });
  return { success: true, status: response.data?.status === 'paid' ? 'completed' : 'pending', data: response.data };
}

function handleWebhook(payload) {
  return {
    event: payload.event,
    transactionId: payload.data?.id || payload.transaction_id,
    status: payload.event === 'payment.paid' || payload.status === 'paid' ? 'completed' : 'failed',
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
