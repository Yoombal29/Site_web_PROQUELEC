import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Globe2,
  GraduationCap,
  Handshake,
  Languages,
  Mail,
  MapPin,
  Network,
  Phone,
  ShieldCheck,
  Users,
  Zap,
} from 'lucide-react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { SEO } from '@/components/SEO';

type Language = 'fr' | 'en';
type AxisFilter = 'all' | '1' | '2' | '3' | '4';

type Partner = {
  name: string;
  country: string;
  city: string;
  axes: string[];
  type: string;
  description: string;
  descriptionEn: string;
  website?: string;
  coordinates: [number, number];
};

const AXIS_COLORS: Record<string, string> = {
  '1': '#10b981',
  '2': '#3b82f6',
  '3': '#f59e0b',
  '4': '#a855f7',
};

const cooperationAxes = [
  {
    number: '01',
    title: 'Réseaux institutionnels internationaux',
    titleEn: 'International institutional networks',
    description:
      'PROQUELEC participe à la dynamique mondiale de la FISUEL et au Groupe de Travail Afrique. Ces réseaux favorisent les échanges d’expérience, la mutualisation des connaissances et l’harmonisation des pratiques de contrôle des installations électriques.',
    descriptionEn:
      'PROQUELEC contributes to FISUEL’s global network and the African Working Group, fostering experience-sharing, knowledge pooling and harmonized electrical installation control practices.',
    highlights: ['FISUEL', 'GTA-FISUEL', 'Séoul 2015', 'Dakar 2014'],
  },
  {
    number: '02',
    title: 'Coopération technique avec la France',
    titleEn: 'Technical cooperation with France',
    description:
      'En 2015, trois conventions ont été signées avec PROMOTELEC, Électriciens Sans Frontières et Megger. Deux agents de PROQUELEC ont suivi des formations sur le diagnostic électrique, le photovoltaïque et les équipements de mesure.',
    descriptionEn:
      'In 2015, three agreements were signed with PROMOTELEC, Electriciens Sans Frontières and Megger, enabling two PROQUELEC agents to train in electrical diagnosis, photovoltaics and measurement equipment.',
    highlights: ['PROMOTELEC', 'Électriciens Sans Frontières', 'Megger', '3 formations'],
  },
  {
    number: '03',
    title: 'Coopération sous-régionale africaine',
    titleEn: 'Sub-regional African cooperation',
    description:
      'PROQUELEC échange avec les structures africaines du GTA sur le contrôle de conformité, la réglementation nationale et la formation des artisans. Les rencontres de 2015 ont réuni Abidjan, Dakar et Yaoundé.',
    descriptionEn:
      'PROQUELEC exchanges with African GTA structures on conformity control, national regulation and artisan training. The 2015 meetings connected Abidjan, Dakar and Yaoundé.',
    highlights: ['7 structures GTA', 'Abidjan', 'Dakar', 'Yaoundé'],
  },
  {
    number: '04',
    title: 'Projets multilatéraux',
    titleEn: 'Multilateral projects',
    description:
      'Le projet ESEZP réunit PROQUELEC, Senelec, la Banque Mondiale, Legrand, Schneider Electric et des partenaires techniques pour une électrification sûre et efficace des zones périurbaines.',
    descriptionEn:
      'The ESEZP project brings together PROQUELEC, Senelec, the World Bank, Legrand, Schneider Electric and technical partners for safe and efficient peri-urban electrification.',
    highlights: ['ESEZP', 'Banque Mondiale', 'Legrand', 'Schneider Electric'],
  },
] as const;

