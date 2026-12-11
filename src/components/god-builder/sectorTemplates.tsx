/**
 * sectorTemplates.tsx
 * Bibliothèque de templates sectoriels complets (santé, immobilier,
 * éducation, e-commerce, restaurant) construits avec les blocs Craft
 * existants. Chaque template s'insère comme une section éditable.
 */
import React from 'react';
import { Element } from '@craftjs/core';
import {
  ContainerBlock,
  HeroBlock,
  StatsBlock,
  CardBlock,
  ColumnsBlock,
  TestimonialsBlock,
  PricingBlock,
  FormBlock,
  GalleryBlock,
  AccordionBlock,
} from '../blocks/ProquelecBlocks';
import {
  GoogleMapBlock,
  CalendlyBlock,
  StripePaymentBlock,
  SocialLinksBlock,
} from '../blocks/IntegrationBlocks';
import type { SectionTemplate } from './builderTemplates';
import { placeholderImage } from '@/lib/builder/content-generator';

const gallery = (sector: string, labels: string[], background: string, foreground = '#ffffff') =>
  labels.map((label, index) =>
    placeholderImage(`${sector} · ${label}`, index % 2 === 0 ? background : '#0f172a', foreground, 800, 520),
  );

const Section = ({
  children,
  bg,
  py = 56,
}: {
  children: React.ReactNode;
  bg: string;
  py?: number;
}) => (
  <Element is={ContainerBlock} canvas padding={0} paddingY={py} backgroundColor={bg} maxWidth="100%">
    {children}
  </Element>
);

