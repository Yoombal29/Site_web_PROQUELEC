import React, { useMemo, useState } from 'react';
import { useEditor } from '@craftjs/core';
import { Sparkles, Wand2, Layers, Palette, Check, Loader2, Lightbulb } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  SECTOR_LIST,
  detectSector,
  enrichCraftTree,
  generateSectorContent,
  suggestBlocks,
  type BusinessSector,
} from '@/lib/builder/content-generator';
import { useBuilderThemeStore } from '@/stores/builder-theme.store';

interface AIGenerationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PRIORITY_STYLES: Record<string, string> = {
  essential: 'bg-rose-500/15 text-rose-300 border-rose-500/25',
  recommended: 'bg-amber-500/15 text-amber-300 border-amber-500/25',
  optional: 'bg-slate-500/15 text-slate-300 border-slate-500/25',
};

const PRIORITY_LABELS: Record<string, string> = {
  essential: 'Essentiel',
  recommended: 'Recommandé',
  optional: 'Optionnel',
};

export const AIGenerationDialog = ({ open, onOpenChange }: AIGenerationDialogProps) => {
  const { actions, query } = useEditor((state) => ({ enabled: state.options.enabled }));
  const setThemeConfig = useBuilderThemeStore((state) => state.setThemeConfig);

  const [sector, setSector] = useState<BusinessSector>('electricite');
  const [prompt, setPrompt] = useState('');
  const [brandName, setBrandName] = useState('');
  const [city, setCity] = useState('Dakar');
  const [applying, setApplying] = useState(false);
  const [lastApplied, setLastApplied] = useState<number | null>(null);

  const generated = useMemo(
    () =>
      generateSectorContent(sector, {
        brandName: brandName.trim() || undefined,
        city: city.trim() || undefined,
      }),
    [sector, brandName, city],
  );

  const suggestions = useMemo(() => suggestBlocks(sector), [sector]);

  const handleDetect = () => {
    if (!prompt.trim()) {
      toast.warning('Décrivez votre activité pour détecter le secteur.');
      return;
    }
    const detected = detectSector(prompt);
    setSector(detected);
    const preset = SECTOR_LIST.find((item) => item.id === detected);
    toast.success(`Secteur détecté : ${preset?.label ?? detected}`);
  };

  const handleEnrich = async () => {
    setApplying(true);
    try {
      const structure = query.serialize();
      const { updates } = enrichCraftTree(structure, sector);

      if (updates.length === 0) {
        toast.info('Aucun champ vide à enrichir : la page est déjà complète.');
        setLastApplied(0);
        return;
      }

      for (const update of updates) {
        actions.setProp(update.nodeId, (props: Record<string, unknown>) => {
          Object.assign(props, update.patch);
        });
      }

      setLastApplied(updates.length);
      toast.success(`Contenu appliqué sur ${updates.length} bloc(s).`);
    } catch (error) {
      console.error('[AI] enrich error', error);
      toast.error('Impossible d’appliquer le contenu à la page.');
    } finally {
      setApplying(false);
    }
  };

  const handleApplyTheme = () => {
    const colors = generated.theme;
    setThemeConfig({
      primaryColor: colors.primary,
      secondaryColor: colors.secondary,
      accentColor: colors.accent,
      surfaceColor: colors.surface,
      textColor: colors.text,
      mode: 'light',
    });
    toast.success('Thème du secteur appliqué au canvas et à la page.');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl w-[94vw] max-h-[90vh] overflow-y-auto bg-[#0c0c14] border border-[#252538] text-white p-6 rounded-xl shadow-2xl">
        <DialogHeader className="border-b border-[#252538] pb-3">
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <Sparkles size={20} className="text-amber-400" />
            Assistant de contenu
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Générez des textes, des images et des données de test cohérents, puis appliquez-les
            directement à votre page.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-5">
          {/* Secteur + détection */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Secteur d’activité
              </label>
              <select
                value={sector}
                onChange={(event) => setSector(event.target.value as BusinessSector)}
                className="w-full rounded-lg border border-[#252538] bg-[#151521] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
              >
                {SECTOR_LIST.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.emoji} {item.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Nom de marque (optionnel)
              </label>
              <input
                value={brandName}
                onChange={(event) => setBrandName(event.target.value)}
                placeholder="Ex. Clinique du Plateau"
                className="w-full rounded-lg border border-[#252538] bg-[#151521] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Détection automatique du secteur
            </label>
            <div className="flex gap-2">
              <input
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="Ex. « restaurant avec menu du jour et réservation »"
                className="flex-1 rounded-lg border border-[#252538] bg-[#151521] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
              />
              <Button
                variant="outline"
                onClick={handleDetect}
                className="border-[#252538] bg-[#151521] text-slate-200 hover:bg-[#1f1f35]"
              >
                <Wand2 size={14} className="mr-1.5 text-amber-400" />
                Détecter
              </Button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Ville / zone d’intervention
            </label>
            <input
              value={city}
              onChange={(event) => setCity(event.target.value)}
              className="w-full rounded-lg border border-[#252538] bg-[#151521] px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
            />
          </div>

          {/* Aperçu généré */}
          <div className="rounded-xl border border-[#252538] bg-[#11111c] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <Lightbulb size={12} /> Aperçu du contenu
              </div>
              <div className="flex gap-1.5">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: generated.theme.primary }} />
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: generated.theme.secondary }} />
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: generated.theme.accent }} />
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-amber-300">{generated.hero.badge}</p>
              <p className="text-base font-bold leading-tight">{generated.hero.headline}</p>
              <p className="text-xs text-slate-400">{generated.hero.subheadline}</p>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {generated.services.map((service) => (
                <div key={service.title} className="rounded-lg border border-[#252538] bg-[#0c0c14] p-2.5">
                  <div className="text-lg">{service.icon}</div>
                  <div className="text-[11px] font-semibold text-slate-200">{service.title}</div>
                  <div className="text-[10px] leading-4 text-slate-500">{service.text}</div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 text-[10px] text-slate-400">
              {generated.hero.stats.map((stat) => (
                <span key={stat.label} className="rounded-full border border-[#252538] px-2 py-0.5">
                  <strong className="text-slate-200">{stat.value}</strong> {stat.label}
                </span>
              ))}
              <span className="rounded-full border border-[#252538] px-2 py-0.5">
                {generated.testimonials.length} témoignages
              </span>
              <span className="rounded-full border border-[#252538] px-2 py-0.5">
                {generated.pricing.length} offres
              </span>
            </div>
          </div>

          {/* Suggestions de blocs */}
          <div className="space-y-2">
            <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
              <Layers size={12} /> Blocs suggérés pour ce secteur
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {suggestions.map((suggestion) => (
                <div
                  key={`${suggestion.type}-${suggestion.label}`}
                  className="rounded-lg border border-[#252538] bg-[#11111c] p-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-200">{suggestion.label}</span>
                    <span
                      className={`rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                        PRIORITY_STYLES[suggestion.priority]
                      }`}
                    >
                      {PRIORITY_LABELS[suggestion.priority]}
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] leading-4 text-slate-500">{suggestion.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#252538] pt-4">
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={handleApplyTheme}
                variant="outline"
                className="border-[#252538] bg-[#151521] text-slate-200 hover:bg-[#1f1f35]"
              >
                <Palette size={14} className="mr-1.5 text-fuchsia-400" />
                Appliquer le thème du secteur
              </Button>
              {lastApplied !== null && (
                <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                  <Check size={12} />
                  {lastApplied} bloc(s) enrichi(s)
                </span>
              )}
            </div>
            <Button
              onClick={handleEnrich}
              disabled={applying}
              className="bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white hover:from-indigo-500 hover:to-fuchsia-500"
            >
              {applying ? (
                <Loader2 size={14} className="mr-2 animate-spin" />
              ) : (
                <Sparkles size={14} className="mr-2" />
              )}
              Enrichir la page
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
