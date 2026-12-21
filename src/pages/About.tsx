import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  History, Target, ShieldCheck, Award, Lightbulb, Calculator,
  Building2, CheckCircle2, Download, Eye,
  Globe, Scale, Handshake, FileText, ArrowRight,
  Users2, Landmark, PieChart, Briefcase, Zap, BookOpen, Check, Settings, GraduationCap
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { ScrollToTopButton } from "@/components/ScrollToTopButton";
import { cn } from "@/lib/utils";
import { useGlobalHeader } from "@/components/MainLayout";
import { InternationalPartnersContent } from "@/pages/InternationalPartnersPage";
import { UsefulToolsSection } from "@/components/about/UsefulTools";

const delegationCoverage = [
  {
    id: 'DRCO',
    name: 'Délégation Régionale Centre-Ouest',
    shortName: 'DRCO',
    description: 'Intervention régionale autour du centre-ouest du Sénégal.',
    coordinates: [14.15, -16.07] as [number, number],
    color: '#2563eb',
  },
  {
    id: 'DRCE',
    name: 'Délégation Régionale Centre-Est',
    shortName: 'DRCE',
    description: 'Intervention régionale autour du centre-est du Sénégal.',
    coordinates: [13.77, -13.67] as [number, number],
    color: '#10b981',
  },
  {
    id: 'DRN',
    name: 'Délégation Régionale Nord',
    shortName: 'DRN',
    description: 'Intervention régionale dans le nord du Sénégal.',
    coordinates: [16.02, -16.49] as [number, number],
    color: '#f59e0b',
  },
  {
    id: 'DRS',
    name: 'Délégation Régionale Sud',
    shortName: 'DRS',
    description: 'Intervention régionale dans le sud du Sénégal.',
    coordinates: [12.58, -16.27] as [number, number],
    color: '#a855f7',
  },
] as const;

