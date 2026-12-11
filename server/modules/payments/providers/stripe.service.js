/**
 * Stripe Payment Provider
 * International cards — kept as an optional global provider.
 */

const PROVIDER = {
  name: 'stripe',
  label: 'Stripe',
  icon: 'credit-card',
  fee: 'Selon contrat / devise',
  settlement: '2 à 7 jours ouvrés',
  target: 'Paiements internationaux Visa / Mastercard',
};

async function processPayment({ amount, currency = 'XOF', description, metadata = {}, returnUrl, cancelUrl }) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) throw new Error('Stripe API not configured');

  const stripe = require('stripe')(secretKey);
  const unitAmount = currency === 'XOF' ? Math.round(amount) : Math.round(amount * 100);
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: [{
      price_data: {
        currency: currency.toLowerCase(),
        product_data: { name: description || 'Paiement PROQUELEC' },
        unit_amount: unitAmount,
      },
      quantity: 1,
    }],
    metadata,
    success_url: returnUrl || `${process.env.SITE_URL || 'https://proquelec.sn'}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: cancelUrl || `${process.env.SITE_URL || 'https://proquelec.sn'}/payment/cancel`,
  });

  return {
    success: true,
    provider: 'stripe',
    transactionId: session.id,
    paymentUrl: session.url,
    status: session.status || 'pending',
    raw: session,
  };
}

async function verifyPayment(transactionId) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) throw new Error('Stripe API not configured');
  const stripe = require('stripe')(secretKey);
  const session = await stripe.checkout.sessions.retrieve(transactionId);
  return {
    success: session.payment_status === 'paid',
    status: session.payment_status === 'paid' ? 'completed' : session.status || 'pending',
    data: session,
  };
}

async function handleWebhook(payload) {
  const event = payload?.type;
  const session = payload?.data?.object || {};
  return {
    event,
    transactionId: session.id,
    status:
      event === 'checkout.session.completed' || session.payment_status === 'paid'
        ? 'completed'
        : 'failed',
    amount: session.amount_total,
  };
}

module.exports = {
  PROVIDER,
  processPayment,
  verifyPayment,
  handleWebhook,
  isConfigured: () => Boolean(process.env.STRIPE_SECRET_KEY),
};
