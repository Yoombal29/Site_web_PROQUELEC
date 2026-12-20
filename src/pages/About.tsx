import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import {
  History, Target, ShieldCheck, Award, Lightbulb,
  Building2, CheckCircle2, Download, Eye,
  Globe, Scale, Handshake, FileText, ArrowRight,
  Users2, Landmark, PieChart, Briefcase, Zap, BookOpen, Check, Settings
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEO } from "@/components/SEO";
import { ScrollToTopButton } from "@/components/ScrollToTopButton";
import { cn } from "@/lib/utils";
import { useGlobalHeader } from "@/components/MainLayout";

type AboutSection = 'presentation' | 'governance' | 'activities' | 'information' | 'formation' | 'international' | 'edito' | 'association';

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
  { id: 'international', label: 'International', icon: Globe }
];

// --- Sub-components (Sections) ---

const SectionPresentation = () => {
  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-4xl mx-auto">
      <div className="space-y-6 text-center">
        <h3 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">
          À propos de <span className="text-blue-600">PROQUELEC</span>
        </h3>
        <p className="text-xl text-slate-600 leading-relaxed font-light">
          PROQUELEC est une association à but non lucratif régie par la loi n° 68-08 du 26 mars 1968 et établie en 1995. Elle vise à promouvoir la qualité des équipements et des installations électriques dans les bâtiments neufs et anciens.
        </p>
      </div>

      <div className="bg-slate-50 rounded-[2rem] p-10 border border-slate-100">
        <h4 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
          <Target className="w-8 h-8 text-blue-600" />
          Champ d'action
        </h4>
        <p className="text-slate-600 leading-relaxed mb-0">
          Son champ d’action couvre les habitations, les bâtiments artisanaux, industriels, agricoles, ainsi que les établissements recevant du public et des travailleurs, tels que les marchés, hôtels, écoles, établissements sanitaires et bureaux.
        </p>
      </div>

      <div className="bg-white shadow-xl shadow-slate-200/50 rounded-[2rem] p-10 border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-[80px] group-hover:bg-amber-500/20 transition-all duration-700"></div>
        <h4 className="text-2xl font-bold text-slate-900 mb-8 flex items-center gap-3 relative z-10">
          <ShieldCheck className="w-8 h-8 text-amber-500" />
          L’installation électrique de qualité se caractérise par :
        </h4>
        <ul className="space-y-6 relative z-10">
          <li className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-1">
              <Check className="w-5 h-5" />
            </div>
            <div>
              <p className="text-slate-700 leading-relaxed">
                <strong className="text-slate-900">Son aptitude</strong> à assurer correctement le fonctionnement des appareils et machines qu’elle alimente.
              </p>
            </div>
          </li>
          <li className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-1">
              <Check className="w-5 h-5" />
            </div>
            <div>
              <p className="text-slate-700 leading-relaxed">
                <strong className="text-slate-900">Sa capacité</strong> à garantir la sécurité des personnes et la conservation des biens, c’est-à-dire à éliminer les risques d’électrocution et d’incendie.
              </p>
            </div>
          </li>
          <li className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-1">
              <Check className="w-5 h-5" />
            </div>
            <div>
              <p className="text-slate-700 leading-relaxed">
                <strong className="text-slate-900">Sa conception</strong>, sa réalisation et son utilisation économiques.
              </p>
            </div>
          </li>
        </ul>
      </div>
    </div>
  );
};

