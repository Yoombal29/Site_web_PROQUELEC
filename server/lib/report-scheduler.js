const cron = require('node-cron');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { distributeReport } = require('./report-distributor');

// Configuration des périodes de rapport
const REPORT_CONFIG = {
  daily: {
    cronTime: '0 2 * * *', // Tous les jours à 02:00
    label: 'rapport quotidien',
    daysToKeep: 30,
  },
  weekly: {
    cronTime: '0 0 * * 0', // Tous les dimanches à 00:00
    label: 'rapport hebdomadaire',
    daysToKeep: 90,
  },
  monthly: {
    cronTime: '0 0 1 * *', // 1er du mois à 00:00
    label: 'rapport mensuel',
    daysToKeep: 365,
  },
};

/**
 * Génère un rapport au format choisi et le sauvegarde.
 * @param {string} format - 'pdf' | 'excel' | 'json'
 * @param {string} type - 'daily' | 'weekly' | 'monthly'
 */
function generateReport(format, type) {
  const config = REPORT_CONFIG[type];
  if (!config) {
    console.error(`[REPORT] Type inconnu: ${type}`);
    return false;
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const reportName = `proquelec-report-${type}-${timestamp}.${format}`;
  const reportPath = path.join(__dirname, '../reports', reportName);

  // S'assure que le dossier existe
  const reportsDir = path.join(__dirname, '../reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }

  try {
    // Exécute l'extraction des données via l'API existante
    const query = format === 'json'
      ? `--data-format json`
      : '';

    // Simule un appel à l'API summary et génère le contenu
    // En production, ceci utiliserait rlwrap/node-fetch pour appeler l'API réelle
    const reportContent = generateReportContent(format, type);

    fs.writeFileSync(reportPath, reportContent, 'utf8');

    // Nettoie les anciens rapports
    cleanupOldReports(config.daysToKeep, type);

    console.log(`[REPORT] ${config.label} généré: ${reportName}`);
    return true;
  } catch (error) {
    console.error(`[REPORT] Erreur lors de la génération ${type}:`, error);
    return false;
  }
}

/**
 * Contenu de rapport basique (JSON) - à étendre pour PDF/Excel
 */
function generateReportContent(format, type) {
  const query = format === 'json'
    ? 'format=json&period=' + type
    : '';

  // En production, cette fonction ferait un fetch vers /api/analytics/summary
  // avec les bonnes dates, puis formatterait le résultat.
  // Pour l'instant, retourne un modèle JSON structuré.

  const template = {
    generatedAt: new Date().toISOString(),
    periodType: type,
    format,
    data: {
      totalEvents: 0,
      totalViews: 0,
      uniqueSessions: 0,
      avgLoadTime: 0,
      topPages: [],
      deviceStats: [],
      countryStats: [],
      eventsByType: [],
      dailyStats: [],
    },
    summary: {
      message: 'Rapport PROQUELEC - à remplir par l\'extraction API réelle',
    },
  };

  return JSON.stringify(template, null, 2);
}

/**
 * Nettoie les anciens rapports gardés seulement les N derniers
 */
function cleanupOldReports(daysToKeep, type) {
  const reportsDir = path.join(__dirname, '../reports');
  if (!fs.existsSync(reportsDir)) return;

  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

  const files = fs.readdirSync(reportsDir).filter((f) => f.startsWith(`proquelec-report-${type}-`));

  files.forEach((file) => {
    const filePath = path.join(reportsDir, file);
    const fileStat = fs.statSync(filePath);
    const fileDate = new Date(
      file.replace(`proquelec-report-${type}-`, '').replace('.json', '').replace('.pdf', '')
    );

    if (fileDate < cutoffDate) {
      fs.unlinkSync(filePath);
      console.log(`[REPORT] Ancien rapport supprimé: ${file}`);
    }
  });
}

/**
 * Démarre tous les schedulers de rapports configurés.
 * À appeler dans server/index.js au démarrage.
 */
function startReportSchedulers() {
  console.log('📅 Initialisation des schedulers de rapports...');

  // Rapport quotidien
  cron.schedule(REPORT_CONFIG.daily.cronTime, async () => {
    console.log(`⏰ Début génération ${REPORT_CONFIG.daily.label}...`);
    const generated = await generateReport('pdf', 'daily');
    if (generated) {
      // Distribution automatique
      const distResult = await distributeReport({
        toEmail: process.env.REPORT_EMAIL_RECIPIENT,
        slackWebhook: process.env.SLACK_WEBHOOK_URL,
        reportPath: path.join(__dirname, '../reports', `proquelec-report-daily-${new Date().toISOString().replace(/[:.]/g, '-')}.pdf`),
        reportType: 'daily',
      });
      console.log(`[DIST] Email: ${distResult.emailSent}, Slack: ${distResult.slackSent}`);
    }
  });

  // Rapport hebdomadaire
  cron.schedule(REPORT_CONFIG.weekly.cronTime, async () => {
    console.log(`⏰ Début génération ${REPORT_CONFIG.weekly.label}...`);
    const generated = await generateReport('json', 'weekly');
    if (generated) {
      const reportPath = path.join(__dirname, '../reports', `proquelec-report-weekly-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
      if (require('fs').existsSync(reportPath)) {
        const distResult = await distributeReport({
          toEmail: process.env.REPORT_EMAIL_RECIPIENT,
          slackWebhook: process.env.SLACK_WEBHOOK_URL,
          reportPath,
          reportType: 'weekly',
        });
        console.log(`[DIST] Email: ${distResult.emailSent}, Slack: ${distResult.slackSent}`);
      }
    }
  });

  // Rapport mensuel
  cron.schedule(REPORT_CONFIG.monthly.cronTime, async () => {
    console.log(`⏰ Début génération ${REPORT_CONFIG.monthly.label}...`);
    const generated = await generateReport('json', 'monthly');
    if (generated) {
      const reportPath = path.join(__dirname, '../reports', `proquelec-report-monthly-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
      if (require('fs').existsSync(reportPath)) {
        const distResult = await distributeReport({
          toEmail: process.env.REPORT_EMAIL_RECIPIENT,
          slackWebhook: process.env.SLACK_WEBHOOK_URL,
          reportPath,
          reportType: 'monthly',
        });
        console.log(`[DIST] Email: ${distResult.emailSent}, Slack: ${distResult.slackSent}`);
      }
    }
  });

  console.log('✅ Schedulers de rapports actifs');
}

module.exports = { generateReport, startReportSchedulers, REPORT_CONFIG };
