import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  GraduationCap,
  MapPin,
  Printer,
  Search,
  ShieldCheck,
  Sparkles,
  WifiOff,
  type LucideIcon,
} from 'lucide-react';

type ToolId =
  | 'assistant'
  | 'diagnostic'
  | 'library'
  | 'compare'
  | 'formation'
  | 'offline'
  | 'sheet'
  | 'timeline';

type ToolDefinition = {
  id: ToolId;
  label: string;
  icon: LucideIcon;
};

const tools: ToolDefinition[] = [
  { id: 'assistant', label: 'Assistant de parcours', icon: Sparkles },
  { id: 'diagnostic', label: 'Pré-diagnostic 20 points', icon: ClipboardCheck },
  { id: 'library', label: 'Bibliothèque intelligente', icon: Search },
  { id: 'compare', label: 'NS 01-001 / NF C 15-100', icon: ShieldCheck },
  { id: 'formation', label: 'Trouver une formation', icon: GraduationCap },
  { id: 'offline', label: 'Mode terrain hors ligne', icon: WifiOff },
  { id: 'sheet', label: 'Fiche PDF personnalisée', icon: Download },
  { id: 'timeline', label: 'Évolutions réglementaires', icon: CalendarDays },
];

const diagnosticPoints = [
  'Tableau électrique accessible et fermé',
  'Dispositif différentiel 30 mA présent',
  'Prise de terre vérifiée',
  'Disjoncteur général identifié',
  'Protection contre les surtensions',
  'Circuits protégés par des disjoncteurs adaptés',
  'Aucune prise ne chauffe',
  'Aucune odeur de brûlé',
  'Câbles visibles sans dommage',
  'Multiprises sans cascade',
  'Prises proches de l’eau protégées',
  'Liaison équipotentielle présente',
  'Canalisations enterrées protégées',
  'Volumes des locaux humides respectés',
  'Appareils puissants sur circuits adaptés',
  'Pas de fils dénudés ou raccordements provisoires',
  'Étiquetage des circuits lisible',
  'Pas de traces de carbone ou échauffement',
  'Mise hors tension possible rapidement',
  'Dernière vérification professionnelle documentée',
] as const;

const documents = [
  { title: 'Mémento NS 01-001', category: 'Professionnels', level: 'Technique', norm: 'NS 01-001', description: 'Principes, définitions et points essentiels de la norme.' },
  { title: 'Guide des installations de marchés', category: 'Professionnels', level: 'Avancé', norm: 'NS 01-001', description: 'Sécurité et conformité des installations électriques des marchés.' },
  { title: 'Guide des ménages à faible revenu', category: 'Grand public', level: 'Simple', norm: 'NS 01-001', description: 'Solutions électriques sûres adaptées aux contraintes budgétaires.' },
  { title: 'Feuillet prise de terre', category: 'Syndics', level: 'Pratique', norm: 'NS 01-001', description: 'Référence rapide pour vérifier la prise de terre.' },
  { title: 'Guide des locaux humides', category: 'Professionnels', level: 'Technique', norm: 'NS 01-001', description: 'Règles pour les salles d’eau, ERP et emplacements spécifiques.' },
  { title: 'Électricité chez vous', category: 'Grand public', level: 'Simple', norm: 'Sécurité', description: 'Principes essentiels pour une installation électrique sûre.' },
] as const;

const comparisonRows = [
  ['Champ d’application', 'Installations intérieures au Sénégal', 'Installations basse tension, cadre international'],
  ['Organisation', 'Norme sénégalaise NS 01-001', 'Norme française NF C 15-100'],
  ['Protection', 'Différentiel, surintensité, surtension', 'Différentiel, surintensité, surtension'],
  ['Mise à la terre', 'Références nationales et pratiques locales', 'Règles de liaison équipotentielle'],
  ['Usage', 'Référence pour le contrôle au Sénégal', 'Référence technique internationale'],
] as const;

const formationOptions = [
  { delegation: 'DRCO', module: 'Sécurité & réglementation', level: 'Découverte', place: 'Kaolack' },
  { delegation: 'DRCE', module: 'Compétences techniques de base', level: 'Intermédiaire', place: 'Tambacounda' },
  { delegation: 'DRN', module: 'Protection & maintenance', level: 'Avancé', place: 'Saint-Louis' },
  { delegation: 'DRS', module: 'Innovations & nouvelles technologies', level: 'Intermédiaire', place: 'Ziguinchor' },
] as const;

