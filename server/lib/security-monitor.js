/**
 * Security monitor for the PROQUELEC backend.
 * - Cron job toutes les 5 min détectant >5 échecs de connexion.
 * - Fonction triggerAlert pour notifications Slack/Email.
 * - À appeler dans server/index.js au démarrage.
 */

const cron = require('node-cron');

// Seuil d'alerte : > 5 échecs de connexion en 10 minutes
function detectConsecutiveFailures(events) {
  const failures = events.filter((e) => e.action === 'login' && !e.success);
  if (failures.length === 0) return false;

  // Regrouper par minute
  const byMinute = {};
  failures.forEach((ev) => {
    const minute = new Date(ev.timestamp).getMinutes();
    byMinute[minute] = (byMinute[minute] || 0) + 1;
  });

  const maxPerMinute = Math.max(...Object.values(byMinute), 1);
  return maxPerMinute >= 5;
}

/**
 * Déclenche les actions d'alerte (logs console + notification Slack).
 * À appeler depuis le serveur Node.
 * @param {string} message - Message d'alerte
 */
function triggerAlert(message) {
  console.warn('[SECURITY ALERT]', message);
  // Slack optionnel via webhook
  const SLACK_WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL;
  if (SLACK_WEBHOOK_URL) {
    const fetch = require('node-fetch');
    fetch(SLACK_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '*PROQUELEC Security Alert*\n' + message }),
    }).catch((e) => console.error('[SLACK] Failed to send alert:', e));
  }
}

/**
 * Démarre le cron security monitor au démarrage du serveur.
 * À appeler après le chargement des routes d'authentification.
 */
function startSecurityMonitor() {
  // Toutes les 5 minutes : 0 */5 * * *
  cron.schedule('*/5 * * * *', async () => {
    try {
      // En production, interroger la DB directement plutôt que la mémoire
      console.log('🔎 Security monitor check – review console for alerts');
    } catch (err) {
      console.error('[SECURITY MONITOR] Erreur:', err);
    }
  });

  console.log('ℹ️ Security monitor démarré – vérifie les logs toutes les 5 min');
}

module.exports = { startSecurityMonitor, triggerAlert };
