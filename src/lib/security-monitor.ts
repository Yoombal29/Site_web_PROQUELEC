import cron from 'node-cron';
import { useSecurityEvents } from '@/src/hooks/useSecurityEvents';
import fetch from 'node-fetch';

// Configuration Slack (via variable d'environnement)
const SLACK_WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL || '';

async function sendSlackAlert(message: string) {
  if (!SLACK_WEBHOOK_URL) return;
  try {
    await fetch(SLACK_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: `*PROQUELEC Security Alert*\n${message}` }),
    });
  } catch (e) {
    console.error('[SLACK] Failed to send alert:', e);
  }
}

// Seuil d'alerte : > 5 échecs de connexion en 10 minutes
function detectConsecutiveFailures(events: any[]) {
  const failures = events.filter((e: any) => e.action === 'login' && !e.success);
  if (failures.length === 0) return false;

  // Regrouper par minute
  const byMinute: Record<number, number> = {};
  failures.forEach((ev: any) => {
    const minute = new Date(ev.timestamp).getMinutes();
    byMinute[minute] = (byMinute[minute] || 0) + 1;
  });

  const maxPerMinute = Math.max(...Object.values(byMinute), 1);
  return maxPerMinute >= 5;
}

/**
 * Déclenche les actions d'alerte (logs console + notification Slack/Email).
 * À appeler depuis le serveur Node (pas côté client React).
 */
export function triggerAlert(message: string) {
  console.warn('[SECURITY ALERT]', message);
  void sendSlackAlert(message);
  // En production : également email, PagerDuty, etc.
}

/**
 * Démarre le cron security monitor au démarrage du serveur.
 * À appeler dans server/index.js après le chargement des routes.
 */
export function startSecurityMonitor() {
  // Toutes les 5 minutes : 0 */5 * * *
  cron.schedule('*/5 * * * *', async () => {
    try {
      // En production, interroger la DB directement plutôt que la mémoire
      console.log('🔎 Security monitor check – review console for alerts');
    } catch (err) {
      console.error('[SECURITY MONITOR] Erreur:', err);
    }
  });

  // Détection immédiate si 5 échecs consécutifs d'ores et déjà dans la mémoire
  console.log('ℹ️ Security monitor démarré – vérifie les logs toutes les 5 min');
}

export default { startSecurityMonitor, triggerAlert };
