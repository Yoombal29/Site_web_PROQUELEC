import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Progress,
  Alert,
  AlertDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle2, AlertCircle, XCircle, Clock, Shield, Lightbulb } from 'lucide-react';

const QUIZ_DUREE_MIN = 5;

const QCM: Array<{
  id: string;
  question: string;
  options: { value: string; label: string }[];
  correct: string;
  explanation: string;
  norme: string;
}> = [
  {
    id: 'h01',
    question: 'Quel type de différentiel est obligatoire sur les circuits d\'éclairage et de prises d\'un logement résidentiel selon la NS 01-001 ?',
    options: [
      { value: 'AC', label: 'Différentiel type AC (30 mA)' },
      { value: 'A', label: 'Différentiel type A (30 mA)' },
      { value: 'S', label: 'Différentiel sélectif type S (300 mA)' },
      { value: 'AUCUN', label: 'Aucun différentiel n\'est requis' },
    ],
    correct: 'AC',
    explanation: 'Article 411.5.3 NS 01-001 : Le DDR 30 mA type AC est obligatoire sur tous les circuits terminaux des bâtiments résidentiels.',
    norme: 'NS 01-001 Art. 411.5.3',
  },
  {
    id: 'h02',
    question: 'Dans un schéma TT, quelle est la limite de résistance de terre maximale admise pour garantir la sécurité des personnes avec un DDR 30 mA ?',
    options: [
      { value: '≤ 30 Ω', label: '≤ 30 Ω' },
      { value: '≤ 50 Ω', label: '≤ 50 Ω' },
      { value: '≤ 100 Ω', label: '≤ 100 Ω' },
      { value: '≤ 200 Ω', label: '≤ 200 Ω' },
    ],
    correct: '≤ 100 Ω',
    explanation: 'Article 411.5.3 NS 01-001 : La résistance de terre R doit vérifie R ≤ 100 Ω en schéma TT avec un différentiel 30 mA pour garantir Uc ≤ UL.',
    norme: 'NS 01-001 Art. 411.5.3',
  },
  {
    id: 'h03',
    question: 'Quel est le courant de déclenchement nominal d\'un disjoncteur de type C pour un circuit de prises domestique ?',
    options: [
      { value: '6 A', label: '6 A' },
      { value: '10 A', label: '10 A' },
      { value: '16 A', label: '16 A' },
      { value: '20 A', label: '20 A' },
    ],
    correct: '16 A',
    explanation: 'Les sections de câbles et les courants de disjoncteurs sont définis par le tableau 52 de la NS 01-001 selon la puissance des appareils desservis.',
    norme: 'NS 01-001 Tableau 52',
  },
  {
    id: 'h04',
    question: 'Dans quel schéma l\'obligation de mise à la terre du secondaire du transférer est-elle requise ?',
    options: [
      { value: 'TN', label: 'Schema TN' },
      { value: 'TT', label: 'Schema TT' },
      { value: 'IT', label: 'Schema IT' },
      { value: 'Les trois schémas', label: 'Les trois schémas' },
    ],
    correct: 'TN',
    explanation: 'Dans le schema TN, le neutre est directement relié à la terre à la source d\'alimentation. La terre du secondaire n\'est pas obligatoirement reliée.',
    norme: 'NS 01-001 Art. 411.4',
  },
  {
    id: 'h05',
    question: 'La protection contre les surtensions atmosphériques est-elle obligatoire sur toutes les installations électriques BT ?',
    options: [
      { value: 'OUI', label: 'OUI' },
      { value: 'NON', label: 'NON' },
      { value: 'Uniquement en zone rurale', label: 'Uniquement en zone rurale' },
      { value: 'Uniquement si la puissance > 100 kVA', label: 'Uniquement si la puissance > 100 kVA' },
    ],
    correct: 'NON',
    explication: 'La protection contre les surtensions n\'est obligatoire que selon l\'usage et la localisation (article 415.1 NS 01-001), mais fortement recommandée pour toute installation.',
    norme: 'NS 01-001 Art. 415.1',
  },
];

