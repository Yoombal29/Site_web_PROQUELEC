const { DataTypes } = require('sequelize');
const sequelize = require('../core/database').sequelize;

/**
 * Modèle de template de rapport personnalisable.
 * Stocke les préférences utilisateur pour la génération de rapports.
 */
const ReportTemplate = sequelize.define('ReportTemplate', {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Nom du template (ex: "admin_daily", "management_monthly")',
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Description libre du template',
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'ID utilisateur (null = template global/admin)',
  },
  // Configuration du rapport : période, format, champs sélectionnés
  config: {
    type: DataTypes.JSON,
    allowNull: false,
    defaultValue: {
      period: 'daily', // daily | weekly | monthly
      format: 'pdf', // pdf | excel | json
      includeFields: [ // champs à inclure dans le rapport
        'totalEvents',
        'totalViews',
        'uniqueSessions',
        'avgLoadTime',
        'topPages',
        'deviceStats',
        'countryStats',
        'eventsByType',
        'dailyStats',
      ],
      excludeFields: [], // champs à exclure
      customTitle: null, // titre personnalisé
      customFooter: null, // pied de page personnalisé
    },
  },
  // Métadonnées
  isSystem: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: 'True si c\'est un template système (non modifiable par utilisateurs)',
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'report_templates',
  timestamps: true,
});

module.exports = ReportTemplate;
