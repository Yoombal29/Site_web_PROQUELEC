import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HeroBanner } from "@/components/HeroBanner";
import { VisionMission } from "@/components/VisionMission";
import { LandingStats } from "@/components/LandingStats";
import { LatestNews } from "@/components/LatestNews";
import { PartnerLogos } from "@/components/PartnerLogos";
import { ScrollToTopButton } from "@/components/ScrollToTopButton";
import { SEO } from "@/components/SEO";
import {
  ArrowRight, Wrench, Cpu, FileText, GraduationCap,
  ShieldCheck, Award, CheckCircle2, Building2, Home,
} from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useEffect } from "react";
import { useGlobalHeader } from '@/components/MainLayout';

const platformCards = [
  {
    icon: Wrench, title: "Outils Techniques",
    desc: "Calculateurs, dimensionnement, diagnostic de sécurité et générateur de devis.",
    href: "/outils",
  },
  {
    icon: GraduationCap, title: "Formations",
    desc: "Programmes certifiants, e-learning et ateliers pratiques pour professionnels.",
    href: "/formations",
  },
  {
    icon: Cpu, title: "Expert Lab IA",
    desc: "Assistant intelligent, scanner de conformité et calculatrices normatives.",
    href: "/expert-lab",
  },
  {
    icon: ShieldCheck, title: "Showroom Technique",
    desc: "Galerie immersive de nos missions de contrôle et diagnostics.",
    href: "/showroom",
  },
  {
    icon: FileText, title: "Documents & GED",
    desc: "Gestion électronique de documents, attestations et rapports techniques.",
    href: "/documents",
  },
  {
    icon: Award, title: "Labels & Qualité",
    desc: "Certifications, labels de qualité et reconnaissance institutionnelle.",
    href: "/labels",
  },
];

const offers = [
  {
    icon: Home,
    title: "Diagnostic Résidentiel",
    desc: "Audit complet de votre installation électrique, conformité NS 01-001, et accompagnement COSSUEL.",
    features: ["Inspection visuelle complète", "Mesures de terre et boucle", "Rapport détaillé", "Accompagnement COSSUEL"],
  },
  {
    icon: Building2,
    title: "Audit Professionnel",
    desc: "Solutions pour entreprises, promoteurs et collectivités : conformité, schémas directeurs, patrimoine électrique.",
    features: ["Schémas directeurs électriques", "Conformité ERP/IRC", "Audit énergétique", "Certification COSSUEL Pro"],
  },
  {
    icon: ShieldCheck,
    title: "Partenariat Expert",
    desc: "Rejoignez le réseau PROQUELEC : outils exclusifs, formations certifiantes et accompagnement prioritaire.",
    features: ["Accès plateforme Outils", "Support technique prioritaire", "Formations certifiantes", "Visibilité réseau"],
  },
];

