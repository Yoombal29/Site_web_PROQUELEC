const PDFDocument = require('pdfkit');
// Use global fetch (Node 18+), fallback to simple HTTP if needed
const fetch = globalThis.fetch || require('node-fetch');
const path = require('path');
const fs = require('fs');

const REPORTS_DIR = path.join(__dirname, '../reports');
if (!fs.existsSync(REPORTS_DIR)) {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
}

/**
 * Génère un rapport PDF à partir des données analytiques.
 * @param {Object} options
 * @param {string} options.format - 'daily' | 'weekly' | 'monthly'
 * @param {string} options.periodStart - Date de début (ISO)
 * @param {string} options.periodEnd - Date de fin (ISO)
 * @param {string} options.outputPath - Chemin de sortie (optionnel, auto-généré)
 * @returns {Promise<string>} Chemin du fichier PDF généré
 */
async function generatePdfReport(options = {}) {
  const format = options.format || 'daily';
  const periodStart = options.periodStart || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const periodEnd = options.periodEnd || new Date().toISOString();

  try {
    // Récupère les données via l'API summary
    const queryString = new URLSearchParams({
      startDate: periodStart,
      endDate: periodEnd,
      format: 'json',
    }).toString();

    const res = await fetch(`/api/analytics/summary?${queryString}`, {
      credentials: 'include',
    });

    if (!res.ok) throw new Error('Erreur récupération données analytiques');

    const data = await res.json();

    // Création du document PDF
    const outputPath = options.outputPath || path.join(REPORTS_DIR, `proquelec-report-${format}-${new Date().toISOString().replace(/[:.]/g, '-')}.pdf`);
    const doc = new PDFDocument({
      autoFirstPage: false,
      margin: 50,
    });

    const out = fs.createWriteStream(outputPath);
    doc.pipe(out);

    // Page de titre
    addTitlePage(doc, data, format);
    // Sommaire / statistiques clés
    addKeyStats(doc, data);
    // Top pages
    addTopPages(doc, data.topPages);
    // Device & Country stats
    addDeviceCountry(doc, data.deviceStats, data.countryStats);
    // Daily stats table
    addDailyStats(doc, data.dailyStats);
    // Footer
    addFooter(doc);

    doc.end();

    return new Promise((resolve, reject) => {
      out.on('finish', () => resolve(outputPath));
      out.on('error', reject);
    });
  } catch (error) {
    console.error('[PDF] Erreur génération:', error);
    throw error;
  }
}

/**
 * Page de titre du rapport
 */
function addTitlePage(doc, data, format) {
  doc.addPage();
  doc.fontSize(20).text('PROQUELEC - Rapport Analytique', { align: 'center' });
  doc.fontSize(12).text(`Période : ${format}, du ${new Date(options.periodStart).toLocaleDateString()} au ${new Date(options.periodEnd).toLocaleDateString()}`, { align: 'center' });
  doc.moveDown(3);
  doc.fontSize(10).text(`Généré le ${new Date().toLocaleString('fr-FR')}`, { align: 'center' });
  doc.fontSize(10).text(`Type de rapport : ${format}`, { align: 'center' });
}

/**
 * Statistiques clés en haut
 */
function addKeyStats(doc, data) {
  doc.moveDown(2);
  const stats = data.totalEvents ? {
    totalEvents: data.totalEvents,
    totalViews: data.totalViews,
    uniqueSessions: data.uniqueSessions,
    avgLoadTime: Math.round(data.avgLoadTime),
  } : { totalEvents: 0, totalViews: 0, uniqueSessions: 0, avgLoadTime: 0 };

  doc.fontSize(10).text(`Événements totaux : ${stats.totalEvents.toLocaleString()}`);
  doc.text(`Vues totales : ${stats.totalViews.toLocaleString()}`);
  doc.text(`Sessions uniques : ${stats.uniqueSessions.toLocaleString()}`);
  doc.tick(60);
  doc.text(`Temps de chargement moyen : ${stats.avgLoadTime} ms`);
  doc.moveDown(3);
}

/**
 * Top 10 des pages
 */
function addTopPages(doc, topPages) {
  if (!topPages || topPages.length === 0) {
    doc.text('Aucune donnée de pages disponibles.');
    return;
  }
  doc.fontSize(10).text('Top 10 des pages les plus consultées :');
  doc.tick(60);
  topPages.slice(0, 10).forEach((p, i) => {
    doc.text(`${i + 1}. ${p.page} - ${p.views} vues`);
  });
  doc.moveDown(2);
}

/**
 * Appareils et Pays
 */
function addDeviceCountry(doc, deviceStats, countryStats) {
  doc.fontSize(10).text('Répartition par type d\'appareils :');
  if (deviceStats && deviceStats.length > 0) {
    deviceStats.slice(0, 5).forEach((d) => {
      doc.text(` - ${d.device}: ${d.count} clics`);
    });
  }
  doc.moveDown(1);
  doc.fontSize(10).text('Top 5 des pays :');
  if (countryStats && countryStats.length > 0) {
    countryStats.slice(0, 5).forEach((c) => {
      doc.text(` - ${c.country}: ${c.count} visites`);
    });
  }
  doc.moveDown(3);
}

/**
 * Évolution quotidienne
 */
function addDailyStats(doc, dailyStats) {
  if (!dailyStats || dailyStats.length === 0) {
    doc.text('Aucune donnée quotidienne disponible.');
    return;
  }
  doc.fontSize(10).text('Évolution quotidienne des événements :');
  dailyStats.slice(0, 14).forEach((d) => {
    const date = new Date(d.date).toLocaleDateString('fr-FR');
    doc.text(` ${date} : ${d.events} événements, ${d.uniqueSessions} sessions uniques`);
  });
  doc.moveDown(2);
}

/**
 * Pied de page
 */
function addFooter(doc) {
  doc.moveTo(50, doc.page.height - 50);
  doc.lineTo(doc.page.width - 50, doc.page.height - 50);
  doc.stroke();
  doc.fontSize(8).text(`PROQUELEC - Rapport confidentiel - Page ${doc.page.number}`, { align: 'center' });
}

module.exports = { generatePdfReport };
