import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Globe2,
  Handshake,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { SEO } from '@/components/SEO';

type FormState = {
  organization: string;
  country: string;
  city: string;
  website: string;
  contactName: string;
  role: string;
  email: string;
  phone: string;
  partnershipType: string;
  axes: string[];
  expertise: string;
  proposal: string;
  goals: string;
  contribution: string;
  timeline: string;
  budget: string;
  consent: boolean;
};

const initialForm: FormState = {
  organization: '',
  country: '',
  city: '',
  website: '',
  contactName: '',
  role: '',
  email: '',
  phone: '',
  partnershipType: '',
  axes: [],
  expertise: '',
  proposal: '',
  goals: '',
  contribution: '',
  timeline: '',
  budget: '',
  consent: false,
};

const partnershipTypes = [
  'Convention de coopération technique',
  'Échange d’experts',
  'Formation du personnel',
  'Projet multilatéral',
  'Don d’équipements',
  'Recherche appliquée',
  'Autre coopération',
];

const axes = [
  { id: '1', label: 'Réseaux institutionnels internationaux' },
  { id: '2', label: 'Coopération technique avec la France' },
  { id: '3', label: 'Coopération sous-régionale africaine' },
  { id: '4', label: 'Projets multilatéraux' },
];

const fieldClass =
  'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10';

