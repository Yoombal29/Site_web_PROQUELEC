/**
 * Middleware d'audit : logge chaque requête entrante/sortante.
 * Format : [AUDIT] METHOD PATH | IP | STATUS CODE | DURATION MS
 */
function auditMiddleware(req, res, next) {
  const start = Date.now();
  const { method, originalUrl, ip } = req;

  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(
      `[AUDIT] ${method} ${originalUrl} | ${ip} | ${res.statusCode} | ${duration}ms`
    );
  });

  next();
}

module.exports = { auditMiddleware };
