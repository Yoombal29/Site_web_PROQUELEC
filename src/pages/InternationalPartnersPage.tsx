import { ArrowRight, Building2, Globe2, GraduationCap, Handshake, MapPin, Network, ShieldCheck } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { SEO } from '@/components/SEO';

const cooperationAxes = [
  {
    number: '01',
    title: 'Réseaux institutionnels internationaux',
    titleEn: 'International institutional networks',
    description:
      'PROQUELEC développe sa coopération mondiale à travers la FISUEL et le Groupe de Travail Afrique (GTA). Ces réseaux facilitent le partage des expériences, la mutualisation des connaissances et l’harmonisation des pratiques de contrôle des installations électriques.',
    descriptionEn:
      'PROQUELEC develops its global cooperation through FISUEL and the African Working Group (GTA), sharing experience and harmonizing electrical installation control practices.',
  },
  {
    number: '02',
    title: 'Coopération technique avec la France',
    titleEn: 'Technical cooperation with France',
    description:
      'En 2015, PROQUELEC signe trois conventions avec PROMOTELEC, Électriciens Sans Frontières et Megger. Deux agents suivent des formations sur le diagnostic électrique, le photovoltaïque et les équipements de mesure spécialisés.',
    descriptionEn:
      'In 2015, PROQUELEC signed three agreements with PROMOTELEC, Electricians Without Borders and Megger for technical training in diagnosis, photovoltaics and measurement equipment.',
  },
  {
    number: '03',
    title: 'Coopération sous-régionale africaine',
    titleEn: 'Sub-regional African cooperation',
    description:
      'Les relations sud-sud avec les structures africaines du GTA favorisent l’échange concret sur la conformité des installations, la réglementation nationale et la formation des artisans électriciens.',
    descriptionEn:
      'South-South relations with African GTA structures promote practical exchanges on installation conformity, national regulation and electrician training.',
  },
  {
    number: '04',
    title: 'Projets multilatéraux',
    titleEn: 'Multilateral projects',
    description:
      'PROQUELEC participe à des projets de développement, notamment l’électrification sûre et efficace des zones périurbaines avec la Banque Mondiale, Legrand et Schneider Electric.',
    descriptionEn:
      'PROQUELEC participates in development projects, including safe and efficient peri-urban electrification with the World Bank, Legrand and Schneider Electric.',
  },
] as const;

const partners = [
  { name: 'FISUEL', country: 'France', detail: 'Fédération internationale pour la sécurité des usagers de l’électricité' },
  { name: 'GTA — Groupe de Travail Afrique', country: 'Afrique', detail: '7 structures africaines membres de la FISUEL' },
  { name: 'PROMOTELEC', country: 'France', detail: 'Convention signée en juin 2015' },
  { name: 'Électriciens Sans Frontières', country: 'France', detail: 'Formation photovoltaïque en juillet 2015' },
  { name: 'Megger', country: 'France', detail: 'Formation et donation de multimètres en juillet 2015' },
  { name: 'LBTP-SECUREL', country: 'Côte d’Ivoire', detail: 'Structure de contrôle et de vérification' },
  { name: 'SBEE / CONTRELEC', country: 'Bénin', detail: 'Coopération sous-régionale africaine' },
  { name: 'ARSEL / TECHNOLOGIE ZENTRUM', country: 'Cameroun', detail: 'Régulation et expertise technique' },
  { name: 'CONSUELEC', country: 'Gabon', detail: 'Contrôle des installations électriques' },
  { name: 'SIEIN', country: 'Niger', detail: 'Sécurité des installations électriques' },
  { name: 'Banque Mondiale', country: 'International', detail: 'Appui aux projets multilatéraux' },
  { name: 'Legrand', country: 'France', detail: 'Partenaire de l’électrification sûre' },
  { name: 'Schneider Electric', country: 'France', detail: 'Partenaire de l’électrification sûre' },
] as const;

const keyFigures = [
  { value: '15+', label: 'Partenaires internationaux', labelEn: 'International partners' },
  { value: '4', label: 'Axes de coopération', labelEn: 'Cooperation axes' },
  { value: '7', label: 'Pays africains', labelEn: 'African countries' },
  { value: '8', label: 'Formations jointes en 2015', labelEn: 'Joint trainings in 2015' },
] as const;

