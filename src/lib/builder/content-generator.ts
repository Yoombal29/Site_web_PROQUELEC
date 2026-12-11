/**
 * content-generator.ts — Génération de contenu sectoriel pour le builder.
 *
 * Fournit des textes, images placeholders, données de test et suggestions de
 * blocs par secteur. Le moteur est déterministe : aucun appel réseau, aucune
 * valeur aléatoire, ce qui garantit des tests stables et des exports propres.
 */

import {
  normalizeCraftDocument,
  nodeType,
  type CraftDocument,
  type CraftNode,
} from './export-engine';

export type BusinessSector =
  | 'electricite'
  | 'sante'
  | 'immobilier'
  | 'education'
  | 'ecommerce'
  | 'restaurant'
  | 'generic';

export interface GeneratedStat {
  value: string;
  label: string;
}

export interface GeneratedService {
  icon: string;
  title: string;
  text: string;
}

export interface GeneratedTestimonial {
  name: string;
  role: string;
  text: string;
  rating: number;
}

export interface GeneratedFaq {
  question: string;
  answer: string;
}

export interface GeneratedPlan {
  name: string;
  price: string;
  period: string;
  features: string[];
  cta: string;
  featured?: boolean;
}

export interface SectorPreset {
  id: BusinessSector;
  label: string;
  emoji: string;
  keywords: string[];
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    surface: string;
    text: string;
  };
  badge: string;
  headline: string;
  subheadline: string;
  ctaLabel: string;
  secondaryCtaLabel: string;
  about: { title: string; text: string };
  services: GeneratedService[];
  stats: GeneratedStat[];
  testimonials: GeneratedTestimonial[];
  faq: GeneratedFaq[];
  contact: { title: string; subtitle: string; ctaLabel: string; phone: string; email: string; address: string };
  pricing: GeneratedPlan[];
  testimonialSectionTitle: string;
  servicesSectionTitle: string;
  pricingSectionTitle: string;
}