const SectionAssociation = () => {
  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">L'Association PROQUELEC</h3>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto">
          Fondée en 1995, PROQUELEC œuvre pour la promotion de la qualité des installations électriques intérieures au Senegal. Association à but non lucratif, elle mobilise des experts bénévoles pour accompagner professionnels et particuliers.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-6 bg-white rounded-lg border border-slate-200">
          <h4 className="font-bold text-blue-600 mb-3">Mission</h4>
          <p className="text-slate-600 leading-relaxed">
            Promouvoir la qualité des installations électriques intérieures, assurer la sécurité des usagers et accompagner la profession électrique vers des pratiques conformes aux normes en vigueur.
          </p>
        </div>
        <div className="p-6 bg-white rounded-lg border border-slate-200">
          <h4 className="font-bold text-blue-600 mb-3">Vision</h4>
          <p className="text-slate-600 leading-relaxed">
            Devenir la référence sénégalaise de la conformité électrique, reconnue pour son expertise, son intégrité et son engagement pour l'accès à une énergie sûre pour tous.
          </p>
        </div>
      </div>

      <div className="mt-8 p-6 bg-slate-50 rounded-lg border border-slate-200">
        <h4 className="font-bold text-blue-600 mb-3">Histoire</h4>
        <p className="text-slate-600">
          Créée en 1995, PROQUELEC s'est progressivement imposée comme un acteur clé du contrôle et de la conformité des installations électriques au Senegal. Depuis 1996, le projet COSSUEL structure les activités d'inspection et de certification.
        </p>
      </div>
    </div>
  );
};

const SectionGovernance = () => {
  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">Gouvernance</h3>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto">
          La gouvernance de PROQUELEC est assurée par un comité d'experts élus, représentant la profession électrique, l'administration publique et la société civile. Le fonctionnement est transparent et conforme aux statuts de l'association.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-6 bg-white rounded-lg border border-slate-200">
          <h4 className="font-bold text-blue-600 mb-3">Composition du Bureau</h4>
          <ul className="space-y-4 text-slate-600">
            <li>Président : Électricien senior avec 20 ans d'expérience</li>
            <li>Vice-Président : Responsable qualité énergie</li>
            <li>Trésorier : Comptable agréé</li>
            <li>Secrétaire : Coordinateur des opérations techniques</li>
          </ul>
        </div>
        <div className="p-6 bg-white rounded-lg border border-slate-200">
          <h4 className="font-bold text-blue-600 mb-3">Instances délibérantes</h4>
          <ul className="space-y-4 text-slate-600">
            <li>Assemblée Générale annuelle des membres</li>
            <li>Comité Technique mensuel</li>
            <li>Commission de Conformité trimestrielle</li>
          </ul>
        </div>
      </div>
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
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h3 className="text-3xl font-black text-slate-900 tracking-tuppercase uppercase mb-4">
          L'Information PROQUELEC
        </h3>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto">
          Retrouvez ici les informations légales, les coordonnées et les ressources utiles pour tout savoir sur PROQUELEC.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-6 bg-white rounded-lg border border-slate-200">
          <h4 className="font-bold text-blue-600 mb-3">Contact</h4>
          <p className="text-slate-600 leading-relaxed">
            Adresse : Secrétariat PROQUELEC, BP 1234, Dakar, Senegal<br/>
            Email : info@proquelec.sn<br/>
            Téléphone : +221 33 869 82 44
          </p>
        </div>
        <div className="p-6 bg-white rounded-lg border border-slate-200">
          <h4 className="font-bold text-blue-600 mb-3">Ressources Téléchargeables</h4>
          <ul className="space-y-4 text-slate-600">
            <li>Guide d'installation électrique (PDF)</li>
            <li>Mode d'emploi des disjoncteurs (PDF)</li>
            <li>FAQ sur la NS 01-001 (DOCX)</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

const SectionFormation = () => {
  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">
          La Formation
        </h3>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto">
          PROQUELEC organise régulièrement des sessions de formation continues pour les professionnels de l'électricité. Ces sessions visent à maintenir à niveau les compétences techniques et à faire connaître les nouvelles exigences réglementaires.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-6 bg-white rounded-lg border border-slate-200">
          <h4 className="font-bold text-blue-600 mb-3">Calendrier 2024</h4>
          <ul className="space-y-4 text-slate-600">
            <li>Session 1 : Mars 2024 - Calculs électriques et NS 01-001</li>
            <li>Session 2 : Juin 2024 - Mise en conformité des installations</li>
            <li>Session 3 : Septembre 2024 - Audit et diagnostic</li>
            <li>Session 4 : Décembre 2024 - Mise en service Senelec</li>
          </ul>
        </div>
        <div className="p-6 bg-white rounded-lg border border-slate-200">
          <h4 className="font-bold text-blue-600 mb-3">Modalités</h4>
          <p className="text-slate-600 leading-relaxed">
            Les sessions de formation durent 2 jours (16 heures). L'inscription est ouverte aux artisans électriciens, entrepreneurs et inspecteurs techniques. Un certificat de participation est remis en fin de formation.
          </p>
        </div>
      </div>
    </div>
  );
};