export function InternationalPartnersContent() {
  return (
    <section className="w-full space-y-12 md:space-y-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700">
          <Globe2 className="h-4 w-4" />
          Coopération internationale · International cooperation
        </div>
        <h2 className="mt-6 text-3xl md:text-5xl font-black tracking-tight text-slate-950">
          Nos partenaires internationaux
        </h2>
        <p className="mt-5 text-lg leading-8 text-slate-600">
          PROQUELEC développe depuis plus d’une décennie une stratégie structurée de coopération internationale
          pour promouvoir la sécurité électrique et la qualité des installations.
        </p>
        <p className="mt-3 text-base leading-7 text-slate-500">
          PROQUELEC has built a long-term international cooperation strategy to promote electrical safety and
          the quality of interior electrical installations.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {keyFigures.map((figure) => (
          <div key={figure.value} className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
            <p className="text-3xl font-black text-blue-700">{figure.value}</p>
            <p className="mt-2 text-sm font-bold text-slate-800">{figure.label}</p>
            <p className="mt-1 text-xs text-slate-500">{figure.labelEn}</p>
          </div>
        ))}
      </div>

      <div>
        <div className="mb-8 text-center">
          <h3 className="text-2xl md:text-3xl font-black text-slate-950">Quatre axes de coopération</h3>
          <p className="mt-2 text-slate-500">Four cooperation axes</p>
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          {cooperationAxes.map((axis) => (
            <article key={axis.number} className="rounded-3xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-700 text-sm font-black text-white">
                  {axis.number}
                </span>
                <div>
                  <h4 className="text-xl font-black text-slate-950">{axis.title}</h4>
                  <p className="text-sm font-semibold text-blue-700">{axis.titleEn}</p>
                  <p className="mt-4 leading-7 text-slate-600">{axis.description}</p>
                  <p className="mt-3 text-sm leading-6 text-slate-500">{axis.descriptionEn}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-8 text-center">
          <h3 className="text-2xl md:text-3xl font-black text-slate-950">Partenaires clés</h3>
          <p className="mt-2 text-slate-500">Key partners</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {partners.map((partner) => (
            <article key={partner.name} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <Handshake className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-black text-slate-950">{partner.name}</h4>
                  <p className="text-xs font-bold uppercase tracking-wide text-blue-700">{partner.country}</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-600">{partner.detail}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <article className="rounded-3xl bg-slate-950 p-6 md:p-8 text-white">
          <Network className="h-8 w-8 text-blue-400" />
          <h3 className="mt-5 text-xl font-black">GTA — 7 structures africaines</h3>
          <p className="mt-3 leading-7 text-slate-300">
            LBTP-SECUREL, ARSEL, TECHNOLOGIE ZENTRUM, CONSUELEC, CONTRELEC, PROQUELEC et SIEIN.
          </p>
        </article>
        <article className="rounded-3xl bg-blue-700 p-6 md:p-8 text-white">
          <GraduationCap className="h-8 w-8 text-blue-100" />
          <h3 className="mt-5 text-xl font-black">Formations 2015</h3>
          <p className="mt-3 leading-7 text-blue-50">
            Diagnostic électrique, systèmes photovoltaïques et utilisation d’équipements de mesure spécialisés.
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 md:p-8">
          <MapPin className="h-8 w-8 text-blue-700" />
          <h3 className="mt-5 text-xl font-black text-slate-950">Réseau africain et mondial</h3>
          <p className="mt-3 leading-7 text-slate-600">
            France, Sénégal, Côte d’Ivoire, Bénin, Cameroun, Gabon, Niger et partenaires internationaux.
          </p>
        </article>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 md:p-8">
          <Building2 className="h-7 w-7 text-blue-700" />
          <h3 className="mt-4 text-xl font-black text-slate-950">Informations légales</h3>
          <p className="mt-3 leading-7 text-slate-600">
            PROQUELEC — 12, rue Saint-Michel — BP 32037 Dakar — Sénégal
          </p>
          <p className="mt-2 text-sm text-slate-500">Bilingual information · FR / EN</p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 md:p-8">
          <ShieldCheck className="h-7 w-7 text-blue-700" />
          <h3 className="mt-4 text-xl font-black text-slate-950">Rapport annuel 2015</h3>
          <p className="mt-3 leading-7 text-slate-600">
            Consultez les ressources PROQUELEC pour retrouver les documents associés au rapport annuel 2015.
          </p>
          <a
            href="/documents"
            className="mt-5 inline-flex items-center gap-2 font-black text-blue-700 hover:text-blue-900"
          >
            Voir les documents <ArrowRight className="h-4 w-4" />
          </a>
        </article>
      </div>
    </section>
  );
}

export default function InternationalPartnersPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <SEO
        title="Nos partenaires internationaux - PROQUELEC"
        description="Découvrez les partenaires internationaux, les axes de coopération et les projets de PROQUELEC."
      />
      <Header solid />
      <main className="flex-grow pt-28 pb-16">
        <div className="container mx-auto max-w-7xl px-4">
          <InternationalPartnersContent />
        </div>
      </main>
      <Footer />
    </div>
  );
}