const partners: Partner[] = [
  {
    name: 'PROQUELEC',
    country: 'Sénégal',
    city: 'Dakar',
    axes: ['1', '2', '3', '4'],
    type: 'Siège',
    description:
      'Siège de PROQUELEC, point de convergence des quatre axes de coopération internationale.',
    descriptionEn:
      'PROQUELEC headquarters and convergence point for all four international cooperation axes.',
    coordinates: [14.7167, -17.4677],
  },
  {
    name: 'FISUEL',
    country: 'France',
    city: 'Paris',
    axes: ['1'],
    type: 'Fédération internationale',
    description:
      'Instance internationale de référence pour la sécurité des usagers de l’électricité. PROQUELEC y représente le Sénégal.',
    descriptionEn:
      'International reference body for electrical user safety. PROQUELEC represents Senegal within the federation.',
    website: 'https://www.fisuel.org',
    coordinates: [48.8566, 2.3522],
  },
  {
    name: 'GTA-FISUEL',
    country: 'Afrique',
    city: 'Réseau continental',
    axes: ['1', '3'],
    type: 'Réseau institutionnel',
    description:
      'Groupe de Travail Afrique réunissant sept structures nationales pour mutualiser les pratiques de contrôle électrique.',
    descriptionEn:
      'African Working Group bringing together seven national structures to pool electrical control practices.',
    coordinates: [14.7167, -17.4677],
  },
  {
    name: 'PROMOTELEC',
    country: 'France',
    city: 'Puteaux',
    axes: ['2'],
    type: 'Association technique',
    description:
      'Convention du 16 juin 2015. Formation au diagnostic et à la mise en sécurité des installations existantes.',
    descriptionEn:
      'Agreement signed on June 16, 2015. Training in diagnosis and safety upgrading of existing installations.',
    website: 'https://www.promotelec.com',
    coordinates: [48.8847, 2.2389],
  },
  {
    name: 'Électriciens Sans Frontières',
    country: 'France',
    city: 'Lyon / Grenoble',
    axes: ['2'],
    type: 'ONG internationale',
    description:
      'Convention du 13 juillet 2015. Formation au dimensionnement et à la maintenance des systèmes photovoltaïques.',
    descriptionEn:
      'Agreement signed on July 13, 2015. Training in sizing and maintenance of photovoltaic systems.',
    website: 'https://www.electriciens-sans-frontieres.org',
    coordinates: [45.764, 4.8357],
  },
  {
    name: 'Megger',
    country: 'France',
    city: 'Strasbourg',
    axes: ['2'],
    type: 'Test & mesure',
    description:
      'Formation pratique sur GEOLUX 660-1 et don de 12 multimètres M5097 pour le projet ESEZP.',
    descriptionEn:
      'Practical GEOLUX 660-1 training and donation of 12 M5097 multimeters for the ESEZP project.',
    website: 'https://www.megger.com',
    coordinates: [48.5734, 7.7521],
  },
  {
    name: 'SBEE',
    country: 'Bénin',
    city: 'Porto-Novo / Cotonou',
    axes: ['1', '3'],
    type: 'Opérateur national',
    description:
      'Visite de travail du 16 au 20 novembre 2015 pour étudier le contrôle béninois des installations électriques.',
    descriptionEn:
      'Working visit from November 16 to 20, 2015 to study Benin’s electrical installation control system.',
    coordinates: [6.3703, 2.3912],
  },
  {
    name: 'CONTRELEC',
    country: 'Bénin',
    city: 'Cotonou',
    axes: ['1', '3'],
    type: 'Agence de contrôle',
    description:
      'Partenaire naturel de PROQUELEC au Bénin dans le cadre de la FISUEL et du GTA.',
    descriptionEn:
      'PROQUELEC’s natural partner in Benin within FISUEL and the GTA.',
    coordinates: [6.3654, 2.4183],
  },
  {
    name: 'CIE',
    country: 'Côte d’Ivoire',
    city: 'Abidjan',
    axes: ['1', '3'],
    type: 'Opérateur électrique',
    description:
      'Partenaire opérationnel pour le projet pilote d’électrification des bidonvilles et le benchmarking ESEZP.',
    descriptionEn:
      'Operational partner for the pilot slum electrification project and ESEZP benchmarking.',
    coordinates: [5.3600, -4.0083],
  },
  {
    name: 'LBTP-SECUREL',
    country: 'Côte d’Ivoire',
    city: 'Abidjan',
    axes: ['1', '3'],
    type: 'Laboratoire public',
    description:
      'Laboratoire public spécialisé dans le contrôle de conformité et la sécurité des installations électriques.',
    descriptionEn:
      'Public laboratory specialized in conformity control and electrical installation safety.',
    coordinates: [5.3437, -4.0143],
  },
  {
    name: 'ARSEL',
    country: 'Cameroun',
    city: 'Yaoundé',
    axes: ['1', '3'],
    type: 'Agence de régulation',
    description:
      'Agence camerounaise de régulation du secteur électrique, co-organisatrice de la table ronde GTA de 2015.',
    descriptionEn:
      'Cameroonian electricity sector regulatory agency and co-organizer of the 2015 GTA round table.',
    website: 'https://www.arsel-cm.org',
    coordinates: [3.848, 11.5021],
  },
  {
    name: 'TECHNOZ',
    country: 'Cameroun',
    city: 'Douala',
    axes: ['1', '3'],
    type: 'Contrôle électrique',
    description:
      'Société de contrôle de conformité des installations électriques, membre du GTA-FISUEL.',
    descriptionEn:
      'Electrical installation conformity control company and GTA-FISUEL member.',
    coordinates: [4.0511, 9.7679],
  },
  {
    name: 'CONSUELEC',
    country: 'Gabon',
    city: 'Libreville',
    axes: ['1', '3'],
    type: 'Commission de sécurité',
    description:
      'Structure gabonaise chargée de la sécurité et de la conformité des installations électriques intérieures.',
    descriptionEn:
      'Gabonese structure responsible for interior electrical installation safety and conformity.',
    coordinates: [0.4162, 9.4673],
  },
  {
    name: 'SIEIN',
    country: 'Niger',
    city: 'Niamey',
    axes: ['1', '3'],
    type: 'Structure nationale',
    description:
      'Membre nigérien du Groupe de Travail Afrique, actif dans le partage des bonnes pratiques.',
    descriptionEn:
      'Nigerien member of the African Working Group, active in sharing good practices.',
    coordinates: [13.5116, 2.1254],
  },
  {
    name: 'Legrand',
    country: 'France',
    city: 'Limoges / Dakar',
    axes: ['4'],
    type: 'Infrastructures électriques',
    description:
      'Partenaire stratégique du projet ESEZP et co-organisateur de formations pour les artisans.',
    descriptionEn:
      'Strategic ESEZP partner and co-organizer of artisan training.',
    website: 'https://www.legrandgroup.com',
    coordinates: [45.8336, 1.2611],
  },
  {
    name: 'Schneider Electric',
    country: 'France',
    city: 'Rueil-Malmaison',
    axes: ['4'],
    type: 'Énergie & automatisation',
    description:
      'Partenaire historique pour les formations des artisans électriques, notamment à Parcelles Assainies et Mbour.',
    descriptionEn:
      'Historic partner for electrician training, notably in Parcelles Assainies and Mbour.',
    website: 'https://www.se.com',
    coordinates: [48.8823, 2.1766],
  },
  {
    name: 'Banque Mondiale',
    country: 'États-Unis',
    city: 'Washington D.C.',
    axes: ['4'],
    type: 'Institution financière',
    description:
      'Appui à la conception et à la mise en œuvre du projet ESEZP autour de la sécurité électrique.',
    descriptionEn:
      'Support for the design and implementation of ESEZP around electrical safety.',
    website: 'https://www.worldbank.org',
    coordinates: [38.9072, -77.0369],
  },
  {
    name: 'KESCO',
    country: 'Corée du Sud',
    city: 'Séoul',
    axes: ['1', '4'],
    type: 'Sécurité électrique publique',
    description:
      'Hôte de l’Assemblée générale FISUEL 2015 à Séoul et partenaire de haut niveau pour les pratiques internationales.',
    descriptionEn:
      'Host of the 2015 FISUEL General Assembly in Seoul and a high-level partner for international practices.',
    coordinates: [37.5665, 126.978],
  },
];

