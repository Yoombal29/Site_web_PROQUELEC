const { Router } = require('express');
const pdfReport = require('../../lib/pdf-report');
const { authenticateToken, requireAdmin } = require('../../core/middleware');

const router = Router();

/**
 * POST /api/reports/pdf
 * Body : { format: 'daily' | 'weekly' | 'monthly', startDate?: string, endDate?: string, outputPath?: string }
 * Génère un rapport PDF et le retourne en réponse (chemin de fichier).
 */
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { format, startDate, endDate, outputPath } = req.body || {};
    const pdfPath = await pdfReport.generatePdfReport({ format, startDate, endDate, outputPath });

    // Lecture du fichier pour réponse binaire
    const fs = require('fs');
    const content = fs.readFileSync(pdfPath);

    res.set('Content-Disposition', `attachment; filename="proquelec-report-${format}.pdf"`);
    res.set('Content-Type', 'application/pdf');
    res.send(content);
  } catch (error) {
    console.error('[PDF-REPORT] Erreur:', error);
    res.status(500).json({ error: error.message || 'Erreur génération PDF' });
  }
});

module.exports = router;
