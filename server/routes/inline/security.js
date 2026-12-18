const { Router } = require('express');
const { v4: uuidv4 } = require('uuid');

const router = Router();

/**
 * En mémoire (à migrer vers une table `security_logs` en production).
 * Limite à 2000 événements récents.
 */
let securityEvents = [];
const MAX_EVENTS = 2000;

/**
 * POST /api/security/log
 * Body : { user?: string, action: string, success: boolean, details?: string }
 * Enregistre un événement de sécurité (tentative d'accès, login, etc.)
 */
router.post('/log', (req, res) => {
  const { user, action, success, details } = req.body || {};
  const event = {
    id: uuidv4(),
    timestamp: new Date().toISOString(),
    user: user || null,
    action,
    success: !!success,
    ip: req.ip,
    details: details || null,
  };
  securityEvents.push(event);
  if (securityEvents.length > MAX_EVENTS) securityEvents.shift();
  res.json({ ok: true, eventId: event.id });
});

/**
 * GET /api/security/events
 * Retourne la liste des événements de sécurité (derniers 200 par défaut, via ?limit=).
 * Réservé aux administrateurs (vérifié côté appelant via middleware existant).
 */
router.get('/events', (req, res) => {
  const limit = parseInt(req.query.limit, 10) || 200;
  res.json({
    events: securityEvents.slice(-limit),
    total: securityEvents.length,
  });
});

module.exports = router;
