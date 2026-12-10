import React from 'react';
import { motion } from 'framer-motion';
import { Target, Eye, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface VisionMissionProps {
  title?: string;
  subtitle?: string;
  description?: string;
  missionTitle?: string;
  missionDesc?: string;
  visionTitle?: string;
  visionDesc?: string;
  image?: string;
  badge?: string;
}

export const VisionMission = ({
  title = "Garantir la sécurité pour tous les sénégalais.",
  subtitle = "Depuis 1995, PROQUELEC s'engage pour la promotion de la qualité des installations électriques.",
  description,
  missionTitle = "Notre Mission",
  missionDesc = "Promouvoir la sécurité et la conformité normative à travers la sensibilisation, le diagnostic et la formation.",
  visionTitle = "Notre Vision",
  visionDesc = "Devenir la référence nationale absolue en matière de sécurité électrique et d'innovation normative.",
  image = "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800&q=80",
  badge = "L'Institution"
}: VisionMissionProps) => {
  return (
    <section className="relative overflow-hidden bg-white py-24 lg:py-28">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.25, 0.4, 0.25, 1] }}
            className="relative"
          >
            <div className="relative z-10 aspect-[4/5] overflow-hidden rounded-2xl">
              <img
                src={image}
                alt={title}
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-proqblue-dark/80 via-proqblue-dark/10 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-amber-400">
                  Engagement national
                </p>
                <h3 className="font-display text-xl font-semibold leading-snug lg:text-2xl">
                  Expertise au service de la conformité électrique.
                </h3>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.25, 0.4, 0.25, 1] }}
            className="space-y-8"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-proqblue">
              {badge}
            </p>

            <h2 className="font-display text-3xl font-bold leading-tight tracking-tight text-slate-900 lg:text-4xl">
              {title}
            </h2>

            <p className="max-w-xl text-lg leading-relaxed text-slate-500">
              {description || subtitle}
            </p>

            <div className="grid grid-cols-1 gap-5 pt-2 sm:grid-cols-2">
              <div className="space-y-3 border-t border-slate-200 pt-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-proqblue/10">
                  <Target className="h-5 w-5 text-proqblue" />
                </div>
                <h4 className="font-display text-base font-semibold text-slate-900">{missionTitle}</h4>
                <p className="text-sm leading-relaxed text-slate-500">{missionDesc}</p>
              </div>

              <div className="space-y-3 border-t border-slate-200 pt-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
                  <Eye className="h-5 w-5 text-amber-600" />
                </div>
                <h4 className="font-display text-base font-semibold text-slate-900">{visionTitle}</h4>
                <p className="text-sm leading-relaxed text-slate-500">{visionDesc}</p>
              </div>
            </div>

            <div className="pt-2">
              <Link to="/about">
                <span className="group inline-flex cursor-pointer items-center gap-2 font-semibold text-proqblue transition-all hover:gap-3">
                  <span>En savoir plus sur nous</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
