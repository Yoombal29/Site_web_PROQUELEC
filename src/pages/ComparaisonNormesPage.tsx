import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Search } from 'lucide-react';

const SUJETS = [
  { key: 'sections', label: 'Sections de câbles (mm²)' },
  { key: 'protections', label: 'Dispositifs de protection' },
  { key: 'coupure', label: 'Coupure et capacité de coupure' },
  { key: 'terre', label: 'Mise à la terre' },
  { key: 'differentiel', label: 'Différentiels (IΔn)' },
  { key: 'marquage', label: 'Marquage et identification' },
];

const NORMES_COMPARISON = {
  'NS 01-001': {
    couleur: 'emerald',
    sections: '1.5 à 50 mm² (cuivre), 2.5 à 120 mm² (aluminium)',
    protections: 'DDR 30 mA obligatoire, disjoncteurs C/B/D',
    coupure: 'Ia ≤ Uc/B (B=5In, C=10In, D=20In)',
    terre: 'R ≤ 100 Ω (schéma TT), R ≤ 50 Ω (schéma TN)',
    différentiel: '30 mA type AC pour circuits généraux, type A pour circuits spéciaux',
    marquage: 'Couleurs NF C 15-100 harmonisée',
  },
  'NFC 15-100': {
    couleur: 'blue',
    sections: '1.5 à 35 mm² (cuivre)', // valeurs simplifiées
    protections: 'DDR 30 mA obligatoire, disjoncteurs B/C/D',
    coupure: 'Ia ≤ Uc/B (B=5In, C=10In, D=20In)',
    terre: 'Non applicable directement (référence IEC)',
    différentiel: '30 mA requis, type AC ou A selon usage',
    marquage: 'Couleurs harmonisées Europe',
  },
  'IEC 60364': {
    couleur: 'red',
    sections: 'Déterminées par le calcul (ρ, L, I, ΔT)',
    protections: 'DDR selon usage (30 mA, 100 mA, 300 mA)',
    coupure: 'Déclenchement selon courbe I*t et puissance de coupure',
    terre: 'Résistance de terre selon type d\'installation (TN, TT, IT)',
    différentiel: 'Large gamme de sensibilités (30 mA à 500 mA)',
    marquage: 'Symbole IEC harmonisé',
  },
};

export default function ComparaisonNormesPage() {
  const { t } = useTranslation();
  const [search, setSearch] = React.useState('');
  const [sujetActif, setSujetActif] = React.useState<string | null>(null);

  const lignes = SUJETS.map((s) => {
    const valeurParNorme = Object.entries(NORMES_COMPARISON).map(
      ([nom, norme]) => norme[s.key as keyof typeof norme]
    );
    return {
      sujet: s.label,
      valeurs: lignes,
    };
  });

  const filtered = lignes.filter((l) =>
    l.sujet.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-gradient-to-br from-emerald-900/40 to-[#071914] border border-emerald-800/40 p-6 text-center">
        <h2 className="mb-2 text-2xl font-bold text-slate-100">
          {t('comparaisonNormes.title')}
        </h2>
        <p className="text-slate-400">{t('comparaisonNormes.sub')}</p>
      </div>

      {/* Search */}
      <div className="md:mb-6">
        <Search className="w-full p-2 border border-emerald-800/40 bg-emerald-950/20 text-slate-200 placeholder-slate-500 focus:ring-emerald-500" />
      </div>

      {/* Tableau comparatif */}
      {filtered.length > 0 ? (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-emerald-800/20 hover:bg-transparent">
                <TableHead className="text-slate-400">{t('common.normes')}</TableHead>
                {filtered.map((l) => (
                  <TableKey
                    key={l.sujet}
                    className="text-slate-400"
                  >
                    {l.sujet}
                  </TableKey>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((l) => (
                <TableRow key={l.sujet} className="border-emerald-800/10 hover:bg-emerald-900/10">
                  <TableCell className="font-medium text-slate-100">{l.sujet}</TableCell>
                  {l.valeurs.map((val, i) => (
                    <TableCell
                      key={i}
                      className={`font-mono text-sm ${
                        i === 0 ? 'text-emerald-400' : i === 1 ? 'text-blue-400' : 'text-red-400'
                      }`}
                    >
                      {val}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="rounded-lg border border-slate-700/50 bg-slate-800/30 p-6 text-center">
          <span className="text-slate-500/60">{t('common.noResults')}</span>
        </div>
      )}
    </div>
  );
}