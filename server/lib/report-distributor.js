const nodemailer = require('nodemailer');
// Use global fetch (Node 18+), fallback to node-fetch if needed
const fetch = globalThis.fetch || require('node-fetch');

/**
 * Configure le transporteur email via SMTP (variables d'environnement).
 * Attendu : SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS
 */
function createTransporter() {
  const host = process.env.SMTP_HOST || 'smtp.example.com';
  const port = parseInt(process.env.SMTP_PORT || '587');
  const user = process.env.SMTP_USER || '';
  const pass = process.env.SMTP_PASS || '';

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // true for 465, false for other ports
    auth: {
      user,
      pass,
    },
  });
}

/**
 * Envoie un rapport par email.
 * @param {Object} options
 * @param {string} options.to - Adresse email destinataire
 * @param {string} options.subject - Objet
 * @param {string} options.html - Contenu HTML
 * @param {string} options.attachments - Tableau de fichiers à joindre [chemin, contentType, filename]
 * @returns {Promise<boolean>}
 */
async function sendEmail(options) {
  try {
    const transporter = createTransporter();
    const mailOptions = {
      from: `"PROQUELEC Rappels" <${process.env.SMTP_FROM || user}>`,
      to: options.to,
      subject: options.subject || 'Rapport PROQUELEC',
      html: options.html || '<p>Veuil trouver ci-joint votre rapport.</p>',
      attachments: options.attachments || [],
    };

    await transporter.sendMail(mailOptions);
    console.log(`[EMAIL] Rapport envoyé à ${options.to}`);
    return true;
  } catch (error) {
    console.error('[EMAIL] Erreur envoi:', error);
    return false;
  }
}

/**
 * Envoie une notification Slack via webhook.
 * @param {string} webhookUrl - URL du webhook Slack
 * @param {string} message - Message à envoyer
 * @returns {Promise<boolean>}
 */
async function sendSlackMessage(webhookUrl, message) {
  if (!webhookUrl) return false;
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: message }),
    });
    console.log('[SLACK] Notification envoyée');
    return true;
  } catch (error) {
    console.error('[SLACK] Erreur envoi:', error);
    return false;
  }
}

/**
 * Distribue un rapport généré (PDF) par email et/ou Slack.
 * @param {Object} options
 * @param {string} options.toEmail - Email destinataire
 * @param {string} options.slackWebhook - URL webhook Slack (optionnel)
 * @param {string} options.reportPath - Chemin du fichier PDF généré
 * @param {string} options.reportType - Type de rapport (daily/weekly/monthly)
 * @returns {Promise<Object>} { emailSent: boolean, slackSent: boolean }
 */
async function distributeReport(options) {
  const { toEmail, slackWebhook, reportPath, reportType } = options || {};

  const results = { emailSent: false, slackSent: false };

  // Joindre le fichier PDF si chemin fourni
  const attachments = [];
  if (reportPath && require('fs').existsSync(reportPath)) {
    const fs = require('fs');
    attachments.push({
      filename: `proquelec-${reportType}.pdf`,
      path: reportPath,
    });
  }

  // Email
  if (toEmail) {
    const emailHtml = `<p>Bonjour,</p><p>Veuillez trouver ci-joint le rapport PROQUELEC <strong>${reportType}</strong>.</p><p>Cordialement,</p><p>L'équipe PROQUELEC</p>`;
    results.emailSent = await sendEmail({
      to: toEmail,
      subject: `Rapport PROQUELEC - ${reportType}`,
      html: emailHtml,
      attachments,
    });
  }

  // Slack
  if (slackWebhook) {
    const message = `*Rapport PROQUELEC* \nType : ${reportType}\nGénéré : ${new Date().toLocaleString('fr-FR')}`;
    results.slackSent = await sendSlackMessage(slackWebhook, message);
  }

  return results;
}

module.exports = { sendEmail, sendSlackMessage, distributeReport };