const keyFigures = [
  { value: '15+', label: 'Partenaires internationaux', labelEn: 'International partners' },
  { value: '4', label: 'Continents couverts', labelEn: 'Continents covered' },
  { value: '7', label: 'Pays africains', labelEn: 'African countries' },
  { value: '8', label: 'Formations conjointes', labelEn: 'Joint trainings (2015)' },
] as const;

const locationData = [
  { city: 'Paris / Puteaux', country: 'France', partners: 'FISUEL, PROMOTELEC', axes: ['1', '2'] },
  { city: 'Strasbourg', country: 'France', partners: 'Megger', axes: ['2'] },
  { city: 'Lyon / Grenoble', country: 'France', partners: 'Legrand, Schneider Electric, ESF', axes: ['2', '4'] },
  { city: 'Séoul', country: 'Corée du Sud', partners: 'FISUEL, KESCO', axes: ['1', '4'] },
  { city: 'Dakar', country: 'Sénégal', partners: 'PROQUELEC', axes: ['1', '2', '3', '4'] },
  { city: 'Porto-Novo / Cotonou', country: 'Bénin', partners: 'SBEE, CONTRELEC', axes: ['1', '3'] },
  { city: 'Abidjan', country: 'Côte d’Ivoire', partners: 'CIE, LBTP-SECUREL', axes: ['1', '3'] },
  { city: 'Douala / Yaoundé', country: 'Cameroun', partners: 'ARSEL, TECHNOZ', axes: ['1', '3'] },
  { city: 'Libreville', country: 'Gabon', partners: 'CONSUELEC', axes: ['1', '3'] },
  { city: 'Niamey', country: 'Niger', partners: 'SIEIN', axes: ['1', '3'] },
  { city: 'Washington D.C.', country: 'États-Unis', partners: 'Banque Mondiale', axes: ['4'] },
] as const;

