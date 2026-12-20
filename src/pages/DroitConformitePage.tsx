import React from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Search } from 'lucide-react';
import { useTable } from '@/hooks/useTable';

interface Reglement {
  type: 'Loi' | 'Décret' | 'Arrêté' | 'Code' | 'Norme';
  code: string;
  detail: string;
  pdf?: string;
  desc?: string;
}

const STATUS_MAP: Record<'Loi' | 'Décret' | 'Arrêté' | 'Code' | 'Norme', 'obligatoire' | 'recommandé' | 'interdit'> = {
  Loi: 'obligatoire',
  Décret: 'recommandé',
  Arrêté: 'interdit',
  Code: 'recommandé',
  Norme: 'obligatoire',
};

const STATUS_COLORS: Record<'obligatoire' | 'recommandé' | 'interdit', string> = {
  obligatoire: 'border-green-500/30 bg-green-950/20 text-green-300',
  recommandé: 'border-amber-500/30 bg-amber-950/20 text-amber-300',
  interdit: 'border-red-500/30 bg-red-950/20 text-red-300',
};

export default function DroitConformitePage() {
  const { t } = useTranslation();
  const [search, setSearch] = React.useState('');
  const [typeFilter, setTypeFilter] = React.useState<'Loi' | 'Décret' | 'Arrêté' | 'Code' | 'Norme'>('Tous');

  const regulated: Reglement[] = [
    { type: 'Loi', code: 'Loi n°2021-31', detail: "Code de l'Électricité du 09 juillet 2021", desc: "Unifie les procédures pour les concessions, licences et activités électriques réglementées, précise les rôles de la CRSE, introduit un cadre transparent pour les appels d'offres et couvre les activités électriques supérieures à 500 kW." },
    { type: 'Décret', code: 'Décret n°2017-1333 du 08 juin 2017', detail: 'Contrôle de conformité des installations électriques intérieures', desc: 'Cadre le contrôle de conformité aux normes des installations électriques intérieures avant mise en service.' },
    { type: 'Décret', code: 'Décret n°2023-444', detail: "Passation des titres d'exercice dans le secteur électrique", desc: "Fixe les procédures pour la passation des titres d'exercice dans le secteur électrique, détaille les mécanismes et principes de passation des marchés et la composition des commissions d'appel d'offres." },
    { type: 'Loi', code: 'Loi n°98-29 du 14 avril 1998', detail: 'Cadre légal historique du secteur électrique', desc: "Cadre légal sur le monopole de SENELEC et les règles de production et distribution d'électricité au Sénégal." },
    { type: 'Décret', code: 'Décret n°98-333 du 21 avril 1998', detail: "Organisation de la Commission de Régulation du Secteur de l'Électricité", desc: "Organise la Commission de Régulation du Secteur de l'Électricité, son fonctionnement et ses attributions." },
    { type: 'Arrêté', code: 'Arrêté ministériel n°010158 du 28 mai 2020', detail: 'Matériels ENR exonérés de TVA', desc: "Liste des matériels destinés à la production d'énergies renouvelables exonérés de TVA." },
    { type: 'Loi', code: 'Loi n°2010-21', detail: "Loi d'orientation sur les énergies renouvelables", desc: "Cadre d'orientation pour l'intégration des énergies renouvelables dans le mix énergétique sénégalais." },
    { type: 'Décret', code: 'Décret n°2023-285', detail: "Électrification rurale décentralisée", desc: "Fixe les modalités et caractéristiques des délégations pour les projets d'électrification rurale décentralisée." },
    { type: 'Décret', code: 'Décret n°2023-269', detail: "Titres d'exercice dans le secteur de l'électricité", desc: "Conditions et modalités de délivrance, modification, renouvellement et retrait des titres d'exercice." },
    { type: 'Décret', code: 'Décret n°2023-286', detail: "Régime de l'autoproduction d'énergie électrique", desc: "Régime de l'autoproduction, conditions de vente du surplus, injection réseau." },
    { type: 'Arrêté', code: 'Arrêté ministériel n°010158 du 28 mai 2020', detail: 'Matériels ENR exonérés de TVA', desc: "Liste des matériels destinés à la production d'énergies renouvelables exonérés de TVA." },
    { type: 'Code', code: 'Code du Travail', detail: 'Sécurité des travailleurs (volet électrique)', desc: 'Dispositions du Code du Travail relatives à la sécurité électrique des travailleurs : obligations de l\'employeur, vérifications périodiques, équipements de protection.' },
    { type: 'Norme', code: 'NS 01-001', detail: 'Installations Électriques BT - Règles', desc: 'Norme de référence sénégalaise pour toute installation électrique basse tension.' },
  ];

  const filtered = regulated.filter(r => {
    const matchesSearch = !search || r.code.toLowerCase().includes(search.toLowerCase()) || (r.detail && r.detail.toLowerCase().includes(search.toLowerCase())) || (r.desc && r.desc.toLowerCase().includes(search.toLowerCase()));
    const matchesType = typeFilter === 'Tous' || r.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const statusCounts = { obligatoire: 0, recommandé: 0, interdit: 0 };
  filtered.forEach(r => { statusCounts[STATUS_MAP[r.type]] = (statusCounts[STATUS_MAP[r.type]] || 0) + 1; });

  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-gradient-to-br from-emerald-900/40 to-[#071914] border border-emerald-800/40 p-6 text-center">
        <h2 className="mb-2 text-2xl font-bold text-slate-100">{t('droitConformite.title')}</h2>
        <p className="text-slate-400">{t('droitConformite.sub')}</p>
      </div>

      {/* Filtres */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div>
          <Search className="w-full p-2 border border-emerald-800/40 bg-emerald-950/20 text-slate-200 placeholder-slate-500 focus:ring-emerald-500" />
        </div>
        <div>
          <select
            value={typeFilter}
            onValueChange={setTypeFilter}
            className="w-full p-2 border border-emerald-800/40 bg-emerald-950/20 text-slate-200 placeholder-slate-500 focus:ring-emerald-500"
          >
            <option value="Tous">{t('common.all')}</option>
            <option value="Loi">{t('common.loi')}</option>
            <option value="Décret">{t('common.decret')}</option>
            <option value="Arrêté">{t('common.arrete')}</option>
            <option value="Code">{t('common.code')}</option>
            <option value="Norme">{t('common.norme')}</option>
          </select>
        </div>
      </div>

      {/* Liste */}
      {filtered.length === 0 ? (
        <div className="rounded-lg border border-slate-700/50 bg-slate-800/30 p-6 text-center">
          <span className="text-slate-500/60">{t('droitConformite.none')}</span>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => (
            <Card key={r.code} className="border-emerald-800/20 bg-[#071914]/80 rounded-xl p-5 hover:border-emerald-500/40 transition-all">
              <CardHeader className="flex justify-between items-start pb-3 mb-3 border-b border-emerald-800/20">
                <div>
                  <CardTitle className="text-lg text-slate-100">{r.code}</CardTitle>
                  <p className="text-xs text-slate-400">{r.detail}</p>
                </div>
                <Badge
                  variant="outline"
                  className={STATUS_COLORS[STATUS_MAP[r.type]]}
                >
                  {t(STATUS_MAP[r.type])}
                </Badge>
              </CardHeader>
              <CardContent className="text-sm text-slate-300">
                {r.desc && <p>{r.desc}</p>}
                {!r.desc && r.detail && <p className="mt-1">{r.detail}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Résumé */}
      <div className="mt-8 p-4 bg-emerald-950/30 border border-emerald-800/30 rounded-xl">
        <p className="text-sm font-medium text-emerald-300">
          {t('droitConformite.summary', { obligatoire: statusCounts.obligatoire, recommandé: statusCounts.recommandé, interdit: statusCounts.interdit })} 
        </p>
      </div>
    </div>
  );
}