export const SECTOR_PRESETS: Record<BusinessSector, SectorPreset> = {
  electricite: {
    id: 'electricite',
    label: 'Électricité / BTP',
    emoji: '⚡',
    keywords: ['electricite', 'électricien', 'électricité', 'installation', 'depannage', 'tableau', 'btp'],
    colors: { primary: '#2563eb', secondary: '#0f172a', accent: '#f59e0b', surface: '#ffffff', text: '#0f172a' },
    badge: 'Électricité certifiée NF C 15-100',
    headline: 'Votre électricien de confiance, disponible 24/7',
    subheadline:
      'Installation, maintenance et dépannage électrique. Des interventions rapides, propres et garanties.',
    ctaLabel: 'Demander un devis gratuit',
    secondaryCtaLabel: 'Découvrir nos services',
    about: {
      title: 'Une expertise électrique de terrain',
      text: 'Nos techniciens habilités interviennent sur les logements, bureaux et sites industriels. Chaque chantier est contrôlé et documenté.',
    },
    services: [
      { icon: '🔌', title: 'Installation électrique', text: 'Tableaux, câblage et mise aux normes pour tous vos locaux.' },
      { icon: '🛠️', title: 'Maintenance préventive', text: 'Contrôles réguliers, thermographie et rapports détaillés.' },
      { icon: '🚨', title: 'Dépannage urgent', text: 'Une équipe mobilisable 24/7 pour sécuriser votre installation.' },
    ],
    stats: [
      { value: '150+', label: 'installations réalisées' },
      { value: '15+', label: 'ans d’expérience' },
      { value: '24/7', label: 'assistance urgence' },
    ],
    testimonials: [
      { name: 'Aminata Diallo', role: 'Particulier — Dakar', text: 'Intervention rapide et travail très propre. Le tableau est nickel.', rating: 5 },
      { name: 'Moussa Ndiaye', role: 'Gérant d’entreprise', text: 'Une équipe réactive : notre atelier a repris le jour même.', rating: 5 },
      { name: 'Fatou Sow', role: 'Syndic de copropriété', text: 'Le rapport de contrôle était clair et complet.', rating: 4 },
    ],
    faq: [
      { question: 'Intervenez-vous en urgence ?', answer: 'Oui, une astreinte 24/7 est disponible pour les pannes et dangers électriques.' },
      { question: 'Vos installations sont-elles garanties ?', answer: 'Toutes nos interventions sont garanties et documentées par un rapport de conformité.' },
      { question: 'Quels secteurs couvrez-vous ?', answer: 'Logements, bureaux, commerces, écoles et sites industriels.' },
    ],
    contact: {
      title: 'Un projet électrique ? Parlons-en.',
      subtitle: 'Devis gratuit sous 24h. Nos techniciens interviennent à Dakar et dans tout le Sénégal.',
      ctaLabel: 'Nous contacter',
      phone: '+221 33 000 00 00',
      email: 'contact@proquelec.sn',
      address: 'Dakar, Sénégal',
    },
    pricing: [
      { name: 'Intervention', price: '15 000', period: 'FCFA', features: ['Diagnostic sur place', 'Main-d’œuvre incluse', 'Garantie 3 mois'], cta: 'Demander' },
      { name: 'Maintenance annuelle', price: '120 000', period: 'FCFA / an', features: ['2 visites de contrôle', 'Thermographie incluse', 'Priorité d’intervention'], cta: 'Choisir', featured: true },
      { name: 'Contrat entreprise', price: 'Sur devis', period: 'selon le site', features: ['Audit complet', 'Astreinte 24/7', 'Interlocuteur dédié'], cta: 'Nous contacter' },
    ],
    testimonialSectionTitle: 'Ils nous font confiance',
    servicesSectionTitle: 'Nos services électriques',
    pricingSectionTitle: 'Nos forfaits',
  },
  sante: {
    id: 'sante',
    label: 'Santé / Clinique',
    emoji: '🩺',
    keywords: ['sante', 'santé', 'clinique', 'medecin', 'médecin', 'hopital', 'hôpital', 'cabinet', 'soins'],
    colors: { primary: '#0d9488', secondary: '#134e4a', accent: '#14b8a6', surface: '#ffffff', text: '#0f172a' },
    badge: 'Soins centrés sur le patient',
    headline: 'Une santé accessible, humaine et de proximité',
    subheadline:
      'Consultations, suivi et prévention avec une équipe médicale attentive et des équipements modernes.',
    ctaLabel: 'Prendre rendez-vous',
    secondaryCtaLabel: 'Nos spécialités',
    about: {
      title: 'Une équipe à votre écoute',
      text: 'Nos praticiens accompagnent chaque patient avec des protocoles rigoureux et une prise en charge personnalisée.',
    },
    services: [
      { icon: '🩺', title: 'Consultations générales', text: 'Diagnostic, prévention et orientation personnalisée.' },
      { icon: '🧪', title: 'Analyses & imagerie', text: 'Examens rapides dans un cadre confortable et sécurisé.' },
      { icon: '💉', title: 'Suivi & vaccination', text: 'Programmes de prévention pour toute la famille.' },
    ],
    stats: [
      { value: '12', label: 'praticiens spécialisés' },
      { value: '8 000+', label: 'patients suivis' },
      { value: '48h', label: 'délai de rendez-vous' },
    ],
    testimonials: [
      { name: 'Sophie Ndour', role: 'Patiente', text: 'Écoute, clarté et beaucoup d’humanité. Je recommande.', rating: 5 },
      { name: 'Ibrahima Fall', role: 'Parent', text: 'Une prise en charge rapide pour mon enfant, merci à l’équipe.', rating: 5 },
      { name: 'Awa Sy', role: 'Patiente', text: 'Le suivi est sérieux et les explications très claires.', rating: 4 },
    ],
    faq: [
      { question: 'Comment prendre rendez-vous ?', answer: 'Par téléphone, en ligne ou directement à l’accueil de la clinique.' },
      { question: 'Acceptez-vous les assurances ?', answer: 'Nous travaillons avec les principales assurances et mutuelles santé.' },
      { question: 'Y a-t-il un service d’urgence ?', answer: 'Oui, une permanence médicale est assurée chaque jour.' },
    ],
    contact: {
      title: 'Prenez soin de votre santé dès aujourd’hui.',
      subtitle: 'Notre équipe vous répond du lundi au samedi.',
      ctaLabel: 'Prendre rendez-vous',
      phone: '+221 33 000 00 00',
      email: 'accueil@clinique-exemple.sn',
      address: 'Dakar, Sénégal',
    },
    pricing: [
      { name: 'Consultation', price: '10 000', period: 'FCFA', features: ['Examen clinique', 'Compte rendu', 'Orientation'], cta: 'Réserver' },
      { name: 'Suivi annuel', price: '45 000', period: 'FCFA / an', features: ['3 consultations', 'Bilan de prévention', 'Accès prioritaire'], cta: 'Choisir', featured: true },
      { name: 'Entreprise', price: 'Sur devis', period: 'selon l’effectif', features: ['Médecine du travail', 'Campagnes de dépistage', 'Reporting'], cta: 'Nous contacter' },
    ],
    testimonialSectionTitle: 'La confiance de nos patients',
    servicesSectionTitle: 'Nos spécialités',
    pricingSectionTitle: 'Nos formules de suivi',
  },
  immobilier: {
    id: 'immobilier',
    label: 'Immobilier / Agence',
    emoji: '🏠',
    keywords: ['immobilier', 'agence', 'vente', 'location', 'villa', 'appartement', 'terrain', 'promotion'],
    colors: { primary: '#1d4ed8', secondary: '#1e293b', accent: '#d97706', surface: '#ffffff', text: '#0f172a' },
    badge: 'Votre partenaire immobilier',
    headline: 'Trouvez le bien qui vous ressemble',
    subheadline:
      'Achat, vente et location accompagnés par des experts locaux qui connaissent chaque quartier.',
    ctaLabel: 'Voir les biens disponibles',
    secondaryCtaLabel: 'Estimer mon bien',
    about: {
      title: 'Un accompagnement de A à Z',
      text: 'De l’estimation à la signature, nous sécurisons chaque étape avec transparence et réactivité.',
    },
    services: [
      { icon: '🔑', title: 'Vente de biens', text: 'Sélection de biens vérifiés, visites organisées et négociation.' },
      { icon: '🏘️', title: 'Location', text: 'Biens meublés et non meublés, gestion locative simplifiée.' },
      { icon: '📈', title: 'Estimation', text: 'Évaluation précise de votre bien basée sur le marché réel.' },
    ],
    stats: [
      { value: '300+', label: 'biens vendus' },
      { value: '1 200', label: 'visites par an' },
      { value: '98%', label: 'clients satisfaits' },
    ],
    testimonials: [
      { name: 'Mariama Ba', role: 'Propriétaire', text: 'Bien vendu en trois semaines, avec un vrai suivi.', rating: 5 },
      { name: 'Cheikh Diop', role: 'Acheteur', text: 'Des visites bien organisées et des conseils honnêtes.', rating: 5 },
      { name: 'Ndeye Gueye', role: 'Locataire', text: 'Un dossier simple et une remise des clés rapide.', rating: 4 },
    ],
    faq: [
      { question: 'Combien coûte une estimation ?', answer: 'L’estimation de votre bien est gratuite et sans engagement.' },
      { question: 'Gérez-vous la location ?', answer: 'Oui, nous proposons une gestion locative complète.' },
      { question: 'Quels quartiers couvrez-vous ?', answer: 'Dakar et sa région, avec un réseau de partenaires nationaux.' },
    ],
    contact: {
      title: 'Parlons de votre projet immobilier.',
      subtitle: 'Estimation gratuite et réponse sous 24h.',
      ctaLabel: 'Nous contacter',
      phone: '+221 33 000 00 00',
      email: 'contact@agence-exemple.sn',
      address: 'Dakar, Sénégal',
    },
    pricing: [
      { name: 'Estimation', price: 'Gratuit', period: '', features: ['Analyse du marché', 'Rapport de valeur', 'Conseils de vente'], cta: 'Demander' },
      { name: 'Vente complète', price: '3%', period: 'du prix de vente', features: ['Photos professionnelles', 'Diffusion premium', 'Visites et négociation'], cta: 'Mandater', featured: true },
      { name: 'Gestion locative', price: '8%', period: 'des loyers', features: ['Recherche locataire', 'Encaissement', 'Maintenance'], cta: 'Découvrir' },
    ],
    testimonialSectionTitle: 'Ils ont trouvé leur bien',
    servicesSectionTitle: 'Nos services immobiliers',
    pricingSectionTitle: 'Nos honoraires',
  },
  education: {
    id: 'education',
    label: 'Éducation / Formation',
    emoji: '🎓',
    keywords: ['education', 'éducation', 'formation', 'ecole', 'école', 'universite', 'université', 'cours', 'certification'],
    colors: { primary: '#7c3aed', secondary: '#312e81', accent: '#f59e0b', surface: '#ffffff', text: '#0f172a' },
    badge: 'Apprendre autrement',
    headline: 'Formez-vous aux métiers de demain',
    subheadline:
      'Des parcours certifiants, animés par des professionnels, avec un suivi personnalisé jusqu’à l’emploi.',
    ctaLabel: 'Découvrir les formations',
    secondaryCtaLabel: 'Nous contacter',
    about: {
      title: 'Une pédagogie tournée vers la pratique',
      text: 'Ateliers, projets réels et accompagnement carrière : nos apprenants construisent des compétences directement utilisables.',
    },
    services: [
      { icon: '💻', title: 'Formations numériques', text: 'Web, data et cybersécurité avec des projets concrets.' },
      { icon: '🏗️', title: 'Formations techniques', text: 'Électricité, maintenance et sécurité industrielle.' },
      { icon: '🎯', title: 'Accompagnement carrière', text: 'Coaching CV, entretiens et mise en relation employeurs.' },
    ],
    stats: [
      { value: '2 500+', label: 'apprenants formés' },
      { value: '92%', label: 'taux de réussite' },
      { value: '40+', label: 'partenaires employeurs' },
    ],
    testimonials: [
      { name: 'Aminata Sarr', role: 'Apprenante', text: 'Une formation très concrète qui m’a permis de décrocher un poste.', rating: 5 },
      { name: 'Ousmane Kane', role: 'Alumni', text: 'Les formateurs sont disponibles et les projets très formateurs.', rating: 5 },
      { name: 'Bineta Faye', role: 'Apprenante', text: 'Le suivi carrière fait vraiment la différence.', rating: 4 },
    ],
    faq: [
      { question: 'Les formations sont-elles certifiantes ?', answer: 'Oui, la majorité de nos parcours débouchent sur une certification reconnue.' },
      { question: 'Peut-on financer sa formation ?', answer: 'Plusieurs dispositifs de financement et facilités de paiement sont disponibles.' },
      { question: 'Les cours sont-ils en présentiel ?', answer: 'Nous proposons des formats présentiel, distanciel et hybride.' },
    ],
    contact: {
      title: 'Prêt à monter en compétences ?',
      subtitle: 'Nos conseillers vous aident à choisir le parcours adapté.',
      ctaLabel: 'Demander un programme',
      phone: '+221 33 000 00 00',
      email: 'admissions@ecole-exemple.sn',
      address: 'Dakar, Sénégal',
    },
    pricing: [
      { name: 'Atelier découverte', price: 'Gratuit', period: '', features: ['1 session', 'Échange avec un formateur', 'Programme détaillé'], cta: 'S’inscrire' },
      { name: 'Parcours certifiant', price: '250 000', period: 'FCFA', features: ['Modules pratiques', 'Projet final', 'Certification'], cta: 'Candidater', featured: true },
      { name: 'Entreprise', price: 'Sur devis', period: 'selon le besoin', features: ['Programme sur mesure', 'Sessions intra', 'Reporting'], cta: 'Nous contacter' },
    ],
    testimonialSectionTitle: 'La réussite de nos apprenants',
    servicesSectionTitle: 'Nos parcours',
    pricingSectionTitle: 'Nos formules',
  },
  ecommerce: {
    id: 'ecommerce',
    label: 'E-commerce / Boutique',
    emoji: '🛍️',
    keywords: ['ecommerce', 'e-commerce', 'boutique', 'vente en ligne', 'produit', 'shop', 'commerce'],
    colors: { primary: '#db2777', secondary: '#831843', accent: '#f59e0b', surface: '#ffffff', text: '#0f172a' },
    badge: 'Livraison rapide partout au Sénégal',
    headline: 'Des produits choisis, livrés chez vous',
    subheadline:
      'Commandez en quelques clics et recevez vos articles en 24 à 48h, avec paiement sécurisé.',
    ctaLabel: 'Voir la boutique',
    secondaryCtaLabel: 'Nos nouveautés',
    about: {
      title: 'Une boutique pensée pour vous',
      text: 'Sélection rigoureuse, prix justes et service client réactif : nous simplifions vos achats du quotidien.',
    },
    services: [
      { icon: '🚚', title: 'Livraison rapide', text: 'Expédition sous 24h et suivi de commande en temps réel.' },
      { icon: '🔒', title: 'Paiement sécurisé', text: 'Mobile money, carte bancaire et paiement à la livraison.' },
      { icon: '↩️', title: 'Retours simples', text: 'Un article ne convient pas ? Retour facile sous 7 jours.' },
    ],
    stats: [
      { value: '10 000+', label: 'commandes livrées' },
      { value: '4,8/5', label: 'note moyenne' },
      { value: '24h', label: 'expédition' },
    ],
    testimonials: [
      { name: 'Awa Diagne', role: 'Cliente', text: 'Commande reçue le lendemain, emballage impeccable.', rating: 5 },
      { name: 'Modou Seck', role: 'Client', text: 'Le service client répond vite et trouve des solutions.', rating: 4 },
      { name: 'Coumba Thiam', role: 'Cliente', text: 'Très bons produits, je recommande la boutique.', rating: 5 },
    ],
    faq: [
      { question: 'Quels sont les délais de livraison ?', answer: '24 à 48h à Dakar, 2 à 4 jours dans les autres régions.' },
      { question: 'Puis-je payer à la livraison ?', answer: 'Oui, le paiement à la livraison est disponible sur une grande partie du catalogue.' },
      { question: 'Comment retourner un article ?', answer: 'Contactez le service client sous 7 jours pour organiser un retour gratuit.' },
    ],
    contact: {
      title: 'Une question sur votre commande ?',
      subtitle: 'Notre service client vous répond 7j/7.',
      ctaLabel: 'Contacter le support',
      phone: '+221 33 000 00 00',
      email: 'support@boutique-exemple.sn',
      address: 'Dakar, Sénégal',
    },
    pricing: [
      { name: 'Livraison standard', price: '2 000', period: 'FCFA', features: ['Dakar en 24h', 'Suivi de commande', 'Emballage soigné'], cta: 'Commander' },
      { name: 'Livraison express', price: '4 000', period: 'FCFA', features: ['Dakar avant 18h', 'Priorité de préparation', 'Suivi en temps réel'], cta: 'Choisir', featured: true },
      { name: 'Livraison régions', price: '3 500', period: 'FCFA', features: ['Partout au Sénégal', 'Délai 2 à 4 jours', 'Paiement sécurisé'], cta: 'Commander' },
    ],
    testimonialSectionTitle: 'Nos clients en parlent',
    servicesSectionTitle: 'Pourquoi commander chez nous',
    pricingSectionTitle: 'Livraison & services',
  },
  restaurant: {
    id: 'restaurant',
    label: 'Restaurant / Food',
    emoji: '🍽️',
    keywords: ['restaurant', 'food', 'restauration', 'menu', 'cuisine', 'traiteur', 'cafe', 'café'],
    colors: { primary: '#b91c1c', secondary: '#450a0a', accent: '#f59e0b', surface: '#fffbeb', text: '#1c1917' },
    badge: 'Cuisine fraîche, faite maison',
    headline: 'Des saveurs qui rassemblent',
    subheadline:
      'Une cuisine généreuse, des produits frais et une ambiance chaleureuse pour vos repas et événements.',
    ctaLabel: 'Réserver une table',
    secondaryCtaLabel: 'Voir le menu',
    about: {
      title: 'Le goût du fait maison',
      text: 'Notre chef sélectionne chaque jour des produits frais pour proposer une carte de saison, généreuse et accessible.',
    },
    services: [
      { icon: '🍲', title: 'Restauration sur place', text: 'Une carte de saison dans une ambiance conviviale.' },
      { icon: '🥡', title: 'À emporter', text: 'Commandez à l’avance et récupérez votre repas sans attendre.' },
      { icon: '🎉', title: 'Traiteur & événements', text: 'Buffets, cocktails et menus sur mesure pour vos événements.' },
    ],
    stats: [
      { value: '4,9/5', label: 'note des clients' },
      { value: '30+', label: 'plats à la carte' },
      { value: '7j/7', label: 'ouvert' },
    ],
    testimonials: [
      { name: 'Khady Diouf', role: 'Cliente', text: 'Un accueil chaleureux et des plats vraiment savoureux.', rating: 5 },
      { name: 'Alioune Badara', role: 'Client', text: 'Le meilleur poulet yassa du quartier, sans hésiter.', rating: 5 },
      { name: 'Marième Cissé', role: 'Cliente', text: 'Parfait pour un déjeuner rapide et de qualité.', rating: 4 },
    ],
    faq: [
      { question: 'Faut-il réserver ?', answer: 'La réservation est conseillée le week-end et pour les groupes.' },
      { question: 'Proposez-vous des plats à emporter ?', answer: 'Oui, toute la carte est disponible à emporter.' },
      { question: 'Organisez-vous des événements ?', answer: 'Oui, nous proposons un service traiteur pour vos événements privés et professionnels.' },
    ],
    contact: {
      title: 'Réservez votre table dès maintenant.',
      subtitle: 'Ouvert 7j/7, midi et soir.',
      ctaLabel: 'Réserver',
      phone: '+221 33 000 00 00',
      email: 'reservation@restaurant-exemple.sn',
      address: 'Dakar, Sénégal',
    },
    pricing: [
      { name: 'Formule midi', price: '6 500', period: 'FCFA', features: ['Plat du jour', 'Boisson', 'Dessert'], cta: 'Réserver' },
      { name: 'Menu dégustation', price: '15 000', period: 'FCFA', features: ['Entrée', 'Plat signature', 'Dessert maison'], cta: 'Choisir', featured: true },
      { name: 'Traiteur', price: 'Sur devis', period: 'selon l’événement', features: ['Menu personnalisé', 'Service sur place', 'Vaisselle incluse'], cta: 'Nous contacter' },
    ],
    testimonialSectionTitle: 'Les avis de nos clients',
    servicesSectionTitle: 'Notre offre',
    pricingSectionTitle: 'Nos formules',
  },
  generic: {
    id: 'generic',
    label: 'Générique / Entreprise',
    emoji: '🏢',
    keywords: ['entreprise', 'societe', 'société', 'service', 'conseil', 'activite', 'activité'],
    colors: { primary: '#2563eb', secondary: '#1e293b', accent: '#8b5cf6', surface: '#ffffff', text: '#0f172a' },
    badge: 'Votre partenaire de confiance',
    headline: 'Des solutions concrètes pour vos projets',
    subheadline:
      'Une équipe engagée vous accompagne de l’idée à la réalisation, avec des résultats mesurables.',
    ctaLabel: 'Demander un devis',
    secondaryCtaLabel: 'Nos services',
    about: {
      title: 'Notre mission',
      text: 'Nous mettons notre expertise au service de vos objectifs avec des solutions simples, fiables et adaptées à votre réalité.',
    },
    services: [
      { icon: '🎯', title: 'Conseil & stratégie', text: 'Un diagnostic clair et un plan d’action réaliste.' },
      { icon: '⚙️', title: 'Mise en œuvre', text: 'Des équipes opérationnelles qui livrent dans les délais.' },
      { icon: '📈', title: 'Suivi & résultats', text: 'Un accompagnement dans la durée avec des indicateurs concrets.' },
    ],
    stats: [
      { value: '200+', label: 'projets livrés' },
      { value: '10+', label: 'ans d’expérience' },
      { value: '95%', label: 'clients satisfaits' },
    ],
    testimonials: [
      { name: 'Client A', role: 'Dirigeant', text: 'Un partenaire fiable, à l’écoute et très professionnel.', rating: 5 },
      { name: 'Client B', role: 'Responsable projet', text: 'Des résultats concrets et un suivi exemplaire.', rating: 5 },
      { name: 'Client C', role: 'Entrepreneur', text: 'Une équipe qui tient ses engagements.', rating: 4 },
    ],
    faq: [
      { question: 'Comment démarrer un projet ?', answer: 'Contactez-nous pour un premier échange gratuit et un cadrage de vos besoins.' },
      { question: 'Quels sont vos délais ?', answer: 'Chaque projet fait l’objet d’un planning clair dès la validation du devis.' },
      { question: 'Travaillez-vous à distance ?', answer: 'Oui, nous accompagnons des clients sur tout le territoire et à distance.' },
    ],
    contact: {
      title: 'Parlons de votre projet.',
      subtitle: 'Nous vous répondons sous 24h.',
      ctaLabel: 'Nous contacter',
      phone: '+221 33 000 00 00',
      email: 'contact@entreprise-exemple.sn',
      address: 'Dakar, Sénégal',
    },
    pricing: [
      { name: 'Découverte', price: 'Gratuit', period: '', features: ['Échange de cadrage', 'Recommandations', 'Devis détaillé'], cta: 'Démarrer' },
      { name: 'Projet', price: 'Sur devis', period: 'selon le périmètre', features: ['Accompagnement complet', 'Livrables définis', 'Suivi régulier'], cta: 'Demander', featured: true },
      { name: 'Partenaire', price: 'Sur devis', period: 'mensuel', features: ['Accompagnement continu', 'Priorité de traitement', 'Rapports mensuels'], cta: 'Nous contacter' },
    ],
    testimonialSectionTitle: 'Ils nous font confiance',
    servicesSectionTitle: 'Nos services',
    pricingSectionTitle: 'Nos offres',
  },
};