function PlatformCard({ icon: Icon, title, desc, href, index }: typeof platformCards[0] & { index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link to={href} className="group block h-full">
        <div className="h-full rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-all duration-300 hover:border-proqblue/35 hover:bg-white/[0.06]">
          <div className="space-y-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5">
              <Icon className="h-5 w-5 text-amber-400" />
            </div>
            <h4 className="font-display text-base font-semibold text-white transition-colors group-hover:text-blue-200">
              {title}
            </h4>
            <p className="text-sm leading-relaxed text-slate-400">{desc}</p>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-proqblue transition-all group-hover:gap-2.5">
              <span>Accéder</span> <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function HomePage() {
  const { setHide } = useGlobalHeader();

  useEffect(() => {
    setHide(true);
  }, [setHide]);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <SEO
        title="PROQUELEC - L'Excellence Normative Électrique au Sénégal"
        description="PROQUELEC est l'institution nationale de référence pour la sécurité et la conformité des installations électriques. Contrôle agréé COSSUEL, diagnostics, formations et outils techniques."
      />

      <Header />

      <main className="flex-grow">
        <HeroBanner />
        <LandingStats />

        <VisionMission
          badge="L'Institution Nationale"
          title="Garantir la sécurité électrique pour tous les Sénégalais."
          subtitle="Depuis 2014, PROQUELEC s'engage pour la promotion de la qualité et de la conformité des installations électriques à travers le contrôle, le diagnostic et la formation."
          missionTitle="Contrôle & Diagnostic"
          missionDesc="Intervenons en tant que contrôleur agréé pour le compte du COSSUEL et réalisons des diagnostics de sécurité et audits énergétiques sur les installations existantes."
          visionTitle="Qualification & Réseau"
          visionDesc="Nous nous appuyons sur notre réseau de membres certifiés et d'électriciens partenaires pour assurer la réalisation de vos projets dans les règles de l'art."
        />

        <section className="relative overflow-hidden bg-slate-950 py-24">
          <div className="container relative mx-auto max-w-7xl px-4">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-14 max-w-2xl space-y-4"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-400">
                Plateforme digitale
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
                Un écosystème pour tous les acteurs
              </h2>
              <p className="text-lg font-light leading-relaxed text-slate-400">
                Outils, formations et ressources conçus pour accompagner le secteur électrique.
              </p>
            </motion.div>

            <div className="grid gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-3">
              {platformCards.map((card, i) => (
                <PlatformCard key={card.title} {...card} index={i} />
              ))}
            </div>
          </div>
        </section>

        <LatestNews />

        <section className="relative overflow-hidden bg-slate-950 py-24">
          <div className="container relative mx-auto max-w-7xl px-4">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-14 max-w-2xl space-y-4"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-400">
                Nos offres
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
                Des solutions adaptées à votre besoin
              </h2>
              <p className="text-lg font-light leading-relaxed text-slate-400">
                Particuliers, professionnels ou partenaires — un accompagnement clair et expert.
              </p>
            </motion.div>

            <div className="grid gap-6 md:grid-cols-3">
              {offers.map((offer, i) => (
                <motion.div
                  key={offer.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 transition-colors duration-300 hover:border-white/20"
                >
                  <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-proqblue/15">
                    <offer.icon className="h-6 w-6 text-proqblue" />
                  </div>
                  <h3 className="mb-3 font-display text-xl font-semibold text-white">{offer.title}</h3>
                  <p className="mb-6 font-light leading-relaxed text-slate-400">{offer.desc}</p>
                  <ul className="space-y-2.5">
                    {offer.features.map((f) => (
                      <li key={f} className="flex items-center gap-3 text-sm text-slate-300">
                        <span className="h-1 w-1 flex-shrink-0 rounded-full bg-amber-400" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <PartnerLogos />

        <section className="relative overflow-hidden bg-slate-950 py-28">
          <div className="absolute left-1/2 top-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-proqblue/10 blur-[140px] pointer-events-none" />
          <div className="container relative z-10 mx-auto max-w-3xl space-y-8 px-4 text-center">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-400"
            >
              Passez à l&apos;action
            </motion.p>

            <motion.h2
              initial={{ y: 16, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.05 }}
              className="font-display text-3xl font-bold leading-tight tracking-tight text-white md:text-5xl"
            >
              Prêt à sécuriser vos installations ?
            </motion.h2>

            <motion.p
              initial={{ y: 16, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="mx-auto max-w-xl text-lg font-light leading-relaxed text-slate-400"
            >
              Diagnostics experts, réseau certifié et outils professionnels exclusifs.
            </motion.p>

            <motion.div
              initial={{ y: 16, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15 }}
              className="flex flex-wrap justify-center gap-3 pt-2"
            >
              <Link
                to="/contact-premium"
                className="inline-flex items-center gap-2 rounded-xl bg-proqblue px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-proqblue/25 transition-all hover:bg-proqblue-dark"
              >
                Demander un diagnostic <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-8 py-3.5 text-sm font-semibold text-white transition-all hover:bg-white/[0.08]"
              >
                Découvrir PROQUELEC
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="flex flex-wrap items-center justify-center gap-6 pt-4 text-sm text-slate-500"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Contrôleur agréé COSSUEL
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Diagnostic de sécurité
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Audit énergétique
              </span>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
      <ScrollToTopButton aria-label="Action" />
    </div>
  );
}
