const { Router } = require('express');
const router = Router();

/**
 * Données normatives statiques — à remplacer par une source réelle (DB/RAG)
 * en production. Ces données sont issues de la NS 01-001 et des textes
 * réglementaires sénégalais associés.
 */
const normesData = [
  { code: 'NS 01-001', type: 'Norme', titre: 'Installations Électriques BT - Règles', chapitre: 'Titre 1', article: '1-1 à 1-100' },
  { code: 'NS 01-001', type: 'Norme', titre: 'Installations Électriques BT - Règles', chapitre: 'Titre 2', article: '2-1 à 2-50' },
  { code: 'Loi n°2021-31', type: 'Loi', titre: 'Code de l\'Électricité', chapitre: 'Dispositions générales', article: '1-10 à 1-25' },
  { code: 'Décret n°2017-1333', type: 'Décret', titre: 'Conformité installations intérieures', chapitre: 'Procédure', article: '1-1 à 1-5' },
  { code: 'Arrêté ministériel n°010158', type: 'Arrêté', titre: 'Matériels ENR exonérés de TVA', chapitre: 'Liste', article: '1-1 à 1-15' },
];

/**
 * GET /api/norme/articles
 * Retourne la liste synthétique des articles de référence.
 */
router.get('/articles', (req, res) => {
  res.json({
    success: true,
    count: normesData.length,
    data: normesData,
  });
});

/**
 * GET /api/norme/search
 * Recherche dans les titres et chapitres des textes normatifs.
 * Paramètre q: chaîne de recherche
 */
router.get('/search', (req, res) => {
  const q = (req.query.q || '').toString().trim().toLowerCase();
  if (!q) {
    return res.json({ success: true, results: [], query: q });
  }
  const results = normesData.filter(
    (item) =>
      item.titre.toLowerCase().includes(q) ||
      item.chapitre.toLowerCase().includes(q) ||
      item.code.toLowerCase().includes(q)
  );
  res.json({ success: true, results, query: q });
});

module.exports = router;