export default function PartnershipProposalPage() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const updateField = (field: keyof FormState, value: string | boolean) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const toggleAxis = (axis: string) => {
    setForm((current) => ({
      ...current,
      axes: current.axes.includes(axis)
        ? current.axes.filter((item) => item !== axis)
        : [...current.axes, axis],
    }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/partnership-proposals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || data.error || 'Impossible d’envoyer la proposition.');
      }

      setSuccess(true);
      setForm(initialForm);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Impossible d’envoyer la proposition.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <SEO
        title="Proposer un partenariat international - PROQUELEC"
        description="Proposez une coopération internationale avec PROQUELEC dans le domaine de la sécurité électrique."
      />
      <Header solid />

      <main className="flex-grow">
        <section className="relative overflow-hidden bg-slate-950 px-4 pb-20 pt-32 text-white md:pb-28 md:pt-40">
          <div className="absolute inset-0 opacity-25" style={{ backgroundImage: 'radial-gradient(circle at 15% 20%, #2563eb 0, transparent 32%), radial-gradient(circle at 85% 75%, #f59e0b 0, transparent 26%)' }} />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.035)_1px,transparent_1px)] bg-[size:38px_38px]" />
          <div className="relative z-10 container mx-auto max-w-6xl">
            <Link to="/about#international" className="inline-flex items-center gap-2 text-sm font-black text-blue-300 hover:text-white">
              <ArrowLeft className="h-4 w-4" /> Retour aux partenaires
            </Link>
            <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-blue-300">
                  <Handshake className="h-4 w-4" /> Proposition de partenariat
                </div>
                <h1 className="mt-7 max-w-4xl text-4xl md:text-6xl font-black tracking-tight">
                  Construisons ensemble une coopération utile et durable
                </h1>
                <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-300">
                  Présentez votre organisation, vos objectifs et la coopération que vous souhaitez développer avec PROQUELEC.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  [Globe2, 'International'],
                  [ShieldCheck, 'Sécurité'],
                  [Users, 'Experts'],
                  [Sparkles, 'Impact'],
                ].map(([Icon, label]) => (
                  <div key={String(label)} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center">
                    <Icon className="mx-auto h-5 w-5 text-blue-300" />
                    <p className="mt-2 text-xs font-black text-white">{String(label)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto max-w-6xl px-4 py-14 md:py-20">
          {success ? (
            <div className="mx-auto max-w-3xl rounded-[2.5rem] border border-emerald-200 bg-white p-8 md:p-12 text-center shadow-[0_24px_70px_-30px_rgba(15,23,42,.35)]">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-10 w-10" />
              </div>
              <h2 className="mt-7 text-3xl font-black text-slate-950">Proposition envoyée</h2>
              <p className="mt-4 text-lg leading-8 text-slate-600">
                Merci pour votre intérêt. L’équipe PROQUELEC examinera votre proposition et vous répondra directement.
              </p>
              <button
                type="button"
                onClick={() => setSuccess(false)}
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-6 py-3 font-black text-white hover:bg-blue-800"
              >
                Envoyer une autre proposition <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
              <aside className="lg:sticky lg:top-28 lg:self-start">
                <div className="rounded-[2rem] bg-slate-950 p-7 text-white">
                  <Building2 className="h-8 w-8 text-blue-300" />
                  <h2 className="mt-5 text-2xl font-black">Votre proposition</h2>
                  <p className="mt-3 leading-7 text-slate-300">
                    Plus votre demande est précise, plus notre équipe pourra l’évaluer rapidement.
                  </p>
                  <div className="mt-7 space-y-4">
                    {[
                      'Organisation et coordonnées',
                      'Type de coopération',
                      'Axes et objectifs',
                      'Calendrier et ressources',
                    ].map((item, index) => (
                      <div key={item} className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/20 text-xs font-black text-blue-300">
                          {index + 1}
                        </span>
                        <span className="text-sm font-bold text-slate-200">{item}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-8 border-t border-white/10 pt-6">
                    <p className="text-xs font-black uppercase tracking-widest text-slate-500">Contact direct</p>
                    <a href="mailto:proquelec@proquelec.sn" className="mt-3 flex items-center gap-2 text-sm font-bold text-blue-200 hover:text-white">
                      <Mail className="h-4 w-4" /> proquelec@proquelec.sn
                    </a>
                    <a href="tel:+221338235217" className="mt-3 flex items-center gap-2 text-sm font-bold text-blue-200 hover:text-white">
                      <Phone className="h-4 w-4" /> +221 33 823 52 17
                    </a>
                  </div>
                </div>
              </aside>

              <form onSubmit={handleSubmit} className="rounded-[2.5rem] border border-slate-200 bg-white p-6 md:p-10 shadow-[0_24px_70px_-35px_rgba(15,23,42,.45)]">
                {error && (
                  <div role="alert" className="mb-8 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
                    {error}
                  </div>
                )}

                <div>
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-700">01 — Organisation</p>
                  <h2 className="mt-3 text-2xl font-black text-slate-950">Présentez votre structure</h2>
                  <div className="mt-6 grid gap-5 md:grid-cols-2">
                    <label className="text-sm font-black text-slate-700">
                      Nom de l’organisation *
                      <input required value={form.organization} onChange={(e) => updateField('organization', e.target.value)} className={fieldClass} placeholder="Nom officiel" />
                    </label>
                    <label className="text-sm font-black text-slate-700">
                      Pays *
                      <input required value={form.country} onChange={(e) => updateField('country', e.target.value)} className={fieldClass} placeholder="Pays" />
                    </label>
                    <label className="text-sm font-black text-slate-700">
                      Ville
                      <input value={form.city} onChange={(e) => updateField('city', e.target.value)} className={fieldClass} placeholder="Ville" />
                    </label>
                    <label className="text-sm font-black text-slate-700">
                      Site web
                      <input type="url" value={form.website} onChange={(e) => updateField('website', e.target.value)} className={fieldClass} placeholder="https://" />
                    </label>
                  </div>
                </div>

                <div className="my-10 h-px bg-slate-100" />

                <div>
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-700">02 — Contact</p>
                  <h2 className="mt-3 text-2xl font-black text-slate-950">Votre interlocuteur</h2>
                  <div className="mt-6 grid gap-5 md:grid-cols-2">
                    <label className="text-sm font-black text-slate-700">
                      Nom complet *
                      <input required value={form.contactName} onChange={(e) => updateField('contactName', e.target.value)} className={fieldClass} placeholder="Prénom Nom" />
                    </label>
                    <label className="text-sm font-black text-slate-700">
                      Fonction
                      <input value={form.role} onChange={(e) => updateField('role', e.target.value)} className={fieldClass} placeholder="Fonction" />
                    </label>
                    <label className="text-sm font-black text-slate-700">
                      E-mail professionnel *
                      <input required type="email" value={form.email} onChange={(e) => updateField('email', e.target.value)} className={fieldClass} placeholder="nom@organisation.org" />
                    </label>
                    <label className="text-sm font-black text-slate-700">
                      Téléphone *
                      <input required value={form.phone} onChange={(e) => updateField('phone', e.target.value)} className={fieldClass} placeholder="+..." />
                    </label>
                  </div>
                </div>

                <div className="my-10 h-px bg-slate-100" />

                <div>
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-700">03 — Coopération</p>
                  <h2 className="mt-3 text-2xl font-black text-slate-950">Définissez votre proposition</h2>
                  <label className="mt-6 block text-sm font-black text-slate-700">
                    Type de partenariat *
                    <select required value={form.partnershipType} onChange={(e) => updateField('partnershipType', e.target.value)} className={fieldClass}>
                      <option value="">Sélectionnez une option</option>
                      {partnershipTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                    </select>
                  </label>

                  <fieldset className="mt-6">
                    <legend className="text-sm font-black text-slate-700">Axes concernés</legend>
                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                      {axes.map((axis) => (
                        <label key={axis.id} className={`cursor-pointer rounded-xl border p-4 transition ${form.axes.includes(axis.id) ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-blue-300'}`}>
                          <input type="checkbox" checked={form.axes.includes(axis.id)} onChange={() => toggleAxis(axis.id)} className="sr-only" />
                          <span className="flex items-start gap-3">
                            <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${form.axes.includes(axis.id) ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300'}`}>
                              {form.axes.includes(axis.id) && <CheckCircle2 className="h-3.5 w-3.5" />}
                            </span>
                            <span className="text-sm font-bold text-slate-700">{axis.label}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <div className="mt-6 grid gap-5">
                    <label className="text-sm font-black text-slate-700">
                      Votre proposition *
                      <textarea required rows={6} value={form.proposal} onChange={(e) => updateField('proposal', e.target.value)} className={fieldClass} placeholder="Décrivez clairement la coopération envisagée..." />
                    </label>
                    <label className="text-sm font-black text-slate-700">
                      Objectifs attendus
                      <textarea rows={4} value={form.goals} onChange={(e) => updateField('goals', e.target.value)} className={fieldClass} placeholder="Résultats, impacts et bénéfices attendus" />
                    </label>
                    <label className="text-sm font-black text-slate-700">
                      Expertise et ressources proposées
                      <textarea rows={4} value={form.expertise} onChange={(e) => updateField('expertise', e.target.value)} className={fieldClass} placeholder="Expertise, équipes, équipements, financement..." />
                    </label>
                    <label className="text-sm font-black text-slate-700">
                      Contribution concrète
                      <textarea rows={4} value={form.contribution} onChange={(e) => updateField('contribution', e.target.value)} className={fieldClass} placeholder="Ce que votre organisation peut apporter" />
                    </label>
                  </div>
                </div>

                <div className="my-10 h-px bg-slate-100" />

                <div>
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-700">04 — Mise en œuvre</p>
                  <h2 className="mt-3 text-2xl font-black text-slate-950">Calendrier et ressources</h2>
                  <div className="mt-6 grid gap-5 md:grid-cols-2">
                    <label className="text-sm font-black text-slate-700">
                      Calendrier souhaité
                      <input value={form.timeline} onChange={(e) => updateField('timeline', e.target.value)} className={fieldClass} placeholder="Ex. 2027, 12 mois..." />
                    </label>
                    <label className="text-sm font-black text-slate-700">
                      Budget / financement
                      <input value={form.budget} onChange={(e) => updateField('budget', e.target.value)} className={fieldClass} placeholder="Budget indicatif ou financement envisagé" />
                    </label>
                  </div>
                </div>

                <label className="mt-8 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <input required type="checkbox" checked={form.consent} onChange={(e) => updateField('consent', e.target.checked)} className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-700" />
                  <span className="text-sm leading-6 text-slate-600">
                    J’autorise PROQUELEC à utiliser les informations de ce formulaire pour étudier cette proposition de partenariat. *
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-4 text-sm font-black text-white shadow-lg shadow-blue-700/20 transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? 'Envoi en cours...' : 'Envoyer la proposition'}
                  {!submitting && <ArrowRight className="h-4 w-4" />}
                </button>
              </form>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
