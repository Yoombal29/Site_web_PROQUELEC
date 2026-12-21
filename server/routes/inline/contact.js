const { authenticateToken, requireAdmin } = require('../../core/middleware');
const { handleAppError } = require('../../core/errors');

function mountContactRoutes(app, pool, deps) {
  const { validateContactRequestPayload, buildEmailNotificationPayload, sendContactNotification, sendEmail, emailTemplates } = deps;

  app.post('/api/partnership-proposals', async (req, res) => {
    const body = req.body || {};
    const requiredFields = [
      'organization',
      'country',
      'contactName',
      'email',
      'phone',
      'partnershipType',
      'proposal',
      'consent',
    ];
    const errors = {};

    requiredFields.forEach((field) => {
      if (field === 'consent') {
        if (body[field] !== true) errors[field] = 'Votre consentement est requis.';
      } else if (!String(body[field] || '').trim()) {
        errors[field] = 'Ce champ est requis.';
      }
    });

    if (body.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(body.email))) {
      errors.email = 'Adresse e-mail invalide.';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ error: 'Validation échouée', details: errors });
    }

    const axes = Array.isArray(body.axes)
      ? body.axes.map((axis) => String(axis).trim()).filter(Boolean)
      : [];
    const safe = (value) => String(value || '').trim();
    const subject = `[Partenariat international] ${safe(body.organization)} — ${safe(body.country)}`;
    const lines = [
      `Organisation : ${safe(body.organization)}`,
      `Pays / Ville : ${safe(body.country)}${body.city ? ` / ${safe(body.city)}` : ''}`,
      `Site web : ${safe(body.website) || 'Non renseigné'}`,
      `Contact : ${safe(body.contactName)} — ${safe(body.role) || 'Fonction non renseignée'}`,
      `E-mail : ${safe(body.email)}`,
      `Téléphone : ${safe(body.phone)}`,
      `Type de partenariat : ${safe(body.partnershipType)}`,
      `Axes concernés : ${axes.length ? axes.join(', ') : 'Non précisé'}`,
      `Expertise / ressources : ${safe(body.expertise) || 'Non renseigné'}`,
      `Calendrier : ${safe(body.timeline) || 'Non renseigné'}`,
      `Budget / financement : ${safe(body.budget) || 'Non renseigné'}`,
      '',
      'Proposition :',
      safe(body.proposal),
      '',
      'Objectifs attendus :',
      safe(body.goals) || 'Non renseigné',
      '',
      'Contribution proposée :',
      safe(body.contribution) || 'Non renseigné',
    ];
    const text = lines.join('\n');
    const html = lines
      .map((line) => line ? `<p>${line.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>` : '<br>')
      .join('');

    try {
      const result = await sendEmail({
        to: 'proquelec@proquelec.sn',
        replyTo: safe(body.email),
        subject,
        text,
        html,
      });

      if (!result.success) {
        return res.status(502).json({
          error: 'EMAIL_SEND_FAILED',
          message: "La proposition n'a pas pu être envoyée.",
        });
      }

      return res.status(201).json({
        success: true,
        simulated: Boolean(result.simulated),
        message: 'Votre proposition de partenariat a été envoyée.',
      });
    } catch (error) {
      handleAppError(error, res);
    }
  });

  app.post('/api/contact-requests', async (req, res) => {
    const { payload, errors } = validateContactRequestPayload(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ error: 'Validation échouée', details: errors });
    }
    const { nom, email, telephone, sujet, message } = payload;
    const fullMessage = `Sujet : ${sujet}\nTéléphone : ${telephone}\n\nMessage :\n${message}`;
    try {
      const result = await pool.query(
        'INSERT INTO public.contact_requests (name, email, message, submitted_at) VALUES ($1, $2, $3, NOW()) RETURNING *',
        [nom, email, fullMessage],
      );
      const emailResult = await sendContactNotification({ nom, email, telephone, sujet, message });
      const emailNotification = buildEmailNotificationPayload(emailResult);
      if (!emailResult.success) {
        console.warn('[CONTACT] Email notification failed:', emailResult.error);
        return res.status(201).json({
          warning: 'EMAIL_SEND_FAILED',
          message: 'Votre demande a été enregistrée, mais la notification email PROQUELEC n\'a pas pu être envoyée.',
          saved: true, contact_request: result.rows[0],
          email_notification: { ...emailNotification, error: emailResult.error || 'Erreur SMTP inconnue' },
        });
      }
      if (emailResult.simulated) {
        console.warn('[CONTACT] Email notification simulated:', emailResult.reason);
      } else {
        console.log('[CONTACT] Email notification sent:', emailResult.messageId);
      }
      res.status(201).json({ ...result.rows[0], email_notification: emailNotification });
    } catch (error) {
      handleAppError(error, res);
    }
  });

  app.post('/api/email/welcome', async (req, res) => {
    try {
      const { email, name } = req.body;
      const template = emailTemplates.welcome(name || 'Utilisateur');
      const result = await sendEmail({ to: email, ...template });
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: "Erreur d'envoi d'email", details: err.message });
    }
  });

  app.post('/api/email/formation-confirmation', async (req, res) => {
    try {
      const { email, formationName, name } = req.body;
      const template = emailTemplates.formationConfirmation(formationName, name || 'Utilisateur');
      const result = await sendEmail({ to: email, ...template });
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: "Erreur d'envoi d'email", details: err.message });
    }
  });

  app.post('/api/email/certification-notification', async (req, res) => {
    try {
      const { email, certificationName, name } = req.body;
      const template = emailTemplates.certificationNotification(certificationName, name || 'Utilisateur');
      const result = await sendEmail({ to: email, ...template });
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: "Erreur d'envoi d'email", details: err.message });
    }
  });
}

module.exports = { mountContactRoutes };