export const SECTOR_SECTION_TEMPLATES: SectionTemplate[] = [
  // ─────────────────────────────────────────
  // SANTÉ / CLINIQUE
  // ─────────────────────────────────────────
  {
    label: 'Page Santé / Clinique',
    description: 'Hero rassurant, chiffres clés, spécialités, avis patients et prise de rendez-vous',
    emoji: '🩺',
    category: 'sectors',
    previewGradient: 'linear-gradient(135deg, #0d9488 0%, #134e4a 60%, #0f172a 100%)',
    factory: () => (
      <Element is={ContainerBlock} canvas padding={0} backgroundColor="#ffffff" maxWidth="100%">
        <HeroBlock
          badgeText="Soins centrés sur le patient"
          headline="Une santé accessible, humaine et de proximité"
          subheadline="Consultations, suivi et prévention avec une équipe médicale attentive et des équipements modernes."
          ctaLabel="Prendre rendez-vous"
          ctaHref="/contact"
          secondaryCtaLabel="Nos spécialités"
          secondaryCtaHref="#services"
          accentColor="#14b8a6"
          showStats
          slidesJson="[]"
        />
        <Section bg="#f0fdfa">
          <StatsBlock
            stat1Value="12"
            stat1Label="praticiens spécialisés"
            stat2Value="8 000+"
            stat2Label="patients suivis"
            stat3Value="48h"
            stat3Label="délai de rendez-vous"
            backgroundColor="#f0fdfa"
            accentColor="#0d9488"
          />
        </Section>
        <Section bg="#ffffff">
          <ColumnsBlock columns={3} gap={24}>
            <CardBlock icon="🩺" title="Consultations générales" text="Diagnostic, prévention et orientation personnalisée." accentColor="#0d9488" />
            <CardBlock icon="🧪" title="Analyses & imagerie" text="Examens rapides dans un cadre confortable et sécurisé." accentColor="#0d9488" />
            <CardBlock icon="💉" title="Suivi & vaccination" text="Programmes de prévention pour toute la famille." accentColor="#0d9488" />
          </ColumnsBlock>
        </Section>
        <TestimonialsBlock
          title="La confiance de nos patients"
          testimonial1Name="Sophie Ndour"
          testimonial1Role="Patiente"
          testimonial1Text="Écoute, clarté et beaucoup d’humanité. Je recommande."
          testimonial1Stars={5}
          testimonial2Name="Ibrahima Fall"
          testimonial2Role="Parent"
          testimonial2Text="Une prise en charge rapide pour mon enfant, merci à l’équipe."
          testimonial2Stars={5}
          backgroundColor="#134e4a"
          textColor="#ffffff"
        />
        <Section bg="#f8fafc">
          <FormBlock title="Prendre rendez-vous" subtitle="Notre équipe vous répond du lundi au samedi." submitText="Envoyer ma demande" />
        </Section>
        <Section bg="#ffffff">
          <GoogleMapBlock address="Dakar, Sénégal" title="Notre clinique" accentColor="#0d9488" />
        </Section>
      </Element>
    ),
    meta: { version: 1, tags: ['sante', 'clinique', 'medical', 'rendez-vous', 'secteur'] },
  },

  // ─────────────────────────────────────────
  // IMMOBILIER
  // ─────────────────────────────────────────
  {
    label: 'Page Immobilier / Agence',
    description: 'Hero, galerie de biens, services agence, estimation et localisation',
    emoji: '🏠',
    category: 'sectors',
    previewGradient: 'linear-gradient(135deg, #1d4ed8 0%, #1e293b 60%, #d97706 100%)',
    factory: () => (
      <Element is={ContainerBlock} canvas padding={0} backgroundColor="#ffffff" maxWidth="100%">
        <HeroBlock
          badgeText="Votre partenaire immobilier"
          headline="Trouvez le bien qui vous ressemble"
          subheadline="Achat, vente et location accompagnés par des experts locaux qui connaissent chaque quartier."
          ctaLabel="Voir les biens disponibles"
          ctaHref="#biens"
          secondaryCtaLabel="Estimer mon bien"
          secondaryCtaHref="/contact"
          accentColor="#d97706"
          showStats
          slidesJson="[]"
        />
        <Section bg="#f8fafc">
          <StatsBlock
            stat1Value="300+"
            stat1Label="biens vendus"
            stat2Value="1 200"
            stat2Label="visites par an"
            stat3Value="98%"
            stat3Label="clients satisfaits"
            backgroundColor="#f8fafc"
            accentColor="#1d4ed8"
          />
        </Section>
        <Section bg="#ffffff" py={48}>
          <GalleryBlock
            columns={3}
            gap={16}
            rounded={12}
            images={gallery('Immobilier', ['Villa Almadies', 'Appartement Plateau', 'Terrain Saly'], '#1d4ed8')}
          />
        </Section>
        <Section bg="#ffffff">
          <ColumnsBlock columns={3} gap={24}>
            <CardBlock icon="🔑" title="Vente de biens" text="Sélection de biens vérifiés, visites organisées et négociation." accentColor="#1d4ed8" />
            <CardBlock icon="🏘️" title="Location" text="Biens meublés et non meublés, gestion locative simplifiée." accentColor="#1d4ed8" />
            <CardBlock icon="📈" title="Estimation" text="Évaluation précise de votre bien basée sur le marché réel." accentColor="#d97706" />
          </ColumnsBlock>
        </Section>
        <Section bg="#f8fafc">
          <FormBlock title="Estimer mon bien gratuitement" subtitle="Réponse sous 24h, sans engagement." submitText="Demander une estimation" />
        </Section>
        <Section bg="#ffffff">
          <GoogleMapBlock address="Dakar, Sénégal" title="Nos biens à proximité" accentColor="#1d4ed8" />
        </Section>
      </Element>
    ),
    meta: { version: 1, tags: ['immobilier', 'agence', 'vente', 'location', 'estimation', 'secteur'] },
  },

  // ─────────────────────────────────────────
  // ÉDUCATION / FORMATION
  // ─────────────────────────────────────────
  {
    label: 'Page Éducation / Formation',
    description: 'Hero formation, parcours, tarifs, FAQ et rendez-vous conseiller',
    emoji: '🎓',
    category: 'sectors',
    previewGradient: 'linear-gradient(135deg, #7c3aed 0%, #312e81 60%, #f59e0b 100%)',
    factory: () => (
      <Element is={ContainerBlock} canvas padding={0} backgroundColor="#ffffff" maxWidth="100%">
        <HeroBlock
          badgeText="Apprendre autrement"
          headline="Formez-vous aux métiers de demain"
          subheadline="Des parcours certifiants, animés par des professionnels, avec un suivi personnalisé jusqu’à l’emploi."
          ctaLabel="Découvrir les formations"
          ctaHref="#formations"
          secondaryCtaLabel="Nous contacter"
          secondaryCtaHref="/contact"
          accentColor="#f59e0b"
          showStats
          slidesJson="[]"
        />
        <Section bg="#f5f3ff">
          <StatsBlock
            stat1Value="2 500+"
            stat1Label="apprenants formés"
            stat2Value="92%"
            stat2Label="taux de réussite"
            stat3Value="40+"
            stat3Label="partenaires employeurs"
            backgroundColor="#f5f3ff"
            accentColor="#7c3aed"
          />
        </Section>
        <Section bg="#ffffff">
          <ColumnsBlock columns={3} gap={24}>
            <CardBlock icon="💻" title="Formations numériques" text="Web, data et cybersécurité avec des projets concrets." accentColor="#7c3aed" />
            <CardBlock icon="🏗️" title="Formations techniques" text="Électricité, maintenance et sécurité industrielle." accentColor="#7c3aed" />
            <CardBlock icon="🎯" title="Accompagnement carrière" text="Coaching CV, entretiens et mise en relation employeurs." accentColor="#f59e0b" />
          </ColumnsBlock>
        </Section>
        <Section bg="#f8fafc">
          <PricingBlock
            plan1Name="Atelier découverte"
            plan1Price="Gratuit"
            plan1Period=""
            plan1Features={'1 session\nÉchange avec un formateur\nProgramme détaillé'}
            plan1Cta="S’inscrire"
            plan2Name="Parcours certifiant"
            plan2Price="250 000"
            plan2Period="FCFA"
            plan2Features={'Modules pratiques\nProjet final\nCertification'}
            plan2Cta="Candidater"
            plan2Featured
            plan3Name="Entreprise"
            plan3Price="Sur devis"
            plan3Period="selon le besoin"
            plan3Features={'Programme sur mesure\nSessions intra\nReporting'}
            plan3Cta="Nous contacter"
            accentColor="#7c3aed"
          />
        </Section>
        <Section bg="#ffffff">
          <AccordionBlock />
        </Section>
        <Section bg="#f8fafc">
          <CalendlyBlock
            title="Échangez avec un conseiller"
            subtitle="Choisissez un créneau pour construire votre parcours."
            url="https://calendly.com/votre-equipe/admission"
            accentColor="#7c3aed"
          />
        </Section>
      </Element>
    ),
    meta: { version: 1, tags: ['education', 'formation', 'ecole', 'certification', 'secteur'] },
  },

  // ─────────────────────────────────────────
  // E-COMMERCE
  // ─────────────────────────────────────────
  {
    label: 'Page E-commerce / Boutique',
    description: 'Hero boutique, catalogue, livraison, avis clients et paiement sécurisé',
    emoji: '🛍️',
    category: 'sectors',
    previewGradient: 'linear-gradient(135deg, #db2777 0%, #831843 60%, #f59e0b 100%)',
    factory: () => (
      <Element is={ContainerBlock} canvas padding={0} backgroundColor="#ffffff" maxWidth="100%">
        <HeroBlock
          badgeText="Livraison rapide partout au Sénégal"
          headline="Des produits choisis, livrés chez vous"
          subheadline="Commandez en quelques clics et recevez vos articles en 24 à 48h, avec paiement sécurisé."
          ctaLabel="Voir la boutique"
          ctaHref="#catalogue"
          secondaryCtaLabel="Nos nouveautés"
          secondaryCtaHref="#nouveautes"
          accentColor="#db2777"
          showStats
          slidesJson="[]"
        />
        <Section bg="#fdf2f8">
          <StatsBlock
            stat1Value="10 000+"
            stat1Label="commandes livrées"
            stat2Value="4,8/5"
            stat2Label="note moyenne"
            stat3Value="24h"
            stat3Label="expédition"
            backgroundColor="#fdf2f8"
            accentColor="#db2777"
          />
        </Section>
        <Section bg="#ffffff" py={48}>
          <GalleryBlock
            columns={3}
            gap={16}
            rounded={12}
            images={gallery('Boutique', ['Nouveauté 1', 'Best-seller', 'Édition limitée'], '#db2777')}
          />
        </Section>
        <Section bg="#f8fafc">
          <PricingBlock
            plan1Name="Livraison standard"
            plan1Price="2 000"
            plan1Period="FCFA"
            plan1Features={'Dakar en 24h\nSuivi de commande\nEmballage soigné'}
            plan1Cta="Commander"
            plan2Name="Livraison express"
            plan2Price="4 000"
            plan2Period="FCFA"
            plan2Features={'Dakar avant 18h\nPriorité de préparation\nSuivi en temps réel'}
            plan2Cta="Choisir"
            plan2Featured
            plan3Name="Livraison régions"
            plan3Price="3 500"
            plan3Period="FCFA"
            plan3Features={'Partout au Sénégal\nDélai 2 à 4 jours\nPaiement sécurisé'}
            plan3Cta="Commander"
            accentColor="#db2777"
          />
        </Section>
        <TestimonialsBlock
          title="Nos clients en parlent"
          testimonial1Name="Awa Diagne"
          testimonial1Role="Cliente"
          testimonial1Text="Commande reçue le lendemain, emballage impeccable."
          testimonial1Stars={5}
          testimonial2Name="Modou Seck"
          testimonial2Role="Client"
          testimonial2Text="Le service client répond vite et trouve des solutions."
          testimonial2Stars={4}
          backgroundColor="#831843"
          textColor="#ffffff"
        />
        <Section bg="#f8fafc">
          <StripePaymentBlock
            title="Payez en toute sécurité"
            description="Carte bancaire, mobile money et paiement à la livraison."
            price="Total de votre panier"
            buttonLabel="Passer au paiement"
            accentColor="#635bff"
          />
        </Section>
      </Element>
    ),
    meta: { version: 1, tags: ['ecommerce', 'boutique', 'produits', 'paiement', 'secteur'] },
  },

  // ─────────────────────────────────────────
  // RESTAURANT
  // ─────────────────────────────────────────
  {
    label: 'Page Restaurant / Food',
    description: 'Hero gourmand, galerie de plats, menus, avis et plan d’accès',
    emoji: '🍽️',
    category: 'sectors',
    previewGradient: 'linear-gradient(135deg, #b91c1c 0%, #450a0a 60%, #f59e0b 100%)',
    factory: () => (
      <Element is={ContainerBlock} canvas padding={0} backgroundColor="#fffbeb" maxWidth="100%">
        <HeroBlock
          badgeText="Cuisine fraîche, faite maison"
          headline="Des saveurs qui rassemblent"
          subheadline="Une cuisine généreuse, des produits frais et une ambiance chaleureuse pour vos repas et événements."
          ctaLabel="Réserver une table"
          ctaHref="/contact"
          secondaryCtaLabel="Voir le menu"
          secondaryCtaHref="#menu"
          accentColor="#f59e0b"
          showStats
          slidesJson="[]"
        />
        <Section bg="#fef3c7">
          <StatsBlock
            stat1Value="4,9/5"
            stat1Label="note des clients"
            stat2Value="30+"
            stat2Label="plats à la carte"
            stat3Value="7j/7"
            stat3Label="ouvert"
            backgroundColor="#fef3c7"
            accentColor="#b91c1c"
          />
        </Section>
        <Section bg="#fffbeb" py={48}>
          <GalleryBlock
            columns={3}
            gap={16}
            rounded={12}
            images={gallery('Restaurant', ['Plat signature', 'Entrée du jour', 'Dessert maison'], '#b91c1c')}
          />
        </Section>
        <Section bg="#f8fafc">
          <PricingBlock
            plan1Name="Formule midi"
            plan1Price="6 500"
            plan1Period="FCFA"
            plan1Features={'Plat du jour\nBoisson\nDessert'}
            plan1Cta="Réserver"
            plan2Name="Menu dégustation"
            plan2Price="15 000"
            plan2Period="FCFA"
            plan2Features={'Entrée\nPlat signature\nDessert maison'}
            plan2Cta="Choisir"
            plan2Featured
            plan3Name="Traiteur"
            plan3Price="Sur devis"
            plan3Period="selon l’événement"
            plan3Features={'Menu personnalisé\nService sur place\nVaisselle incluse'}
            plan3Cta="Nous contacter"
            accentColor="#b91c1c"
          />
        </Section>
        <TestimonialsBlock
          title="Les avis de nos clients"
          testimonial1Name="Khady Diouf"
          testimonial1Role="Cliente"
          testimonial1Text="Un accueil chaleureux et des plats vraiment savoureux."
          testimonial1Stars={5}
          testimonial2Name="Alioune Badara"
          testimonial2Role="Client"
          testimonial2Text="Le meilleur poulet yassa du quartier, sans hésiter."
          testimonial2Stars={5}
          backgroundColor="#450a0a"
          textColor="#ffffff"
        />
        <Section bg="#ffffff">
          <GoogleMapBlock address="Dakar, Sénégal" title="Nous trouver" accentColor="#b91c1c" />
        </Section>
        <Section bg="#fffbeb">
          <SocialLinksBlock
            title="Suivez nos actualités"
            subtitle="Menus du jour, événements et coulisses."
            instagram="https://instagram.com/votre-restaurant"
            facebook="https://facebook.com/votre-restaurant"
            accentColor="#b91c1c"
            backgroundColor="#fffbeb"
          />
        </Section>
      </Element>
    ),
    meta: { version: 1, tags: ['restaurant', 'food', 'menu', 'reservation', 'secteur'] },
  },
];