export const SECTOR_LIST = Object.values(SECTOR_PRESETS).map((preset) => ({
  id: preset.id,
  label: preset.label,
  emoji: preset.emoji,
  keywords: preset.keywords,
}));

/** Détecte le secteur le plus probable à partir d'un prompt libre. */
export function detectSector(prompt: string): BusinessSector {
  const normalized = prompt
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  let best: { sector: BusinessSector; score: number } = { sector: 'generic', score: 0 };
  for (const preset of Object.values(SECTOR_PRESETS)) {
    const score = preset.keywords.reduce((total, keyword) => {
      const needle = keyword.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      return total + (normalized.includes(needle) ? 1 : 0);
    }, 0);
    if (score > best.score) best = { sector: preset.id, score };
  }

  return best.score > 0 ? best.sector : 'generic';
}

/** Image placeholder déterministe, sans dépendance réseau. */
export function placeholderImage(
  label: string,
  background: string,
  foreground: string,
  width = 1200,
  height = 800,
): string {
  const safeLabel = label.slice(0, 48).replace(/[<>&"]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="${background}"/><circle cx="${width * 0.82}" cy="${height * 0.22}" r="${height * 0.32}" fill="${foreground}" opacity="0.12"/><text x="${width / 2}" y="${height / 2}" font-family="system-ui, sans-serif" font-size="${Math.round(height / 12)}" font-weight="700" fill="${foreground}" text-anchor="middle" dominant-baseline="middle">${safeLabel}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export interface GeneratedPageContent {
  sector: BusinessSector;
  preset: SectorPreset;
  hero: {
    badge: string;
    headline: string;
    subheadline: string;
    ctaLabel: string;
    ctaHref: string;
    secondaryCtaLabel: string;
    secondaryCtaHref: string;
    accentColor: string;
    backgroundColor: string;
    textColor: string;
    stats: GeneratedStat[];
  };
  services: GeneratedService[];
  testimonials: GeneratedTestimonial[];
  faq: GeneratedFaq[];
  pricing: GeneratedPlan[];
  contact: SectorPreset['contact'];
  gallery: Array<{ src: string; alt: string; title: string }>;
  theme: SectorPreset['colors'];
}

export interface GenerateContentOptions {
  headline?: string;
  subheadline?: string;
  city?: string;
  brandName?: string;
}

/** Génère le contenu complet (textes + images + données de test) d'un secteur. */
export function generateSectorContent(
  sector: BusinessSector,
  options: GenerateContentOptions = {},
): GeneratedPageContent {
  const preset = SECTOR_PRESETS[sector] ?? SECTOR_PRESETS.generic;
  const brand = options.brandName?.trim();
  const city = options.city?.trim();

  const headline = options.headline?.trim() || preset.headline;
  const subheadline =
    options.subheadline?.trim() ||
    (city ? `${preset.subheadline} Intervention à ${city}.` : preset.subheadline);

  return {
    sector: preset.id,
    preset,
    hero: {
      badge: preset.badge,
      headline: brand ? `${headline} — ${brand}` : headline,
      subheadline,
      ctaLabel: preset.ctaLabel,
      ctaHref: '/contact',
      secondaryCtaLabel: preset.secondaryCtaLabel,
      secondaryCtaHref: '#services',
      accentColor: preset.colors.accent,
      backgroundColor: preset.colors.surface,
      textColor: preset.colors.text,
      stats: preset.stats,
    },
    services: preset.services,
    testimonials: preset.testimonials,
    faq: preset.faq,
    pricing: preset.pricing,
    contact: {
      ...preset.contact,
      ...(city ? { address: `${city}` } : {}),
    },
    gallery: preset.services.map((service, index) => ({
      src: placeholderImage(
        service.title,
        index % 2 === 0 ? preset.colors.secondary : preset.colors.primary,
        '#ffffff',
      ),
      alt: service.title,
      title: service.title,
    })),
    theme: preset.colors,
  };
}

// ─────────────────────────────────────────────────────────
// Suggestions de blocs
// ─────────────────────────────────────────────────────────

export interface BlockSuggestion {
  type: string;
  label: string;
  description: string;
  priority: 'essential' | 'recommended' | 'optional';
}

export function suggestBlocks(sector: BusinessSector): BlockSuggestion[] {
  const preset = SECTOR_PRESETS[sector] ?? SECTOR_PRESETS.generic;
  const common: BlockSuggestion[] = [
    {
      type: 'HeroBlock',
      label: 'Hero principal',
      description: 'Titre, promesse, CTA et preuves sociales dès le premier écran.',
      priority: 'essential',
    },
    {
      type: 'StatsBlock',
      label: 'Chiffres clés',
      description: 'Trois statistiques qui rassurent immédiatement.',
      priority: 'recommended',
    },
    {
      type: 'CardBlock',
      label: 'Grille de services',
      description: 'Présentez les offres avec une carte par service.',
      priority: 'essential',
    },
    {
      type: 'TestimonialsBlock',
      label: 'Témoignages clients',
      description: 'La preuve sociale la plus efficace pour convertir.',
      priority: 'recommended',
    },
    {
      type: 'PricingBlock',
      label: 'Offres / tarifs',
      description: 'Rendez les prix lisibles et comparez les formules.',
      priority: 'optional',
    },
    {
      type: 'FormBlock',
      label: 'Formulaire de contact',
      description: 'Un formulaire simple avec un bouton clair.',
      priority: 'essential',
    },
  ];

  const sectorExtras: Record<BusinessSector, BlockSuggestion[]> = {
    electricite: [
      { type: 'ElectricHeroBlock', label: 'Hero électricité', description: 'Hero sectoriel prêt à personnaliser.', priority: 'essential' },
      { type: 'ElectricServicesBlock', label: 'Services électriques', description: 'Installation, maintenance, dépannage.', priority: 'essential' },
      { type: 'ElectricComplianceBlock', label: 'Conformité NF C 15-100', description: 'Crédibilité et obligations réglementaires.', priority: 'recommended' },
      { type: 'ElectricProjectsBlock', label: 'Réalisations', description: 'Montrez des chantiers concrets.', priority: 'recommended' },
    ],
    sante: [
      { type: 'HeroBlock', label: 'Hero patients', description: 'Promesse de soin et prise de rendez-vous.', priority: 'essential' },
      { type: 'CardBlock', label: 'Spécialités', description: 'Consultations, analyses, suivi.', priority: 'essential' },
      { type: 'TestimonialsBlock', label: 'Avis patients', description: 'Humanisez la prise en charge.', priority: 'recommended' },
      { type: 'GoogleMapBlock', label: 'Localisation', description: 'Aidez les patients à trouver la clinique.', priority: 'recommended' },
    ],
    immobilier: [
      { type: 'GalleryBlock', label: 'Galerie de biens', description: 'Présentez les biens avec photos.', priority: 'essential' },
      { type: 'CardBlock', label: 'Services agence', description: 'Vente, location, estimation.', priority: 'essential' },
      { type: 'FormBlock', label: 'Demande d’estimation', description: 'Capturez les prospects vendeurs.', priority: 'essential' },
      { type: 'GoogleMapBlock', label: 'Carte des biens', description: 'Situez les quartiers et les biens.', priority: 'recommended' },
    ],
    education: [
      { type: 'HeroBlock', label: 'Hero formation', description: 'Promesse et appel à candidature.', priority: 'essential' },
      { type: 'AccordionBlock', label: 'Programme / FAQ', description: 'Détaillez les modules et les prérequis.', priority: 'essential' },
      { type: 'PricingBlock', label: 'Formules de formation', description: 'Clarifiez les tarifs et financements.', priority: 'recommended' },
      { type: 'CalendlyBlock', label: 'Rendez-vous conseiller', description: 'Planifiez les entretiens d’admission.', priority: 'recommended' },
    ],
    ecommerce: [
      { type: 'GalleryBlock', label: 'Catalogue produits', description: 'Mettez les produits en avant.', priority: 'essential' },
      { type: 'PricingBlock', label: 'Livraison & offres', description: 'Rassurez sur les frais et délais.', priority: 'recommended' },
      { type: 'StripePaymentBlock', label: 'Paiement sécurisé', description: 'Ajoutez un bouton de paiement.', priority: 'recommended' },
      { type: 'TestimonialsBlock', label: 'Avis clients', description: 'Renforcez la confiance avant l’achat.', priority: 'essential' },
    ],
    restaurant: [
      { type: 'GalleryBlock', label: 'Galerie de plats', description: 'Donnez envie avec de belles photos.', priority: 'essential' },
      { type: 'PricingBlock', label: 'Menus & formules', description: 'Affichez les prix sans friction.', priority: 'recommended' },
      { type: 'SocialLinksBlock', label: 'Réseaux sociaux', description: 'Reliez Instagram et Facebook.', priority: 'optional' },
      { type: 'GoogleMapBlock', label: 'Plan d’accès', description: 'Facilitez la venue au restaurant.', priority: 'essential' },
    ],
    generic: common,
  };

  return sectorExtras[sector] ?? common;
}

// ─────────────────────────────────────────────────────────
// Enrichissement d'une page Craft existante
// ─────────────────────────────────────────────────────────

export interface EnrichUpdate {
  nodeId: string;
  nodeType: string;
  patch: Record<string, unknown>;
}

export interface EnrichResult {
  document: CraftDocument;
  updates: EnrichUpdate[];
}

interface TextLike {
  [key: string]: unknown;
}

const emptyText = (value: unknown): boolean =>
  typeof value !== 'string' || value.trim() === '' || /double-cliquez|cliquez ici|sous-titre|lorem ipsum/i.test(value);

const setIfEmpty = (patch: Record<string, unknown>, props: TextLike, key: string, value: string) => {
  if (emptyText(props[key])) patch[key] = value;
};

/**
 * Remplit une structure Craft avec des textes, images et données de test
 * cohérents avec le secteur. Retourne la liste des patches à appliquer via
 * `actions.setProp`, ce qui préserve l'historique du builder.
 */
export function enrichCraftTree(input: unknown, sector: BusinessSector): EnrichResult {
  const document = normalizeCraftDocument(input);
  const content = generateSectorContent(sector);
  const updates: EnrichUpdate[] = [];

  const visit = (id: string) => {
    const node: CraftNode | undefined = document.nodes[id];
    if (!node) return;
    const type = nodeType(node);
    const props = node.props ?? {};
    const patch: Record<string, unknown> = {};
    const serviceIndex = 0;

    switch (type) {
      case 'HeroBlock':
      case 'ElectricHeroBlock': {
        setIfEmpty(patch, props, 'headline', content.hero.headline);
        setIfEmpty(patch, props, 'title', content.hero.headline);
        setIfEmpty(patch, props, 'subheadline', content.hero.subheadline);
        setIfEmpty(patch, props, 'subtitle', content.hero.subheadline);
        setIfEmpty(patch, props, 'badge', content.hero.badge);
        setIfEmpty(patch, props, 'badgeText', content.hero.badge);
        setIfEmpty(patch, props, 'ctaLabel', content.hero.ctaLabel);
        setIfEmpty(patch, props, 'secondaryCtaLabel', content.hero.secondaryCtaLabel);
        if (emptyText(props.backgroundColor)) patch.backgroundColor = content.hero.backgroundColor;
        if (emptyText(props.textColor)) patch.textColor = content.hero.textColor;
        content.hero.stats.forEach((stat, index) => {
          const i = index + 1;
          setIfEmpty(patch, props, `stat${i}Value`, stat.value);
          setIfEmpty(patch, props, `stat${i}Label`, stat.label);
        });
        break;
      }
      case 'TextBlock': {
        const text = emptyText(props.text) ? content.preset.about.text : props.text;
        if (text !== props.text) patch.text = text;
        if (emptyText(props.color)) patch.color = content.preset.colors.text;
        if (props.fontSize === undefined) patch.fontSize = 18;
        if (props.lineHeight === undefined) patch.lineHeight = '1.7';
        break;
      }
      case 'ImageBlock': {
        if (emptyText(props.src) || String(props.src || '').includes('via.placeholder.com')) {
          patch.src = placeholderImage(
            content.preset.services[0]?.title || content.preset.label,
            content.preset.colors.secondary,
            '#ffffff',
          );
        }
        if (emptyText(props.alt) || props.alt === 'Image') patch.alt = content.preset.services[0]?.title || content.preset.label;
        break;
      }
      case 'CardBlock': {
        setIfEmpty(patch, props, 'title', content.services[serviceIndex]?.title ?? content.preset.services[0].title);
        setIfEmpty(patch, props, 'subtitle', content.preset.services[0].title);
        setIfEmpty(patch, props, 'text', content.services[serviceIndex]?.text ?? content.preset.services[0].text);
        setIfEmpty(patch, props, 'icon', content.services[serviceIndex]?.icon ?? content.preset.services[0].icon);
        if (emptyText(props.accentColor)) patch.accentColor = content.preset.colors.accent;
        break;
      }
      case 'ElectricServicesBlock': {
        content.services.forEach((service, index) => {
          const i = index + 1;
          setIfEmpty(patch, props, `service${i}Title`, service.title);
          setIfEmpty(patch, props, `service${i}Text`, service.text);
          setIfEmpty(patch, props, `service${i}Icon`, service.icon);
        });
        setIfEmpty(patch, props, 'title', content.preset.servicesSectionTitle);
        setIfEmpty(patch, props, 'subtitle', content.preset.about.text);
        if (emptyText(props.accentColor)) patch.accentColor = content.preset.colors.accent;
        break;
      }
      case 'ElectricContactBlock': {
        setIfEmpty(patch, props, 'title', content.contact.title);
        setIfEmpty(patch, props, 'subtitle', content.contact.subtitle);
        setIfEmpty(patch, props, 'ctaLabel', content.contact.ctaLabel);
        setIfEmpty(patch, props, 'phone', content.contact.phone);
        setIfEmpty(patch, props, 'email', content.contact.email);
        setIfEmpty(patch, props, 'address', content.contact.address);
        if (emptyText(props.backgroundColor)) patch.backgroundColor = content.preset.colors.secondary;
        break;
      }
      case 'ElectricComplianceBlock': {
        setIfEmpty(patch, props, 'title', 'Conformité & certifications');
        content.services.forEach((service, index) => {
          const i = index + 1;
          setIfEmpty(patch, props, `item${i}Title`, service.title);
          setIfEmpty(patch, props, `item${i}Text`, service.text);
        });
        if (emptyText(props.accentColor)) patch.accentColor = content.preset.colors.accent;
        break;
      }
      case 'ElectricProjectsBlock': {
        setIfEmpty(patch, props, 'title', 'Nos réalisations');
        content.gallery.forEach((item, index) => {
          const i = index + 1;
          setIfEmpty(patch, props, `project${i}Title`, item.title);
          setIfEmpty(patch, props, `project${i}Category`, content.preset.label);
          setIfEmpty(patch, props, `project${i}Text`, content.services[index % content.services.length].text);
          setIfEmpty(patch, props, `project${i}Image`, item.src);
        });
        break;
      }
      case 'ElectricPricingBlock':
      case 'PricingBlock': {
        setIfEmpty(patch, props, 'title', content.preset.pricingSectionTitle);
        content.pricing.forEach((plan, index) => {
          const i = index + 1;
          setIfEmpty(patch, props, `plan${i}Name`, plan.name);
          setIfEmpty(patch, props, `plan${i}Price`, plan.price);
          setIfEmpty(patch, props, `plan${i}Period`, plan.period);
          setIfEmpty(patch, props, `plan${i}Features`, plan.features.join('\n'));
          setIfEmpty(patch, props, `plan${i}Cta`, plan.cta);
          setIfEmpty(patch, props, `plan${i}CtaLabel`, plan.cta);
          if (plan.featured) patch[`plan${i}Featured`] = true;
        });
        break;
      }
      case 'TestimonialsBlock':
      case 'ElectricTestimonialsBlock': {
        setIfEmpty(patch, props, 'title', content.preset.testimonialSectionTitle);
        content.testimonials.forEach((testimonial, index) => {
          const i = index + 1;
          setIfEmpty(patch, props, `testimonial${i}Name`, testimonial.name);
          setIfEmpty(patch, props, `testimonial${i}Role`, testimonial.role);
          setIfEmpty(patch, props, `testimonial${i}Text`, testimonial.text);
          if (props[`testimonial${i}Rating`] === undefined) patch[`testimonial${i}Rating`] = testimonial.rating;
          if (props[`testimonial${i}Stars`] === undefined) patch[`testimonial${i}Stars`] = testimonial.rating;
        });
        break;
      }
      case 'FormBlock': {
        setIfEmpty(patch, props, 'title', content.contact.title);
        setIfEmpty(patch, props, 'subtitle', content.contact.subtitle);
        setIfEmpty(patch, props, 'submitText', 'Envoyer ma demande');
        if (emptyText(props.backgroundColor)) patch.backgroundColor = '#f8fafc';
        break;
      }
      default:
        break;
    }

    if (Object.keys(patch).length > 0) {
      updates.push({ nodeId: id, nodeType: type, patch });
    }

    const children = Array.isArray(node.nodes) ? node.nodes : [];
    children.forEach(visit);
  };

  visit(document.rootId);
  return { document, updates };
}

/** Convertit un CraftDocument normalisé vers le format sérialisé Craft. */
export function documentToSerialized(document: CraftDocument): Record<string, CraftNode> & { ROOT: CraftNode } {
  const serialized: Record<string, CraftNode> = {};
  for (const [id, node] of Object.entries(document.nodes)) {
    serialized[id] = {
      ...node,
      type:
        id === 'ROOT'
          ? 'div'
          : typeof node.type === 'string'
            ? { resolvedName: node.type }
            : node.type,
      props: node.props ?? {},
      nodes: node.nodes ?? [],
      linkedNodes: node.linkedNodes ?? {},
      parent: id === 'ROOT' ? null : node.parent ?? 'ROOT',
      isCanvas: node.isCanvas ?? (node.nodes?.length ?? 0) > 0,
    };
  }
  return serialized as Record<string, CraftNode> & { ROOT: CraftNode };
}
