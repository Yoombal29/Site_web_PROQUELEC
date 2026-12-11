'use strict';
const axios = require('axios');

const PROVIDER = {
  name: 'yabacash',
  label: 'Yabacash',
  icon: 'globe',
  fee: 'Selon contrat',
  settlement: 'Selon contrat',
  target: 'Paiement marchand au Sénégal et Afrique de l’Ouest',
};

const API_URL = process.env.YABACASH_API_URL || '';
const API_KEY = process.env.YABACASH_API_KEY || '';

async function processPayment({ amount, currency = 'XOF', description, metadata = {}, methods = [], customer = {}, returnUrl, cancelUrl }) {
  if (!API_URL || !API_KEY) throw new Error('Yabacash API not configured');
  const response = await axios.post(`${API_URL}/payments`, {
    amount,
    currency,
    description,
    methods,
    metadata,
    customer,
    return_url: returnUrl,
    cancel_url: cancelUrl,
    notify_url: `${process.env.SITE_URL || 'https://proquelec.sn'}/api/webhooks/payments/yabacash`,
  }, { headers: { Authorization: `Bearer ${API_KEY}`, 'Content-Type': 'application/json' } });
  return { success: true, provider: 'yabacash', transactionId: response.data?.id || response.data?.transaction_id, paymentUrl: response.data?.checkout_url || response.data?.payment_url, status: 'pending', raw: response.data };
}

async function verifyPayment(transactionId) {
  if (!API_URL || !API_KEY) throw new Error('Yabacash API not configured');
  const response = await axios.get(`${API_URL}/payments/${transactionId}`, { headers: { Authorization: `Bearer ${API_KEY}` } });
  return { success: true, status: response.data?.status === 'success' ? 'completed' : 'pending', data: response.data };
}

function handleWebhook(payload) {
  return { event: payload.event, transactionId: payload.transaction_id || payload.data?.id, status: payload.status === 'success' || payload.event === 'payment.success' ? 'completed' : 'failed', amount: payload.amount };
}

module.exports = { PROVIDER, processPayment, verifyPayment, handleWebhook, isConfigured: () => Boolean(API_URL && API_KEY) };