function getMarkerIcon(axis: string) {
  return L.divIcon({
    className: 'partner-marker',
    html: `<span style="display:block;width:18px;height:18px;border-radius:999px;background:${AXIS_COLORS[axis]};border:3px solid white;box-shadow:0 4px 16px rgba(15,23,42,.35)"></span>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function PartnerMap({ language, filter }: { language: Language; filter: AxisFilter }) {
  const visiblePartners = useMemo(
    () => partners.filter((partner) => filter === 'all' || partner.axes.includes(filter)),
    [filter],
  );

  return (
    <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_24px_70px_-30px_rgba(15,23,42,.35)]">
      <MapContainer
        center={[20, 10]}
        zoom={2}
        minZoom={2}
        maxZoom={6}
        scrollWheelZoom={false}
        className="h-[420px] md:h-[540px] w-full"
      >
        <TileLayer
          attribution="&copy; OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {visiblePartners.map((partner) => (
          <Marker
            key={partner.name}
            position={partner.coordinates}
            icon={getMarkerIcon(partner.axes[0])}
          >
            <Popup>
              <div className="min-w-[210px]">
                <p className="font-black text-slate-950">{partner.name}</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-wide text-blue-700">
                  {partner.city} · {partner.country}
                </p>
                <p className="mt-2 text-sm leading-5 text-slate-600">
                  {language === 'fr' ? partner.description : partner.descriptionEn}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export function InternationalPartnersContent() {
  const [language, setLanguage] = useState<Language>('fr');
  const [axisFilter, setAxisFilter] = useState<AxisFilter>('all');

  const filteredPartners = useMemo(
    () => partners.filter((partner) => axisFilter === 'all' || partner.axes.includes(axisFilter)),
    [axisFilter],
  );

  return (
    <section className="relative z-10 w-full pt-24 space-y-16 md:space-y-24 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="relative overflow-hidden rounded-[2.5rem] bg-slate-950 px-6 py-14 md:px-12 md:py-20 text-white shadow-[0_30px_90px_-35px_rgba(15,23,42,.7)]">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, #2563eb 0, transparent 35%), radial-gradient(circle at 85% 70%, #f59e0b 0, transparent 30%)' }} />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.035)_1px,transparent_1px)] bg-[size:34px_34px]" />
        <div className="relative z-10 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-blue-300">
              <Globe2 className="h-4 w-4" />
              {language === 'fr' ? 'Réseau mondial pour la sécurité électrique' : 'Global network for electrical safety'}
            </div>
            <h2 className="mt-7 text-4xl md:text-6xl font-black tracking-tight">
              {language === 'fr' ? 'Nos partenaires internationaux' : 'Our international partners'}
            </h2>
            <p className="mt-6 max-w-3xl text-lg md:text-xl leading-8 text-slate-300">
              {language === 'fr'
                ? 'Une coopération structurée au service de la sécurité électrique, du transfert de compétences et de la qualité des installations.'
                : 'A structured cooperation serving electrical safety, skills transfer and installation quality.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLanguage(language === 'fr' ? 'en' : 'fr')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-black text-white transition hover:bg-white/15"
          >
            <Languages className="h-4 w-4" />
            {language === 'fr' ? 'English' : 'Français'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {keyFigures.map((figure) => (
          <div key={figure.value} className="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-[0_18px_50px_-30px_rgba(15,23,42,.45)]">
            <p className="text-4xl font-black text-blue-700">{figure.value}</p>
            <p className="mt-3 text-sm font-black text-slate-900">{language === 'fr' ? figure.label : figure.labelEn}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-700">
            {language === 'fr' ? 'Introduction institutionnelle' : 'Institutional introduction'}
          </p>
          <h3 className="mt-4 text-3xl md:text-4xl font-black tracking-tight text-slate-950">
            {language === 'fr' ? 'Un village global sans accident électrique' : 'A global village without electrical accidents'}
          </h3>
          <div className="mt-6 space-y-5 text-base leading-8 text-slate-600">
            <p>
              {language === 'fr'
                ? 'PROQUELEC déploie depuis plus d’une décennie une stratégie de coopération internationale structurée. Membre actif de la FISUEL depuis sa création, l’association a accueilli à Dakar en mai 2014 l’Assemblée générale de cette fédération mondiale.'
                : 'PROQUELEC has deployed a structured international cooperation strategy for more than a decade. As an active FISUEL member since its creation, the association hosted the federation’s General Assembly in Dakar in May 2014.'}
            </p>
            <p>
              {language === 'fr'
                ? 'Cette stratégie articule quatre axes complémentaires : réseaux institutionnels, coopération technique avec la France, coopération africaine sud-sud et projets multilatéraux.'
                : 'This strategy combines four complementary axes: institutional networks, technical cooperation with France, South-South African cooperation and multilateral projects.'}
            </p>
          </div>
        </div>
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-blue-700 via-blue-800 to-slate-950 p-8 md:p-10 text-white shadow-[0_24px_70px_-30px_rgba(37,99,235,.65)]">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-400/20 blur-3xl" />
          <ShieldCheck className="h-10 w-10 text-blue-300" />
          <p className="mt-6 text-xl md:text-2xl font-black leading-9">
            « {language === 'fr'
              ? 'Un réseau international d’experts partageant une vision commune : un village global sans accident électrique.'
              : 'An international network of experts sharing one vision: a global village without electrical accidents.'} »
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {['FISUEL', 'GTA', 'ESEZP', 'FR / EN'].map((item) => (
              <span key={item} className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold">
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-700">
              {language === 'fr' ? 'Notre stratégie' : 'Our strategy'}
            </p>
            <h3 className="mt-3 text-3xl md:text-4xl font-black text-slate-950">
              {language === 'fr' ? 'Quatre axes de coopération' : 'Four cooperation axes'}
            </h3>
          </div>
          <p className="max-w-xl text-sm leading-6 text-slate-500">
            {language === 'fr'
              ? 'Une architecture de partenariat pensée pour transférer les compétences, mutualiser les connaissances et positionner le Sénégal comme pays pilote.'
              : 'A partnership architecture designed to transfer skills, pool knowledge and position Senegal as a pilot country.'}
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-5">
          {cooperationAxes.map((axis) => (
            <article key={axis.number} className="group rounded-[2rem] border border-slate-200 bg-white p-7 md:p-8 shadow-[0_18px_50px_-30px_rgba(15,23,42,.45)] transition hover:-translate-y-1 hover:border-blue-300">
              <div className="flex items-start gap-5">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-950 text-sm font-black text-white">
                  {axis.number}
                </span>
                <div>
                  <h4 className="text-xl font-black text-slate-950">{language === 'fr' ? axis.title : axis.titleEn}</h4>
                  <p className="mt-4 leading-7 text-slate-600">{language === 'fr' ? axis.description : axis.descriptionEn}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {axis.highlights.map((highlight) => (
                      <span key={highlight} className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                        {highlight}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[2.5rem] bg-slate-950 p-6 md:p-10 text-white">
        <div className="relative z-10 mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-300">
              {language === 'fr' ? 'Carte interactive' : 'Interactive map'}
            </p>
            <h3 className="mt-3 text-3xl md:text-4xl font-black">
              {language === 'fr' ? 'Une présence mondiale' : 'A global presence'}
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {(['all', '1', '2', '3', '4'] as AxisFilter[]).map((axis) => (
              <button
                key={axis}
                type="button"
                onClick={() => setAxisFilter(axis)}
                className={`rounded-full px-4 py-2 text-xs font-black transition ${axisFilter === axis ? 'bg-white text-slate-950' : 'border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'}`}
              >
                {axis === 'all' ? (language === 'fr' ? 'Tous' : 'All') : `${language === 'fr' ? 'Axe' : 'Axis'} ${axis}`}
              </button>
            ))}
          </div>
        </div>
        <PartnerMap language={language} filter={axisFilter} />
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(AXIS_COLORS).map(([axis, color]) => (
            <div key={axis} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-xs font-bold text-slate-300">
                {language === 'fr' ? `Axe ${axis}` : `Axis ${axis}`}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {locationData.map((location) => (
            <div key={location.city} className="rounded-xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm font-black text-white">{location.city}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wide text-blue-300">{location.country}</p>
              <p className="mt-3 text-xs leading-5 text-slate-300">{location.partners}</p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-8 text-center">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-700">
            {language === 'fr' ? 'Réseau de partenaires' : 'Partner network'}
          </p>
          <h3 className="mt-3 text-3xl md:text-4xl font-black text-slate-950">
            {language === 'fr' ? 'Structures partenaires' : 'Partner structures'}
          </h3>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPartners.map((partner) => (
            <article key={partner.name} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-[0_18px_50px_-30px_rgba(15,23,42,.45)]">
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                  <Handshake className="h-6 w-6" />
                </div>
                <div className="flex flex-wrap justify-end gap-1">
                  {partner.axes.map((axis) => (
                    <span key={axis} className="rounded-full px-2 py-1 text-[10px] font-black text-white" style={{ backgroundColor: AXIS_COLORS[axis] }}>
                      {axis}
                    </span>
                  ))}
                </div>
              </div>
              <h4 className="mt-5 text-lg font-black text-slate-950">{partner.name}</h4>
              <p className="mt-1 text-xs font-black uppercase tracking-wide text-blue-700">{partner.type}</p>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {language === 'fr' ? partner.description : partner.descriptionEn}
              </p>
              <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs font-bold text-slate-500">
                <MapPin className="h-4 w-4 text-blue-700" />
                {partner.city} · {partner.country}
              </div>
              {partner.website && (
                <a
                  href={partner.website}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 text-xs font-black text-blue-700 hover:text-blue-900"
                >
                  {language === 'fr' ? 'Visiter le site' : 'Visit website'} <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </article>
          ))}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <article className="rounded-[2rem] bg-slate-950 p-7 text-white">
          <Network className="h-8 w-8 text-emerald-400" />
          <h3 className="mt-5 text-xl font-black">GTA-FISUEL</h3>
          <p className="mt-3 leading-7 text-slate-300">
            7 structures africaines : LBTP-SECUREL, ARSEL, TECHNOZ, CONSUELEC, CONTRELEC, PROQUELEC et SIEIN.
          </p>
        </article>
        <article className="rounded-[2rem] bg-blue-700 p-7 text-white">
          <GraduationCap className="h-8 w-8 text-blue-100" />
          <h3 className="mt-5 text-xl font-black">{language === 'fr' ? 'Formations 2015' : '2015 trainings'}</h3>
          <p className="mt-3 leading-7 text-blue-50">
            Diagnostic électrique, photovoltaïque et utilisation d’équipements de mesure spécialisés.
          </p>
        </article>
        <article className="rounded-[2rem] border border-slate-200 bg-white p-7">
          <CalendarDays className="h-8 w-8 text-blue-700" />
          <h3 className="mt-5 text-xl font-black text-slate-950">{language === 'fr' ? 'Rencontres 2015' : '2015 meetings'}</h3>
          <p className="mt-3 leading-7 text-slate-600">
            Abidjan, Dakar et Yaoundé : trois tables rondes du Groupe de Travail Afrique.
          </p>
        </article>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <article className="rounded-[2.5rem] border border-slate-200 bg-white p-8 md:p-10">
          <Building2 className="h-9 w-9 text-blue-700" />
          <h3 className="mt-5 text-2xl font-black text-slate-950">
            {language === 'fr' ? 'Devenir partenaire' : 'Become a partner'}
          </h3>
          <p className="mt-4 leading-7 text-slate-600">
            {language === 'fr'
              ? 'PROQUELEC recherche des partenaires partageant la vision d’un village global sans accident électrique : conventions techniques, échanges d’experts, formations, dons d’équipements ou projets de recherche appliquée.'
              : 'PROQUELEC seeks partners sharing the vision of a global village without electrical accidents: technical agreements, expert exchanges, training, equipment donations or applied research projects.'}
          </p>
          <div className="mt-6 space-y-3">
            {[
              language === 'fr' ? 'Expérience reconnue en sécurité électrique' : 'Recognized experience in electrical safety',
              language === 'fr' ? 'Engagement envers les valeurs de la FISUEL' : 'Commitment to FISUEL values',
              language === 'fr' ? 'Respect des normes internationales' : 'Respect for international standards',
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm font-bold text-slate-700">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                {item}
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-[2.5rem] bg-gradient-to-br from-slate-950 to-blue-950 p-8 md:p-10 text-white">
          <Users className="h-9 w-9 text-blue-300" />
          <h3 className="mt-5 text-2xl font-black">
            {language === 'fr' ? 'Contact partenariat' : 'Partnership contact'}
          </h3>
          <p className="mt-4 leading-7 text-slate-300">
            12, rue Saint-Michel, immeuble Coumba Castel — BP 32037 Dakar, Sénégal
          </p>
          <div className="mt-6 space-y-3">
            <a href="tel:+221338235217" className="flex items-center gap-3 text-sm font-bold text-blue-100 hover:text-white">
              <Phone className="h-4 w-4" /> +221 33 823 52 17
            </a>
            <a href="mailto:proquelec@proquelec.sn" className="flex items-center gap-3 text-sm font-bold text-blue-100 hover:text-white">
              <Mail className="h-4 w-4" /> proquelec@proquelec.sn
            </a>
            <a href="https://www.proquelec.sn" target="_blank" rel="noreferrer" className="flex items-center gap-3 text-sm font-bold text-blue-100 hover:text-white">
              <Globe2 className="h-4 w-4" /> www.proquelec.sn
            </a>
          </div>
          <a
            href="/partenariat-international"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-blue-50"
          >
            {language === 'fr' ? 'Proposer un partenariat' : 'Propose a partnership'}
            <ArrowRight className="h-4 w-4" />
          </a>
        </article>
      </div>

      <div className="rounded-[2.5rem] border border-blue-100 bg-blue-50 p-8 md:p-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <Zap className="h-8 w-8 shrink-0 text-blue-700" />
            <div>
              <h3 className="text-xl font-black text-slate-950">
                {language === 'fr' ? 'Avec PROQUELEC, faites bon ménage avec l’électricité' : 'With PROQUELEC, live in harmony with electricity'}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {language === 'fr'
                  ? 'Sécurité, qualité, formation et coopération internationale au service de tous.'
                  : 'Safety, quality, training and international cooperation for everyone.'}
              </p>
            </div>
          </div>
          <a
            href="/documents"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-black text-white hover:bg-blue-800"
          >
            {language === 'fr' ? 'Consulter les documents' : 'View documents'}
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}

export default function InternationalPartnersPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <SEO
        title="Nos partenaires internationaux - PROQUELEC"
        description="Découvrez le réseau international de PROQUELEC, ses quatre axes de coopération et ses partenaires institutionnels."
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