export default function HabilitationQuizPage() {
  const { t } = useTranslation();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [reponses, setReponses] = useState<Record<string, string>>({});
  const [score, setScore] = useState(0);
  const [terminé, setTerminé] = useState(false);
  const [afficherResultat, setAfficherResultat] = useState(false);

  const qcmActuel = QCM[currentIndex];
  const total = QCM.length;

  const handleAnswer = (selected: string) => {
    setReponses((prev) => ({ ...prev, [qcmActuel.id]: selected }));
    if (selected === qcmActuel.correct) {
      setScore((prev) => prev + 1);
    }
    setCurrentIndex((prev) => prev + 1);
  };

  const resetQuiz = () => {
    setCurrentIndex(0);
    setReponses({});
    setScore(0);
    setTerminé(false);
    setAfficherResultat(false);
  };

  if (terminé || currentIndex >= total) {
    setAfficherResultat(true);
    return null;
  }

  const progress = Math.round((currentIndex / total) * 100);

  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-gradient-to-br from-emerald-900/40 to-[#071914] border border-emerald-800/40 p-6 text-center">
        <h2 className="mb-2 text-2xl font-bold text-slate-100">
          {t('habilitationQuiz.title')}
        </h2>
        <p className="text-slate-400">{t('habilitationQuiz.sub')}</p>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <Progress value={progress} className="h-2" />
        <p className="text-sm text-slate-400 mt-2">
          {t('habilitationQuiz.question', { current: currentIndex + 1, total })} {progress}%
        </p>
      </div>

      {!terminé && (
        <Card className="border-emerald-800/30 bg-[#071914]/80 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg text-slate-100">
              {t('habilitationQuiz.question', {
                current: currentIndex + 1,
                total,
              })}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <p className="text-base text-slate-100 font-medium">{qcmActuel.question}</p>

            {/* Options */}
            {qcmActuel.options.map((opt) => (
              <Button
                key={opt.value}
                type="button"
                disabled={reponses[qcmActuel.id] !== undefined}
                className={
                  reponses[qcmActuel.id] === opt.value
                    ? 'bg-emerald-600 text-white'
                    : 'border-emerald-800/40 text-slate-300 hover:text-white hover:bg-emerald-900/30'
                }
                onClick={() => handleAnswer(opt.value)}
              >
                <div className="flex items-center gap-3">
                  <span className="w-4 h-4 rounded bg-emerald-600/20 flex items-center justify-center">
                    {reponses[qcmActuel.id] === opt.value ? <CheckCircle2 className="h-3 w-3 text-white" /> : null}
                  </span>
                  <span className="flex-1 text-sm text-slate-300">{opt.label}</span>
                </div>
              </Button>
            ))}

            {afficherResultat && (
              <Alert
                variant={reponses[qcmActuel.id] === qcmActuel.correct ? 'destructive' : 'default'}
                className="mt-4 border-t border-emerald-800/20 pb-3"
              >
                <AlertDescription>
                  {reponses[qcmActuel.id] === qcmActuel.correct
                    ? `✅ {t('habilitationQuiz.correct')} — {t(qcmActuel.normes)}`
                    : `❌ {t('habilitationQuiz.incorrect')} — La bonne réponse était : {t(qcmActuel.correct)}. {t(qcmActuel.explanation)}`}
                  }
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {terminé && (
        <div className="mt-8">
          <Card className="border-emerald-800/30 bg-[#071914]/80 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-emerald-100">Résultat du quiz</CardTitle>
            </CardHeader>
            <CardContent className="text-center py-8">
              <Progress value={Math.round((score / total) * 100)} className="h-4" />
              <p className="mt-4 text-3xl font-black text-slate-100">
                {score}/{total}
              </p>
              <p className="mt-2 text-slate-400">
                {t('habilitationQuiz.resultat', { score, total })}
              </p>
              <Button
                onClick={resetQuiz}
                className="mt-4 bg-emerald-600 text-white px-6 py-3 rounded-xl text-sm font-black"
              >
                {t('common.retry')}
              </Button>
              <Button
                onClick={() => window.location.reload()}
                className="mt-2 bg-emerald-900/30 text-emerald-400 px-6 py-3 rounded-xl text-sm font-medium"
              >
                {t('common.another')}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}