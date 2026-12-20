// Core middleware utilities for the PROQUELEC server

const jwt = require('jsonwebtoken');

function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      return res.status(400).json({
        error: 'Validation échouée',
        details: result.error.issues.map((issue) => ({
          path: issue.path,
          message: issue.message,
        })),
      });
    }
    req.body = result.data;
    next();
  };
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  // Vérifier le JWT secret
  const secret = process.env.JWT_SECRET || process.env.VITE_JWT_SECRET || 'changeme-en-production';

  jwt.verify(token, secret, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
}

function requireAdmin(req, res, next) {
  if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'superadmin')) {
    return res.status(403).json({ error: 'Accès refusé. Droits administrateur requis.' });
  }
  next();
}

function requirePermission(permissionName) {
  return async (req, res, next) => {
    try {
      const userId = req.user.id;
      const userRole = req.user.role;

      // Vérification simplifiée - en production, consulter la BDD des permissions
      const hasAdminRole = userRole === 'admin' || userRole === 'superadmin';

      if (!hasAdminRole && userRole) {
        return res.status(403).json({
          error: 'Permission refusée',
          required_permission: permissionName,
          your_role: userRole,
        });
      }

      next();
    } catch (err) {
      console.error('[PERMISSION] Erreur:', err);
      res.status(500).json({ error: 'Erreur interne lors de la vérification des permissions' });
    }
  };
}

// Middleware d'audit spécifique aux rapports
function reportAuditMiddleware(req, res, next) {
  // Loggage le début de la requête de rapport
  console.log(`[REPORT AUDIT] ${req.method} ${req.originalUrl} | User: ${req.user?.id || 'anonymous'} | IP: ${req.ip}`);
  next();
}

module.exports = { authenticateToken, requireAdmin, requirePermission, reportAuditMiddleware, validate };
