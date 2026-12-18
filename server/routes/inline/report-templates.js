const { Router } = require('express');
const router = Router();

// Gestion simple de templates via mémoire.
// Un vrai déploiement utiliserait une table SQL dédiée.
const templatesMap = new Map(); // Map<name, config>

// Charger depuis .env REPORT_TEMPLATES si défini (JSON array de {name, description, config})
function loadTemplatesFromEnv() {
  const envTemplates = process.env.REPORT_TEMPLATES;
  if (envTemplates) {
    try {
      const arr = JSON.parse(envTemplates);
      arr.forEach((t) => {
        if (t && t.name) {
          templatesMap.set(t.name, {
            description: t.description,
            config: t.config || {},
          });
        }
      });
      console.log('[TEMPLATES] Chargé ' + arr.length + ' template(s) depuis env');
    } catch (e) {
      console.warn('[TEMPLATES] Impossible de parser REPORT_TEMPLATES env:', e);
    }
  }
}
loadTemplatesFromEnv();

/**
 * GET /api/report-templates - Retourne tous les templates enregistrés
 */
router.get('/', (req, res) => {
  const result = [];
  templatesMap.forEach((value, key) => {
    result.push({ name: key, description: value.description, config: value.config });
  });
  res.json(result);
});

/**
 * POST /api/report-templates - Enregistrer un nouveau template
 */
router.post('/', (req, res) => {
  const { name, description, config } = req.body || {};
  if (!name) {
    return res.status(400).json({ error: 'Le nom du template est requis' });
  }
  templatesMap.set(name, { description, config });
  res.json({ ok: true, name, config });
});

/**
 * POST /api/report-templates/:id/generate - Générer un rapport en utilisant un template
 * Le template 'id' correspond au nom du template.
 */
router.post('/:name/generate', async (req, res) => {
  try {
    const { name } = req.params;
    const template = templatesMap.get(name);
    if (!template) {
      return res.status(404).json({ error: 'Template introuvable' });
    }

    const pdfReport = require('../lib/pdf-report');
    const { startDate, endDate } = req.body || {};
    const format = template.config.format || 'pdf';
    const periodStart = startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const periodEnd = endDate || new Date().toISOString();

    const pdfPath = await pdfReport.generatePdfReport({
      format,
      periodStart,
      periodEnd,
      outputPath: null,
    });

    res.json({
      message: 'Rapport généré avec le template',
      templateName: name,
      reportPath: pdfPath,
    });
  } catch (error) {
    console.error('[TEMPLATES] Erreur génération:', error);
    res.status(500).json({ error: 'Erreur interne' });
  }
});

/**
 * DELETE /api/report-templates/:name - Supprimer un template
 */
router.delete('/:name', (req, res) => {
  const removed = templatesMap.delete(req.params.name);
  if (!removed) {
    return res.status(404).json({ error: 'Template introuvable' });
  }
  res.json({ ok: true, removed });
});

module.exports = router;