const timeline = [
  { year: '1995', title: 'Création de PROQUELEC', description: 'Établissement de l’association à Dakar.' },
  { year: '2005', title: 'Programme national gratuit', description: 'Lancement de la formation des artisans-électriciens.' },
  { year: '2014', title: 'Agrément ONFP', description: 'Reconnaissance institutionnelle dans la formation professionnelle.' },
  { year: '2015', title: 'Déploiement national', description: 'Renforcement des formations et des partenariats techniques.' },
  { year: '2024', title: 'Plus de 10 000 formations', description: 'Programme cumulé sur plus de 33 localités.' },
] as const;

function downloadTextResult(text: string, fileName: string) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function ResultActions({
  resultText,
  fileName,
  link,
  linkLabel,
}: {
  resultText: string;
  fileName: string;
  link?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mt-6 flex flex-wrap gap-3 print:hidden">
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-black text-slate-700 hover:border-blue-400 hover:text-blue-700"
      >
        <Printer className="h-4 w-4" /> Imprimer
      </button>
      <button
        type="button"
        onClick={() => downloadTextResult(resultText, fileName)}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-black text-slate-700 hover:border-blue-400 hover:text-blue-700"
      >
        <Download className="h-4 w-4" /> Télécharger
      </button>
      {link && (
        <Link
          to={link}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-black text-white hover:bg-blue-800"
        >
          {linkLabel || 'Voir la page'}
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

function AssistantTool() {
  const [profile, setProfile] = useState('ménage');
  const [need, setNeed] = useState('sécurité');

  const recommendation = useMemo(() => {
    if (need === 'formation') {
      return {
        text: 'Consultez la rubrique Formation puis utilisez le filtre par délégation.',
        label: 'Voir la rubrique Formation',
        target: '/about#formation',
      };
    }
    if (need === 'document') {
      return {
        text: 'Ouvrez la bibliothèque documentaire et filtrez par profil ou niveau technique.',
        label: 'Voir les documents',
        target: '/documents',
      };
    }
    if (need === 'partenariat') {
      return {
        text: 'Utilisez la page Proposer un partenariat pour transmettre votre projet.',
        label: 'Proposer un partenariat',
        target: '/partenariat-international',
      };
    }
    if (profile === 'professionnel') {
      return {
        text: 'Commencez par le pré-diagnostic, puis consultez les outils professionnels et les modules d’habilitation.',
        label: 'Voir les outils experts',
        target: '/expert-lab',
      };
    }
    if (profile === 'syndic') {
      return {
        text: 'Consultez les feuillets techniques pour syndics et gérants.',
        label: 'Voir les ressources',
        target: '/documents',
      };
    }
    if (profile === 'enseignant') {
      return {
        text: 'Consultez les ressources pédagogiques adaptées aux enseignants et élèves.',
        label: 'Voir les ressources pédagogiques',
        target: '/documents',
      };
    }
    return {
      text: 'Consultez les fiches grand public et utilisez le pré-diagnostic sécurité.',
      label: 'Voir les informations',
      target: '/about#information',
    };
  }, [need, profile]);

  return (
    <div className="grid lg:grid-cols-[1fr_1fr] gap-6">
      <div className="space-y-5">
        <label className="block text-sm font-black text-slate-700">
          Je suis
          <select value={profile} onChange={(event) => setProfile(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm">
            <option value="ménage">Un ménage ou particulier</option>
            <option value="professionnel">Un professionnel électrique</option>
            <option value="syndic">Un syndic ou gérant</option>
            <option value="enseignant">Un enseignant ou élève</option>
            <option value="partenaire">Une organisation partenaire</option>
          </select>
        </label>
        <label className="block text-sm font-black text-slate-700">
          Je recherche
          <select value={need} onChange={(event) => setNeed(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm">
            <option value="sécurité">Une information de sécurité</option>
            <option value="formation">Une formation</option>
            <option value="document">Un document technique</option>
            <option value="partenariat">Un partenariat</option>
          </select>
        </label>
      </div>
      <div className="rounded-3xl bg-slate-950 p-7 text-white">
        <Sparkles className="h-8 w-8 text-blue-300" />
        <p className="mt-5 text-xs font-black uppercase tracking-widest text-blue-300">Recommandation</p>
        <p className="mt-3 text-lg font-black leading-8">{recommendation.text}</p>
        <ResultActions
          resultText={`Profil : ${profile}\nBesoin : ${need}\n\n${recommendation.text}`}
          fileName="orientation-proquelec.txt"
          link={recommendation.target}
          linkLabel={recommendation.label}
        />
      </div>
    </div>
  );
}

function DiagnosticTool() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const checkedCount = Object.values(checked).filter(Boolean).length;
  const score = Math.round((checkedCount / diagnosticPoints.length) * 100);
  const checkedPoints = diagnosticPoints.filter((point) => checked[point]);
  const missingPoints = diagnosticPoints.filter((point) => !checked[point]);
  const diagnosticResult = [
    'Pré-diagnostic PROQUELEC',
    `Score : ${score}%`,
    `Points vérifiés : ${checkedCount}/20`,
    '',
    'Points présents :',
    ...checkedPoints.map((point) => `- ${point}`),
    '',
    'Points à vérifier :',
    ...missingPoints.map((point) => `- ${point}`),
    '',
    'Ce pré-diagnostic ne remplace pas une inspection professionnelle.',
  ].join('\n');

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <p className="text-sm leading-6 text-slate-600">
          Cochez les points visibles dans votre installation. Ce pré-diagnostic ne remplace pas une inspection professionnelle.
        </p>
        <div className="rounded-2xl bg-slate-950 px-5 py-3 text-center text-white">
          <p className="text-2xl font-black">{score}%</p>
          <p className="text-xs text-slate-300">{checkedCount}/20 points</p>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        {diagnosticPoints.map((point, index) => (
          <label key={point} className={`cursor-pointer rounded-xl border p-4 transition ${checked[point] ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 bg-white hover:border-blue-300'}`}>
            <span className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={Boolean(checked[point])}
                onChange={(event) => setChecked((current) => ({ ...current, [point]: event.target.checked }))}
                className="mt-1 h-4 w-4"
              />
              <span className="text-sm font-bold text-slate-700">
                <span className="mr-2 text-slate-400">{index + 1}</span>{point}
              </span>
            </span>
          </label>
        ))}
      </div>
      {score < 80 && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          Plusieurs points restent à vérifier. Demandez un contrôle professionnel avant toute mise en service.
        </div>
      )}
      <ResultActions
        resultText={diagnosticResult}
        fileName="pre-diagnostic-proquelec.txt"
        link={score < 80 ? '/contact' : '/documents'}
        linkLabel={score < 80 ? 'Demander un contrôle' : 'Voir les documents'}
      />
    </div>
  );
}

function LibraryTool() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Tous');
  const filtered = useMemo(() => documents.filter((document) => {
    const matchesCategory = category === 'Tous' || document.category === category;
    const text = `${document.title} ${document.description} ${document.norm}`.toLowerCase();
    return matchesCategory && text.includes(query.toLowerCase());
  }), [category, query]);
  const libraryResult = [
    `Bibliothèque PROQUELEC — ${filtered.length} résultat(s)`,
    `Filtre : ${category}`,
    query ? `Recherche : ${query}` : '',
    '',
    ...filtered.map((document) =>
      `${document.title}\n${document.category} · ${document.level} · ${document.norm}\n${document.description}`,
    ),
  ].filter(Boolean).join('\n\n');

  return (
    <div>
      <div className="grid md:grid-cols-[1fr_220px] gap-4 mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher un guide, une norme..." className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm" />
        </div>
        <select value={category} onChange={(event) => setCategory(event.target.value)} className="rounded-xl border border-slate-200 px-4 text-sm">
          {['Tous', 'Professionnels', 'Syndics', 'Grand public'].map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {filtered.map((document) => (
          <article key={document.title} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <FileText className="h-6 w-6 text-blue-700" />
              <span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-black text-blue-700">{document.norm}</span>
            </div>
            <h4 className="mt-4 font-black text-slate-950">{document.title}</h4>
            <p className="mt-2 text-sm leading-6 text-slate-600">{document.description}</p>
            <p className="mt-4 text-xs font-bold text-slate-500">{document.category} · {document.level}</p>
          </article>
        ))}
      </div>
      <ResultActions
        resultText={libraryResult}
        fileName="bibliotheque-proquelec.txt"
        link="/documents"
        linkLabel="Voir les documents"
      />
    </div>
  );
}

function ComparisonTool() {
  const comparisonResult = [
    'Comparatif NS 01-001 / NF C 15-100',
    '',
    ...comparisonRows.map((row) => `${row[0]}:\nNS 01-001 — ${row[1]}\nNF C 15-100 — ${row[2]}`),
  ].join('\n\n');

  return (
    <div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full min-w-[720px] text-left">
          <thead className="bg-slate-950 text-white">
            <tr>
              <th className="p-4 text-xs uppercase tracking-widest">Critère</th>
              <th className="p-4 text-xs uppercase tracking-widest">NS 01-001</th>
              <th className="p-4 text-xs uppercase tracking-widest">NF C 15-100</th>
            </tr>
          </thead>
          <tbody>
            {comparisonRows.map((row) => (
              <tr key={row[0]} className="border-t border-slate-200">
                {row.map((cell) => <td key={cell} className="p-4 text-sm text-slate-700">{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ResultActions
        resultText={comparisonResult}
        fileName="comparatif-ns01-nfc15.txt"
        link="/documents"
        linkLabel="Voir les normes"
      />
    </div>
  );
}

function FormationFinder() {
  const [delegation, setDelegation] = useState('Toutes');
  const [module, setModule] = useState('Tous');
  const results = formationOptions.filter((item) =>
    (delegation === 'Toutes' || item.delegation === delegation)
    && (module === 'Tous' || item.module === module),
  );
  const formationResult = [
    `Résultats de formation — ${results.length}`,
    `Délégation : ${delegation}`,
    `Module : ${module}`,
    '',
    ...results.map((item) =>
      `${item.delegation} — ${item.module}\nNiveau : ${item.level}\nLieu : ${item.place}`,
    ),
  ].join('\n\n');

  return (
    <div>
      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <select value={delegation} onChange={(event) => setDelegation(event.target.value)} className="rounded-xl border border-slate-200 p-3 text-sm">
          {['Toutes', 'DRCO', 'DRCE', 'DRN', 'DRS'].map((item) => <option key={item}>{item}</option>)}
        </select>
        <select value={module} onChange={(event) => setModule(event.target.value)} className="rounded-xl border border-slate-200 p-3 text-sm">
          {['Tous', ...formationOptions.map((item) => item.module)].map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {results.map((item) => (
          <article key={`${item.delegation}-${item.module}`} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black text-blue-700">{item.delegation}</span>
              <span className="text-xs font-bold text-slate-500">{item.level}</span>
            </div>
            <h4 className="mt-4 font-black text-slate-950">{item.module}</h4>
            <p className="mt-3 flex items-center gap-2 text-sm text-slate-600"><MapPin className="h-4 w-4 text-blue-700" /> {item.place}</p>
          </article>
        ))}
      </div>
      <ResultActions
        resultText={formationResult}
        fileName="resultats-formations-proquelec.txt"
        link="/about#formation"
        linkLabel="Voir la rubrique Formation"
      />
    </div>
  );
}

function OfflineTool() {
  const [ready, setReady] = useState(() => localStorage.getItem('proquelec-terrain-ready') === 'true');
  const activate = () => {
    localStorage.setItem('proquelec-terrain-ready', 'true');
    localStorage.setItem('proquelec-terrain-data', JSON.stringify({
      emergency: 'En cas de danger, coupez l’alimentation et contactez les secours.',
      contact: '+221 33 848 68 55',
      email: 'proquelec@proquelec.sn',
      checklist: diagnosticPoints,
    }));
    setReady(true);
  };
  const offlineResult = [
    'Dossier terrain PROQUELEC',
    'En cas de danger, coupez l’alimentation et contactez les secours.',
    'Contact : +221 33 848 68 55',
    'E-mail : proquelec@proquelec.sn',
    '',
    'Checklist 20 points :',
    ...diagnosticPoints.map((point) => `- ${point}`),
  ].join('\n');

  return (
    <div>
      <div className="grid md:grid-cols-2 gap-5">
        <article className="rounded-3xl bg-slate-950 p-7 text-white">
          <WifiOff className="h-8 w-8 text-blue-300" />
          <h4 className="mt-5 text-xl font-black">Dossier terrain hors ligne</h4>
          <p className="mt-3 leading-7 text-slate-300">
            Enregistrez les coordonnées, la checklist essentielle et les consignes de sécurité sur cet appareil.
          </p>
          <button type="button" onClick={activate} className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-black text-white hover:bg-blue-500">
            {ready ? 'Dossier terrain prêt' : 'Activer le mode terrain'}
          </button>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-7">
          <CheckCircle2 className="h-8 w-8 text-emerald-600" />
          <h4 className="mt-5 text-xl font-black text-slate-950">Contenu enregistré</h4>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            <li>Checklist de sécurité 20 points</li>
            <li>Coordonnées PROQUELEC</li>
            <li>Consignes d’urgence</li>
            <li>Référence des délégations</li>
          </ul>
        </article>
      </div>
      <ResultActions
        resultText={offlineResult}
        fileName="dossier-terrain-proquelec.txt"
        link="/contact"
        linkLabel="Contacter PROQUELEC"
      />
    </div>
  );
}

function ProfileSheetTool() {
  const [profile, setProfile] = useState('Ménage');
  const [name, setName] = useState('');
  const sheetResult = [
    'PROQUELEC — Fiche personnalisée',
    `Profil : ${profile}`,
    name ? `Nom / Organisation : ${name}` : '',
    'Contact : proquelec@proquelec.sn — +221 33 848 68 55',
    '',
    'Conseils essentiels :',
    '- Vérifiez la mise à la terre et les protections.',
    '- Évitez les raccordements provisoires.',
    '- Demandez un contrôle professionnel en cas de doute.',
  ].filter(Boolean).join('\n');

  return (
    <div>
      <div className="grid md:grid-cols-2 gap-4">
        <label className="text-sm font-black text-slate-700">
          Profil
          <select value={profile} onChange={(event) => setProfile(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm">
            {['Ménage', 'Professionnel', 'Syndic', 'Enseignant', 'Partenaire'].map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="text-sm font-black text-slate-700">
          Nom / Organisation
          <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Optionnel" className="mt-2 w-full rounded-xl border border-slate-200 p-3 text-sm" />
        </label>
      </div>
      <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-6">
        <h4 className="text-xl font-black text-slate-950">Fiche personnalisée — {profile}</h4>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Cette fiche reprend les conseils essentiels, les coordonnées PROQUELEC et les ressources adaptées à votre profil.
        </p>
      </div>
      <ResultActions
        resultText={sheetResult}
        fileName="fiche-proquelec.txt"
        link="/documents"
        linkLabel="Voir les documents"
      />
    </div>
  );
}

function TimelineTool() {
  const timelineResult = [
    'Historique PROQUELEC',
    ...timeline.map((item) => `${item.year} — ${item.title}\n${item.description}`),
  ].join('\n\n');

  return (
    <div>
      <div className="relative space-y-5 before:absolute before:left-5 before:top-3 before:h-[calc(100%-24px)] before:w-px before:bg-blue-200">
        {timeline.map((item) => (
          <article key={item.year} className="relative flex gap-5">
            <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-700 text-xs font-black text-white">
              {item.year.slice(-2)}
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 flex-1">
              <p className="text-xs font-black text-blue-700">{item.year}</p>
              <h4 className="mt-2 font-black text-slate-950">{item.title}</h4>
              <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
            </div>
          </article>
        ))}
      </div>
      <ResultActions
        resultText={timelineResult}
        fileName="historique-proquelec.txt"
        link="/about#presentation"
        linkLabel="Voir la présentation"
      />
    </div>
  );
}

export function UsefulToolsSection() {
  const [activeTool, setActiveTool] = useState<ToolId>('assistant');

  const renderTool = () => {
    switch (activeTool) {
      case 'diagnostic': return <DiagnosticTool />;
      case 'library': return <LibraryTool />;
      case 'compare': return <ComparisonTool />;
      case 'formation': return <FormationFinder />;
      case 'offline': return <OfflineTool />;
      case 'sheet': return <ProfileSheetTool />;
      case 'timeline': return <TimelineTool />;
      default: return <AssistantTool />;
    }
  };

  return (
    <section className="space-y-10">
      <div className="text-center max-w-4xl mx-auto">
        <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-700">Outils utiles</p>
        <h3 className="mt-4 text-4xl md:text-5xl font-black tracking-tight text-slate-950">
          Des outils concrets pour agir plus vite
        </h3>
        <p className="mt-6 text-lg leading-8 text-slate-600">
          Orientation, pré-diagnostic, recherche documentaire, comparaison normative, formation,
          mode terrain, fiche personnalisée et historique des évolutions.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => setActiveTool(tool.id)}
              className={`rounded-2xl border p-4 text-left transition ${activeTool === tool.id ? 'border-blue-600 bg-blue-700 text-white shadow-lg' : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'}`}
            >
              <Icon className={`h-5 w-5 ${activeTool === tool.id ? 'text-blue-100' : 'text-blue-700'}`} />
              <span className="mt-3 block text-xs md:text-sm font-black leading-5">{tool.label}</span>
            </button>
          );
        })}
      </div>

      <div className="rounded-[2.5rem] border border-slate-200 bg-slate-50 p-6 md:p-10">
        <div className="print-result">{renderTool()}</div>
      </div>
      <style>{`@media print { body * { visibility: hidden !important; } .print-result, .print-result * { visibility: visible !important; } .print-result { display:block !important; position:absolute; inset:0; padding:40px; background:white; color:#0f172a; } }`}</style>
    </section>
  );
}