const SectionInternational = () => {
  const internationalPartners = [
    { name: "FISUEL", category: "Fédération sectorielle", active: true, description: "Fédération internationale pour la sécurité électrique en environnement urbain" },
    { name: "GTA", category: "Technique", active: true, description: "Groupement technique d'appui au Sénégal et sous-région" },
    { name: "ECOWAS Centre for Renewable Energy", category: "Régional", active: true, description: "Centre sous-régional pour les énergies renouvelables" },
    { name: "Agence Sénégalaise de l'Énergie (ASEN)", category: "National", active: true, description: "Structure étatique sénégalaise pour la gestion de l'énergie" },
    { name: "Université Cheikh Anta Diop", category: "Académique", active: true, description: "Formation universitaire en génie électrique" },
    { name: "CEDEAO", category: "Organisation régionale", active: true, description: "Communauté économique des États de l'Afrique de l'Ouest" },
    { name: "UEMOA", category: "Organisation régionale", active: true, description: "Union économique et monétaire ouest-africaine" },
  ];

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">
          International
        </h3>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto">
          PROQUELEC collabore avec des partenaires régionaux et internationaux pour partager les bonnes pratiques en matière de conformité électrique et de sécurité des installations.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-6 bg-white rounded-lg border border-slate-200">
          <h4 className="font-bold text-blue-600 mb-3">Partenariats Internationaux</h4>
          <div className="space-y-3">
            {internationalPartners.map((partner) => (
              <div key={partner.name} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-proqblue/10 flex items-center justify-center shrink-0">
                  {partner.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h5 className="font-medium text-slate-900">{partner.name}</h5>
                  <p className="text-xs text-slate-500 font-medium">{partner.category}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 bg-white rounded-lg border border-slate-200">
          <h4 className="font-bold text-blue-600 mb-3">Projets Régionaux Mémorables</h4>
          <p className="text-slate-600 leading-relaxed">
            PROQUELEC participe à des projets régionaux de renforcement des capacités dans le domaine de l'électrique, dans le cadre de la CEDEAO et de l'UEMOA.
          </p>
          <p className="mt-4 text-sm text-slate-500">
            <strong>Mission Douala-Cameroun (27-28 octobre 2015) :</strong> Mission de renforcement technique avec FISUEL à Douala, Cameroun. Collaborations GTA pour la formation des inspecteurs et la diffusion des normes NS 01-001 dans la sous-région.
          </p>
        </div>
      </div>
    </div>
  );
};

// --- Main Page ---

export default function AboutPage() {
  useGlobalHeader().setHide(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeSection, setActiveSection] = useState<AboutSection>('presentation');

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
      case 'activities': return <SectionActivities />;
      case 'information': return <SectionInformation />;
      case 'formation': return <SectionFormation />;
      case 'international': return <SectionInternational />;
      default: return <SectionPresentation />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans">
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
          <div className="bg-white/90 backdrop-blur-xl border border-white/40 shadow-2xl shadow-blue-900/5 rounded-full p-2 max-w-full overflow-hidden">
            <div className="flex items-center gap-1 md:gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none'] px-1">
              {sections.map((section) => {
                const isActive = activeSection === section.id;
                return (
                  <button
                    key={section.id}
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
        <div className="pt-12">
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
    international: Globe
  };
  return icons[id];
}