const delegationIcon = (color: string) =>
  L.divIcon({
    className: 'delegation-marker',
    html: `<span style="display:block;width:22px;height:22px;border-radius:999px;background:${color};border:4px solid white;box-shadow:0 5px 18px rgba(15,23,42,.45)"></span>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });

type AboutSection = 'presentation' | 'governance' | 'activities' | 'information' | 'formation' | 'international' | 'edito' | 'association' | 'outils';

interface SectionConfig {
  id: AboutSection;
  label: string;
  icon: any;
}

const sections: SectionConfig[] = [
  { id: 'edito', label: 'Édito', icon: FileText },
  { id: 'presentation', label: 'Présentation', icon: Building2 },
  { id: 'association', label: 'L\'Association', icon: History },
  { id: 'governance', label: 'Gouvernance', icon: Scale },
  { id: 'activities', label: 'Nos Activités', icon: Zap },
  { id: 'information', label: 'L\'Information', icon: BookOpen },
  { id: 'formation', label: 'La Formation', icon: Users2 },
  { id: 'outils', label: 'Outils utiles', icon: Settings },
  { id: 'international', label: 'International', icon: Globe }
];

// --- Sub-components (Sections) ---

const SectionPresentation = () => {
  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-6xl mx-auto">
      <div className="text-center max-w-4xl mx-auto">
        <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-700">Présentation institutionnelle</p>
        <h3 className="mt-4 text-4xl md:text-5xl font-black tracking-tight text-slate-950">
          À propos de <span className="text-blue-700">PROQUELEC</span>
        </h3>
        <p className="mt-6 text-lg leading-8 text-slate-600">
          Association sénégalaise à but non lucratif régie par la loi n° 68-08 du 26 mars 1968,
          PROQUELEC a été établie en 1995 pour promouvoir la qualité des équipements et des
          installations électriques dans les bâtiments neufs et anciens.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          ['1995', 'Année de création'],
          ['30+', 'Années d’expérience'],
          ['4', 'Intervention dans toutes les délégations DRCO, DRCE, DRN et DRS'],
          ['10 000+', 'Formations dispensées'],
        ].map(([value, label]) => (
          <div key={label} className="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <p className="text-3xl md:text-4xl font-black text-blue-700">{value}</p>
            <p className="mt-2 text-xs md:text-sm font-bold text-slate-600">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_1.15fr] gap-6">
        <article className="rounded-[2rem] bg-slate-950 p-8 md:p-10 text-white">
          <Target className="h-9 w-9 text-blue-300" />
          <h4 className="mt-6 text-2xl font-black">Notre champ d’action</h4>
          <p className="mt-4 leading-7 text-slate-300">
            Habitations, bâtiments artisanaux, industriels et agricoles, ainsi que les établissements
            recevant du public ou des travailleurs : marchés, hôtels, écoles, établissements sanitaires
            et bureaux.
          </p>
        </article>
        <article className="rounded-[2rem] border border-slate-200 bg-white p-8 md:p-10">
          <ShieldCheck className="h-9 w-9 text-blue-700" />
          <h4 className="mt-6 text-2xl font-black text-slate-950">Une installation électrique de qualité</h4>
          <div className="mt-6 grid gap-4">
            {[
              ['Performance', 'Assurer correctement le fonctionnement des appareils et machines.'],
              ['Sécurité', 'Protéger les personnes et les biens contre les risques d’électrocution et d’incendie.'],
              ['Économie', 'Concevoir, réaliser et utiliser l’installation de façon économique.'],
            ].map(([title, description]) => (
              <div key={title} className="flex gap-4 rounded-2xl bg-slate-50 p-4">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-black text-slate-900">{title}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
};

const SectionEdito = () => {
  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">
          Édito
        </h3>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto">
          L’édito de PROQUELEC rappelle notre engagement pour une énergie sûre, accessible et conforme aux normes.
        </p>
      </div>

      <article className="rounded-3xl border border-slate-200 bg-white p-8 md:p-10 shadow-sm">
        <div className="flex items-start gap-5">
          <FileText className="h-10 w-10 shrink-0 text-blue-600" />
          <div className="space-y-5 text-slate-600 leading-relaxed">
            <p>
              Depuis sa création, PROQUELEC œuvre pour promouvoir la qualité des installations électriques intérieures
              au Sénégal. Cette mission repose sur une conviction simple : la sécurité électrique doit être une priorité
              pour tous, quels que soient les usages et les ressources.
            </p>
            <p>
              Grâce à l’engagement de ses experts bénévoles, PROQUELEC accompagne les ménages, les professionnels,
              les collectivités et les autorités dans la compréhension, la mise en conformité et la sécurisation des
              installations électriques.
            </p>
            <p>
              Notre action s’inscrit dans une coopération nationale, sous-régionale et internationale. Elle vise à
              partager les bonnes pratiques, renforcer les compétences et contribuer durablement à une culture de la
              sécurité électrique.
            </p>
          </div>
        </div>
      </article>
    </div>
  );
};

const SectionAssociation = () => {
  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-6xl mx-auto">
      <div className="text-center max-w-4xl mx-auto">
        <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-700">L’association</p>
        <h3 className="mt-4 text-4xl md:text-5xl font-black tracking-tight text-slate-950">
          Une institution au service de la sécurité électrique
        </h3>
        <p className="mt-6 text-lg leading-8 text-slate-600">
          Fondée en 1995, PROQUELEC est une association sans but lucratif qui mobilise des experts
          bénévoles pour accompagner les professionnels, les ménages, les institutions et les partenaires.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {[
          ['Statut juridique', 'Association à but non lucratif'],
          ['Référence légale', 'Loi n° 68-08 du 26 mars 1968'],
          ['Siège', 'Immeuble Coumba Castel, Dakar'],
        ].map(([title, value]) => (
          <article key={title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-black uppercase tracking-widest text-blue-700">{title}</p>
            <p className="mt-3 text-lg font-black text-slate-950">{value}</p>
          </article>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <article className="rounded-[2rem] bg-blue-700 p-8 md:p-10 text-white">
          <Building2 className="h-9 w-9 text-blue-100" />
          <h4 className="mt-6 text-2xl font-black">Mission</h4>
          <p className="mt-4 leading-7 text-blue-50">
            Promouvoir la qualité des équipements et des installations électriques, garantir une meilleure
            sécurité des usagers et accompagner la profession vers des pratiques conformes aux normes.
          </p>
        </article>
        <article className="rounded-[2rem] border border-slate-200 bg-white p-8 md:p-10">
          <ShieldCheck className="h-9 w-9 text-blue-700" />
          <h4 className="mt-6 text-2xl font-black text-slate-950">Vision</h4>
          <p className="mt-4 leading-7 text-slate-600">
            Faire du Sénégal une référence de la sécurité électrique et de la conformité, avec une action
            nationale, sous-régionale et internationale fondée sur l’expertise, l’intégrité et l’intérêt général.
          </p>
        </article>
      </div>

      <article className="rounded-[2rem] border border-slate-200 bg-slate-50 p-8 md:p-10">
        <h4 className="text-2xl font-black text-slate-950">Identité institutionnelle</h4>
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            ['Nom complet', 'PROQUELEC — Promotion de la Qualité des Installations Électriques Intérieures'],
            ['Année', '1995'],
            ['NINEA', '0191403 0B9'],
            ['Site', 'www.proquelec.sn'],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-white p-4 border border-slate-200">
              <p className="text-xs font-black uppercase tracking-widest text-slate-500">{label}</p>
              <p className="mt-2 text-sm font-bold leading-6 text-slate-800">{value}</p>
            </div>
          ))}
        </div>
      </article>
    </div>
  );
};

const SectionGovernance = () => {
  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-6xl mx-auto">
      <div className="text-center max-w-4xl mx-auto">
        <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-700">Gouvernance</p>
        <h3 className="mt-4 text-4xl md:text-5xl font-black tracking-tight text-slate-950">
          Une gouvernance claire, élue et opérationnelle
        </h3>
        <p className="mt-6 text-lg leading-8 text-slate-600">
          PROQUELEC rassemble les acteurs clés du secteur électrique sénégalais au sein d’un Conseil
          d’Administration élu, appuyé par une direction exécutive et des commissions techniques.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {[
          ['8', 'Administrateurs'],
          ['1/4', 'Renouvellement tous les deux ans'],
          ['3', 'Instances de pilotage'],
        ].map(([value, label]) => (
          <div key={label} className="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <p className="text-4xl font-black text-blue-700">{value}</p>
            <p className="mt-2 text-sm font-bold text-slate-600">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <article className="rounded-[2rem] border border-slate-200 bg-white p-8 md:p-10">
          <Scale className="h-9 w-9 text-blue-700" />
          <h4 className="mt-5 text-2xl font-black text-slate-950">Conseil d’Administration</h4>
          <p className="mt-4 leading-7 text-slate-600">
            Huit administrateurs sont renouvelés par quart tous les deux ans. Le Conseil élit un Président,
            deux Vice-Présidents et un Trésorier.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {['Président', '2 Vice-Présidents', 'Trésorier'].map((item) => (
              <span key={item} className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-black text-blue-700">{item}</span>
            ))}
          </div>
        </article>
        <article className="rounded-[2rem] bg-slate-950 p-8 md:p-10 text-white">
          <Users2 className="h-9 w-9 text-blue-300" />
          <h4 className="mt-5 text-2xl font-black">Direction exécutive</h4>
          <p className="mt-4 leading-7 text-slate-300">
            Le Directeur général coordonne l’action sur tout le territoire, prépare les informations à diffuser,
            met en œuvre les décisions approuvées et conduit le programme d’activités.
          </p>
        </article>
      </div>

      <article className="rounded-[2rem] border border-slate-200 bg-slate-50 p-8 md:p-10">
        <h4 className="text-2xl font-black text-slate-950">Commissions opérationnelles</h4>
        <p className="mt-4 leading-7 text-slate-600">
          Elles constituent le bras technique de l’association : élaboration documentaire, diffusion
          d’information, création des labels de qualité, participation aux manifestations régionales
          et locales.
        </p>
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {['Normes & documents', 'Information', 'Labels qualité', 'Rencontres locales'].map((item) => (
            <div key={item} className="rounded-2xl bg-white p-4 border border-slate-200 text-sm font-black text-slate-800">
              {item}
            </div>
          ))}
        </div>
      </article>
    </div>
  );
};

const SectionActivitiesPremium = () => {
  const activities = [
    {
      title: 'Diffusion d’informations',
      description:
        'Documents techniques adaptés aux concepteurs, prescripteurs, installateurs et utilisateurs, ainsi que campagnes de vulgarisation des normes NS 01-001 et NF C 15-100.',
      icon: BookOpen,
    },
    {
      title: 'Assistance technique',
      description:
        'Accompagnement des professionnels et particuliers sur la conception, le choix des équipements et les bonnes pratiques d’installation.',
      icon: Target,
    },
    {
      title: 'Réglementation & normalisation',
      description:
        'Contribution aux travaux de normalisation et à l’élaboration des textes réglementaires garantissant la conformité et la sécurité.',
      icon: Scale,
    },
    {
      title: 'Formation & sensibilisation',
      description:
        'Sessions pour artisans-électriciens et professionnels, avec 33 localités couvertes et plus de 10 000 formations depuis 2005.',
      icon: Users2,
    },
    {
      title: 'Contrôle & diagnostic',
      description:
        'Inspection des installations pour identifier les non-conformités : coupure générale, différentiel, terre, surtensions et locaux humides.',
      icon: ShieldCheck,
    },
    {
      title: 'Audit énergétique',
      description:
        'Optimisation de la consommation, réduction des pertes et amélioration de la performance selon les principes NF EN 16 247.',
      icon: Lightbulb,
    },
  ];

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-6xl mx-auto">
      <div className="text-center max-w-4xl mx-auto">
        <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-700">Nos activités</p>
        <h3 className="mt-4 text-4xl md:text-5xl font-black tracking-tight text-slate-950">
          Six axes d’action au service de la sécurité
        </h3>
        <p className="mt-6 text-lg leading-8 text-slate-600">
          Toutes les activités sont menées à titre bénévole et présentent un indiscutable caractère
          d’intérêt général pour assurer sécurité et confort aux usagers.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {activities.map((activity, index) => {
          const Icon = activity.icon;
          return (
            <article key={activity.title} className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                  <Icon className="h-6 w-6" />
                </div>
                <span className="text-sm font-black text-slate-300">0{index + 1}</span>
              </div>
              <h4 className="mt-5 text-xl font-black text-slate-950">{activity.title}</h4>
              <p className="mt-4 leading-7 text-slate-600">{activity.description}</p>
            </article>
          );
        })}
      </div>

      <article className="rounded-[2.5rem] bg-slate-950 p-8 md:p-10 text-white">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            ['Sécurité', 'Réduire les risques d’électrocution et d’incendie.'],
            ['Conformité', 'Appliquer les normes sénégalaises et internationales.'],
            ['Confort', 'Garantir une utilisation sûre, fiable et économique.'],
          ].map(([title, description]) => (
            <div key={title}>
              <CheckCircle2 className="h-7 w-7 text-blue-300" />
              <h4 className="mt-4 text-lg font-black">{title}</h4>
              <p className="mt-2 text-sm leading-6 text-slate-300">{description}</p>
            </div>
          ))}
        </div>
      </article>
    </div>
  );
};

const SectionActivities = () => {
  const activities = [
    {
      id: "diffusion",
      title: "Diffusion d’informations",
      icon: "BookOpen",
      color: "bg-blue-500",
      ns01001: true,
      description: "Élaboration et diffusion de documents techniques adaptés aux besoins des concepteurs, prescripteurs, installateurs et utilisateurs. Campagnes de sensibilisation sur les normes en vigueur, dont la NS 01-001.",
      points: [
        "Documents techniques mis à jour régulièrement",
        "Campagnes nationales de sensibilisation",
        "Documentation adaptée aux différents niveaux de compétence",
      ],
    },
    {
      id: "assistance",
      title: "Assistance technique et Conseil",
      icon: "Target",
      color: "bg-amber-500",
      ns01001: true,
      description: "Accompagnement des professionnels et particuliers dans leurs projets électriques, avec recommandations conformes à la NS 01-001 sur la conception, le choix des équipements et les bonnes pratiques d’installation.",
      points: [
        "Conseil en dimensionnement des installations",
        "Recommandations sur les équipements conformes NS 01-001",
        "Bonnes pratiques de pose et de mise en service",
      ],
    },
    {
      id: "regulation",
      title: "Réglementation et Normalisation",
      icon: "Users2",
      color: "bg-emerald-500",
      ns01001: true,
      description: "Contribution aux travaux de normalisation et à l’élaboration des textes réglementaires (NS 01-001, NF C 15-100) pour garantir la conformité et la sécurité des installations électriques.",
      points: [
        "Participation aux comités de normalisation",
        "Élaboration de guides pratiques à destination des installateurs",
        "Veille réglementaire sur les évolutions de la NS 01-001",
      ],
    },
    {
      id: "formation",
      title: "Formation et sensibilisation",
      icon: "Users2",
      color: "bg-indigo-500",
      ns01001: true,
      description: "Organisation de sessions de formation pour les artisans électriciens et les professionnels afin d’améliorer les compétences techniques et sensibiliser aux risques électriques, en conformité avec les exigences de la NS 01-001.",
      points: [
        "Formation au calcul de chute de tension NS 01-001",
        "Sensibilisation aux risques d’électrocution et d’incendie",
        "Certification de conformité des installations",
      ],
    },
    {
      id: "controle",
      title: "Contrôle et diagnostic",
      icon: "ShieldCheck",
      color: "bg-rose-500",
      ns01001: true,
      description: "Réalisation d’inspections et de vérifications des installations électriques pour identifier les non-conformités par rapport à la NS 01-001 et proposer des solutions d’amélioration adaptées.",
      points: [
        "Inspection visuelle des circuits et dispositifs de protection",
        "Mesures de résistance d’isolement",
        "Rapport de conformité avec préconisations correctives",
      ],
    },
    {
      id: "energie",
      title: "Audit énergétique",
      icon: "Lightbulb",
      color: "bg-teal-500",
      ns01001: false,
      description: "Analyse des installations pour optimiser la consommation d’énergie, réduire les pertes apparentes et améliorer la performance des équipements électriques en vue d’une utilisation rationnelle de l’énergie.",
      points: [
        "Diagnostic de la puissance souscrite vs consommation réelle",
        "Identifier les postes de pertes élevées (câblage, appareils)",
        "Recommandations pour améliorer le facteur de puissance",
      ],
    },
    {
      id: "cossuel",
      title: "Projet COSSUEL",
      icon: "ShieldCheck",
      color: "bg-red-600",
      ns01001: true,
      description: "Depuis 1996, PROQUELEC œuvre pour la conformité des installations électriques avec le Décret n° 1333 (2017) rendant obligatoire le contrôle de conformité. Partenariat renforcé avec les équipes d’inspection pour une application effective de la réglementation.",
      points: [
        "Création en 1996 de l’observatoire COSSUEL",
        "Suivi de la signature du Décret n° 1333 (2017)",
        "Renforcement des équipes d’inspection technique",
      ],
    },
    {
      id: "menages",
      title: "Appui aux ménages",
      icon: "Users2",
      color: "bg-indigo-600",
      ns01001: false,
      description: "Ciblage de ménages à faible revenu, étude de solutions électriques sécurisées adaptées, suivi et contrôle de conformité des travaux d’installation réalisés par les prestataires formés, dans le but d’assurer l’accès à l’énergie pour tous en sécurité.",
      points: [
        "Identification des ménages prioritaires",
        "Étude de solutions adaptées au budget et à la charge",
        "Contrôle de conformité des installations réalisées",
      ],
    },
    {
      id: "eclairage",
      title: "Éclairage Public & Marchés",
      icon: "Zap",
      color: "bg-violet-500",
      ns01001: false,
      description: "Sécurisation de 20 cantines dans les marchés. Mise en conformité de l’éclairage public (recensement des postes, correction d’anomalies critiques sur les circuits d’alimentation, respect des sections de câbles et des calibres de protection requis).",
      points: [
        "Recensement de plus de 500 points d’éclairage public",
        "Correction de plus de 150 anomalies critiques identifiées",
        "Mise en conformité de 20 structures Marché couvert",
      ],
    },
    {
      id: "calculs",
      title: "Calculs Techniques NS 01-001",
      icon: "Calculator",
      color: "bg-yellow-500",
      ns01001: true,
      description: "Mise à disposition des formules et règles fondamentales de la NS 01-001 pour le dimensionnement des installations électriques : calcul de la chute de tension, sélection des sections de câbles, calibration des disjoncteurs et vérification de l’alimentation.",
      points: [
        "Formule : Lmax = (ΔUmax × S) / (k × ρ × In × cos φ)",
        "Section minimale : 1,5 mm² cuivre pour puissance + éclairage",
        "Calibres disjoncteurs : 5A / 10A / 15A / 30A / 45A / 60A / 75A / 90A",
        "Règle C 433.1 : Ib ≤ In ≤ Iz et I2 ≤ 1,45 Iz",
        "Longueurs maximales selon section (ex: 4mm² → ~65m à 20A)",
      ],
    },
  ];

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-5xl mx-auto">
      <div className="text-center mb-12">
        <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase mb-4">
          Activités de PROQUELEC
        </h3>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto">
          Toutes ces actions sont menées par PROQUELEC à titre bénévole. Elles ont un indiscutable caractère d’intérêt général pour assurer sécurité et confort. Chaque activité ci-dessous est explicite sur son lien avec la norme NS 01-001.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Column 1: Activities 1-4 */}
        <div className="space-y-4">
          {activities.slice(0, 4).map((activity) => (
            <div
              key={activity.id}
              className="p-8 bg-white rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow flex gap-6"
            >
              <div
                className={`w-12 h-12 bg-${activity.color}-50 text-${activity.color}-600 rounded-2xl flex items-center justify-center shrink-0`}
              >
                {activity.icon === "BookOpen"
                  ? <BookOpen className="w-6 h-6" />
                  : activity.icon === "Target"
                  ? <Target className="w-6 h-6" />
                  : activity.icon === "Users2"
                  ? <Users2 className="w-6 h-6" />
                  : activity.icon === "ShieldCheck"
                  ? <ShieldCheck className="w-6 h-6" />
                  : activity.icon === "Lightbulb"
                  ? <Lightbulb className="w-6 h-6" />
                  : activity.icon === "Calculator"
                  ? <Calculator className="w-6 h-6" />
                  : null
              }
              </div>
              <div>
                <h4 className="text-xl font-bold text-slate-900 mb-2">
                  {activity.title}
                  {activity.ns01001 && (
                    <span className="text-xs font-medium bg-blue-100 text-blue-800 rounded px-2 ms-2">
                      NS 01-001
                    </span>
                  )}
                </h4>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {activity.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Column 2: Activities 5-9 */}
        <div className="space-y-4">
          {activities.slice(4).map((activity) => (
            <div
              key={activity.id}
              className="p-8 bg-white rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow flex gap-6"
            >
              <div
                className={`w-12 h-12 bg-${activity.color}-50 text-${activity.color}-600 rounded-2xl flex items-center justify-center shrink-0`}
              >
                {activity.icon === "BookOpen"
                  ? <BookOpen className="w-6 h-6" />
                  : activity.icon === "Target"
                  ? <Target className="w-6 h-6" />
                  : activity.icon === "Users2"
                  ? <Users2 className="w-6 h-6" />
                  : activity.icon === "ShieldCheck"
                  ? <ShieldCheck className="w-6 h-6" />
                  : activity.icon === "Lightbulb"
                  ? <Lightbulb className="w-6 h-6" />
                  : activity.icon === "Calculator"
                  ? <Calculator className="w-6 h-6" />
                  : null
              }
              </div>
              <div>
                <h4 className="text-xl font-bold text-slate-900 mb-2">
                  {activity.title}
                  {activity.ns01001 && (
                    <span className="text-xs font-medium bg-blue-100 text-blue-800 rounded px-2 ms-2">
                      NS 01-001
                    </span>
                  )}
                </h4>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {activity.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-16 bg-slate-900 text-white rounded-[2rem] p-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px]"></div>
        <h4 className="text-2xl font-bold mb-8 relative z-10">Focus : Calculs Techniques NS 01-001</h4>
        <div className="grid md:grid-cols-2 gap-6 relative z-10">
          {activities
            .filter((a) => a.id === "calculs")
            .map((activity) => (
              <div key="calc-item" className="space-y-4">
                <h5 className="font-bold text-{activity.color}-400 mb-2">
                  {activity.title}
                  <span className="text-xs font-medium bg-blue-100 text-blue-800 rounded px-2 ms-2">
                    NS 01-001
                  </span>
                </h5>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {activity.points.map((point, i) => (
                    <div key={i} className="pl-4">
                      <span className="font-medium">{point}</span>
                    </div>
                  ))}
                </p>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

const SectionInformation = () => {
  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-6xl mx-auto">
      <div className="text-center max-w-4xl mx-auto">
        <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-700">Information & documentation</p>
        <h3 className="mt-4 text-4xl md:text-5xl font-black tracking-tight text-slate-950">
          Des ressources adaptées à chaque public
        </h3>
        <p className="mt-6 text-lg leading-8 text-slate-600">
          PROQUELEC publie une collection documentaire structurée selon le niveau de technicité :
          grand public, professionnels, syndics, gérants d’immeubles, enseignants et élèves.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-5">
        {[
          ['Professionnels', 'Mémentos et guides techniques sur la NS 01-001, la protection, les calculs et les caractéristiques générales des installations.', BookOpen],
          ['Syndics & gérants', 'Feuillets techniques sur la terre, la mise à la terre, les locaux humides, le triphasé et les canalisation enterrées.', Building2],
          ['Grand public & éducation', 'Fiches, brochures et dépliants pour comprendre les principes de sécurité électrique dès la formation initiale.', Users2],
        ].map(([title, description, Icon]) => (
          <article key={String(title)} className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm">
            <Icon className="h-8 w-8 text-blue-700" />
            <h4 className="mt-5 text-xl font-black text-slate-950">{String(title)}</h4>
            <p className="mt-4 leading-7 text-slate-600">{String(description)}</p>
          </article>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <article className="rounded-[2.5rem] bg-slate-950 p-8 md:p-10 text-white">
          <h4 className="text-2xl font-black">Coordonnées officielles</h4>
          <div className="mt-6 space-y-4 text-slate-300">
            <p>Immeuble Coumba Castel, 4e étage — 12, rue Saint-Michel — BP 32037 Dakar</p>
            <p>Téléphone : +221 33 848 68 55</p>
            <p>E-mail : proquelec@proquelec.sn</p>
            <p>Site : www.proquelec.sn</p>
          </div>
        </article>
        <article className="rounded-[2.5rem] border border-slate-200 bg-white p-8 md:p-10">
          <h4 className="text-2xl font-black text-slate-950">Documents phares</h4>
          <div className="mt-6 grid gap-3">
            {[
              'Information sur PROQUELEC',
              'L’électricité chez vous',
              'Votre installation vieillit : êtes-vous en sécurité ?',
              'Faites bon ménage avec l’électricité',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-sm font-bold text-slate-700">
                <FileText className="h-5 w-5 shrink-0 text-blue-700" />
                {item}
              </div>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
};

const DelegationCoverageMap = () => {
  return (
    <div className="overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white shadow-[0_24px_70px_-35px_rgba(15,23,42,.45)]">
      <MapContainer
        center={[14.5, -14.45]}
        zoom={6}
        minZoom={5}
        maxZoom={8}
        scrollWheelZoom={false}
        className="h-[420px] md:h-[520px] w-full"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {delegationCoverage.map((delegation) => (
          <Marker
            key={delegation.id}
            position={delegation.coordinates}
            icon={delegationIcon(delegation.color)}
          >
            <Popup>
              <div className="min-w-[220px]">
                <p className="text-xs font-black uppercase tracking-widest" style={{ color: delegation.color }}>
                  {delegation.shortName}
                </p>
                <p className="mt-1 font-black text-slate-950">{delegation.name}</p>
                <p className="mt-2 text-sm leading-5 text-slate-600">{delegation.description}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

const SectionFormation = () => {
  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-6xl mx-auto">
      <div className="text-center max-w-4xl mx-auto">
        <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-700">Formation professionnelle</p>
        <h3 className="mt-4 text-4xl md:text-5xl font-black tracking-tight text-slate-950">
          Former pour sécuriser les installations
        </h3>
        <p className="mt-6 text-lg leading-8 text-slate-600">
          Depuis 2005, PROQUELEC mène un programme national gratuit pour les artisans-électriciens,
          complété par des sessions spécialisées pour les professionnels en activité.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          ['2005', 'Lancement'],
          ['33', 'Localités couvertes'],
          ['8 972', 'Participants recensés'],
          ['10 000+', 'Formations cumulées'],
        ].map(([value, label]) => (
          <div key={label} className="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <p className="text-3xl md:text-4xl font-black text-blue-700">{value}</p>
            <p className="mt-2 text-xs md:text-sm font-bold text-slate-600">{label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-[2.5rem] bg-slate-950 p-6 md:p-10 text-white">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-300">
              Couverture nationale
            </p>
            <h4 className="mt-3 text-3xl md:text-4xl font-black">
              Intervention dans les quatre délégations
            </h4>
          </div>
          <p className="max-w-xl text-sm leading-6 text-slate-300">
            Une couverture territoriale organisée autour de la DRCO, la DRCE, la DRN et la DRS,
            pour accompagner les artisans et les professionnels partout au Sénégal.
          </p>
        </div>
        <DelegationCoverageMap />
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {delegationCoverage.map((delegation) => (
            <div key={delegation.id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: delegation.color }} />
              <div>
                <p className="text-xs font-black text-white">{delegation.shortName}</p>
                <p className="text-[11px] text-slate-400">{delegation.name}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <article className="rounded-[2rem] border border-slate-200 bg-white p-8 md:p-10">
          <GraduationCap className="h-9 w-9 text-blue-700" />
          <h4 className="mt-5 text-2xl font-black text-slate-950">Programme gratuit des artisans</h4>
          <p className="mt-4 leading-7 text-slate-600">
            Le programme vise à permettre la réalisation d’installations conformes aux normes en vigueur,
            avec des documents techniques et des attestations de participation remis à l’issue des sessions.
          </p>
          <div className="mt-6 grid gap-3">
            {[
              'Sécurité & réglementation',
              'Compétences techniques de base',
              'Protection & maintenance',
              'Innovations & nouvelles technologies',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 text-sm font-bold text-slate-700">
                <Check className="h-4 w-4 text-emerald-600" />
                {item}
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-[2rem] bg-slate-950 p-8 md:p-10 text-white">
          <Briefcase className="h-9 w-9 text-blue-300" />
          <h4 className="mt-5 text-2xl font-black">Professionnels en activité</h4>
          <p className="mt-4 leading-7 text-slate-300">
            Sessions spécialisées sur les nouvelles dispositions de branchement SENELEC, la préparation à
            l’habilitation électrique NF C 18-510 et les besoins spécifiques du secteur.
          </p>
          <p className="mt-4 text-sm leading-6 text-blue-200">
            Agrément ONFP obtenu en 2014 : n° 2119.14/ONFP/DG/DEC/2014.
          </p>
        </article>
      </div>

      <article className="rounded-[2.5rem] border border-slate-200 bg-white p-8 md:p-10">
        <h4 className="text-2xl font-black text-slate-950">Modules d’habilitation électrique</h4>
        <div className="mt-6 grid md:grid-cols-3 gap-5">
          {[
            ['Module 1', 'Travaux d’ordre non électrique et intervention simple en BT : B0, H0, H0V, BF-HF, BS.'],
            ['Module 2', 'Travaux d’ordre électrique et intervention en BT : B1, B2, B1V, B2V, BR, BC.'],
            ['Module 3', 'Travaux et consignation en Haute Tension : H1, H2, H1V, H2V, HC + Module HTA.'],
          ].map(([title, description]) => (
            <div key={title} className="rounded-2xl bg-slate-50 p-5">
              <p className="text-xs font-black uppercase tracking-widest text-blue-700">{title}</p>
              <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
            </div>
          ))}
        </div>
      </article>
    </div>
  );
};

const SectionInternational = () => <InternationalPartnersContent />;
const SectionUsefulTools = () => <UsefulToolsSection />;

// --- Main Page ---

export default function AboutPage() {
  const { setHide } = useGlobalHeader();

  useEffect(() => {
    setHide(true);
  }, [setHide]);

  const [searchParams, setSearchParams] = useSearchParams();
  const [activeSection, setActiveSection] = useState<AboutSection>('presentation');
  const sectionNavRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const nav = sectionNavRef.current;
    const activeButton = nav?.querySelector<HTMLElement>(`[data-section="${activeSection}"]`);
    if (!nav || !activeButton) return;

    const targetLeft =
      activeButton.offsetLeft - (nav.clientWidth - activeButton.offsetWidth) / 2;
    nav.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [activeSection]);

  useEffect(() => {
    const handleHashChange = () => {
      let hash = window.location.hash.replace('#', '');
      
      // Aliases pour l'ancienne structure si quelqu'un vient de l'extérieur
      if (hash === 'values' || hash === 'valeurs' || hash === 'vision' || hash === 'history') {
        hash = 'presentation';
        window.history.replaceState(null, '', '#presentation');
      } else if (hash === 'team') {
        hash = 'governance';
        window.history.replaceState(null, '', '#governance');
      } else if (hash === 'partners') {
        hash = 'international';
        window.history.replaceState(null, '', '#international');
      } else if (hash === 'reports') {
        hash = 'information';
        window.history.replaceState(null, '', '#information');
      }

      if (hash && sections.find((s) => s.id === hash)) {
        setActiveSection(hash as AboutSection);
      } else if (hash) {
        // Redirection par défaut si l'ancre n'est pas reconnue
        setActiveSection('presentation');
        window.history.replaceState(null, '', '#presentation');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Vérification au chargement initial
  }, []);

  const handleSectionChange = (id: AboutSection) => {
    setActiveSection(id);
    window.location.hash = id;
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'edito': return <SectionEdito />;
      case 'presentation': return <SectionPresentation />;
      case 'association': return <SectionAssociation />;
      case 'governance': return <SectionGovernance />;
      case 'activities': return <SectionActivitiesPremium />;
      case 'information': return <SectionInformation />;
      case 'formation': return <SectionFormation />;
      case 'outils': return <SectionUsefulTools />;
      case 'international': return <SectionInternational />;
      default: return <SectionPresentation />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <SEO
        title="Découvrir PROQUELEC - Histoire, Vision et Engagement"
        description="Plongez au cœur de PROQUELEC. Découvrez notre histoire depuis 1995, notre vision pour le Sénégal et l'équipe qui certifie votre sécurité."
      />
      
      <Header solid={true} />

      <main className="flex-grow pt-8">
        {/* Hero Minimalist */}
        <section className="bg-slate-900 pt-32 pb-64 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
          <div className="container max-w-7xl mx-auto px-4 relative z-10 text-center space-y-8">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-xs font-black uppercase tracking-[0.2em]">
              <Globe className="w-4 h-4" /> Excellence Normative
            </motion.div>
            <h1 className="text-5xl md:text-7xl font-black text-white uppercase tracking-tighter leading-none">
              Informations sur <br /> <span className="text-blue-600">PROQUELEC</span>.
            </h1>
          </div>
        </section>

        {/* Sticky Nav Sub-menu */}
        <div className="sticky top-[var(--effective-header-height,110px)] z-[40] mt-[-80px] flex justify-center px-4 w-full">
          <div className="bg-white border border-slate-200 shadow-2xl shadow-blue-900/10 rounded-full p-2 max-w-full overflow-hidden">
            <div
              ref={sectionNavRef}
              className="flex items-center gap-1 md:gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none'] px-1"
            >
              {sections.map((section) => {
                const isActive = activeSection === section.id;
                return (
                  <button
                    key={section.id}
                    data-section={section.id}
                    onClick={() => handleSectionChange(section.id)}
                    className={cn(
                      "group flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition-all duration-300 whitespace-nowrap",
                      isActive ?
                      "bg-slate-900 text-white shadow-lg ring-1 ring-blue-500/20 translate-y-[-1px]" :
                      "text-slate-500 hover:bg-slate-100 hover:text-blue-600 hover:shadow-sm"
                    )}
                  >
                    <span className="icon-{section.id} mr-2"/>
                    <span>{section.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="container mx-auto max-w-7xl px-4 md:px-6 pt-16 md:pt-20">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

// Helper component to get icon by section id
function useSectionIcon(id: AboutSection) {
  const icons: Record<AboutSection, any> = {
    edito: FileText,
    presentation: Building2,
    association: History,
    governance: Scale,
    activities: Zap,
    information: BookOpen,
    formation: Users2,
    outils: Settings,
    international: Globe
  };
  return icons[id];
}