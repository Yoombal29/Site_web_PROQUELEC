import React, { useState, useEffect } from 'react';
import { useEditor } from '@craftjs/core';
import {
  Trash2,
  FileText,
  Settings,
  Globe,
  Copy,
  ArrowUp,
  ArrowDown,
  Layers,
  AlignLeft,
  Type,
  Palette,
  Box,
  Sparkles,
  Code2,
  ChevronDown,
} from 'lucide-react';
import { useGodEditor, type PageDataState } from './GodEditorContext';
import {
  useBuilderThemeStore,
  THEME_PRESETS,
  resolveThemeMode,
} from '@/stores/builder-theme.store';
import { useBuilderUiStore } from '@/stores/builder-ui.store';
import { useFontsStore } from '@/stores/fonts.store';
import { toast } from 'sonner';
import { useBuilderPermissions } from '@/hooks/useBuilderPermissions';
import {
  BUILDER_ANIMATION_EASING_OPTIONS,
  BUILDER_FILTER_EFFECT_OPTIONS,
  BUILDER_HOVER_EFFECT_OPTIONS,
  BUILDER_PRESS_EFFECT_OPTIONS,
  getAnimationPresetOptions,
} from '@/components/blocks/animationPresets';

type NodePropSetter = (cb: (props: Record<string, unknown>) => void) => void;

interface TabBtnProps {
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  active: boolean;
  onClick: () => void;
}

interface SectionProps {
  id: string;
  title: string;
  children: React.ReactNode;
}

interface FourSideInputProps {
  label: string;
  keys: string[];
}

interface ResponsiveInputProps {
  label: string;
  propKey: string;
  min?: number;
  max?: number;
  step?: number;
}

interface ResponsiveSelectProps {
  label: string;
  propKey: string;
  options: { value: string; label: string }[];
}

interface ResponsiveTextInputProps {
  label: string;
  propKey: string;
  placeholder?: string;
}

interface HidableToggleProps {
  propKey: string;
  label: string;
}

// ─────────────────────────────────────────────────────────
// TAB BUTTON
// ─────────────────────────────────────────────────────────
const TabBtn = ({ label, icon: Icon, active, onClick }: TabBtnProps) => (
  <button
    onClick={onClick}
    className={`flex-1 flex items-center justify-center gap-1 py-2 text-[11px] font-bold uppercase tracking-wider transition-all ${
      active
        ? 'text-white border-b-2 border-indigo-500 bg-[#1a1a2e]'
        : 'text-slate-500 hover:text-slate-300 border-b-2 border-transparent hover:bg-[#1a1a2e]/50'
    }`}
  >
    <Icon size={11} />
    {label}
  </button>
);

// ─────────────────────────────────────────────────────────
// SHARED STYLE SETTINGS (margin, padding, border, shadow)
// ─────────────────────────────────────────────────────────
export const SharedStylePanel = React.memo(({
  nodeProps,
  setProp,
}: {
  nodeProps: Record<string, unknown>;
  setProp: NodePropSetter;
}) => {
  const [openSection, setOpenSection] = useState<string | null>('spacing');
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  useEffect(() => {
    const handler = (e: CustomEvent) => setViewport(e.detail as 'desktop' | 'tablet' | 'mobile');
    window.addEventListener('god-viewport-change', handler as EventListener);
    return () => window.removeEventListener('god-viewport-change', handler as EventListener);
  }, []);

  const toggle = (s: string) => setOpenSection((prev) => (prev === s ? null : s));

  const Section = ({ id, title, children }: SectionProps) => (
    <div className="border border-[#252538] rounded-lg overflow-hidden mb-2">
      <button
        onClick={() => toggle(id)}
        className="w-full flex items-center justify-between px-3 py-2 bg-[#151521] text-left"
      >
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
          {title}
        </span>
        <ChevronDown
          size={12}
          className={`text-slate-500 transition-transform ${openSection === id ? 'rotate-180' : ''}`}
        />
      </button>
      {openSection === id && <div className="px-3 py-3 space-y-3 bg-[#0d0d1a]/50">{children}</div>}
    </div>
  );

  const FourSideInput = ({ label, keys }: FourSideInputProps) => {
    const getValue = (key: string) => {
      const val = nodeProps[key];
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        return val[viewport] ?? '';
      }
      if (viewport === 'desktop') {
        return val ?? '';
      }
      return '';
    };

    const setValue = (key: string, numValue: number) => {
      setProp((p: Record<string, unknown>) => {
        const current = p[key];
        if (current && typeof current === 'object' && !Array.isArray(current)) {
          p[key] = {
            ...(current as Record<string, unknown>),
            [viewport]: numValue,
          };
        } else {
          // Convert flat simple value to responsive object
          p[key] = {
            desktop: viewport === 'desktop' ? numValue : (current ?? 0),
            tablet: viewport === 'tablet' ? numValue : 0,
            mobile: viewport === 'mobile' ? numValue : 0,
            [viewport]: numValue,
          };
        }
      });
    };

    const deviceIcon = {
      desktop: '🖥️',
      tablet: '📱 Tab',
      mobile: '📱 Mob',
    }[viewport];

    return (
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-[10px] text-slate-500 uppercase tracking-wider">
            {label}
          </label>
          <span className="text-[9px] bg-indigo-500/20 text-indigo-400 px-1 py-0.5 rounded font-mono font-bold uppercase">
            {deviceIcon}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1">
          {['↑', '→', '↓', '←'].map((dir, i) => (
            <div key={i} className="flex flex-col items-center gap-0.5">
              <span className="text-[9px] text-slate-600">{dir}</span>
              <input
                type="number"
                placeholder="-"
                value={getValue(keys[i])}
                onChange={(e) => setValue(keys[i], parseInt(e.target.value) || 0)}
                className="w-full bg-[#151521] border border-[#252538] text-slate-200 rounded px-1 py-1 text-[11px] focus:outline-none focus:border-indigo-500 text-center"
              />
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ── Responsive single-value input ──
  const ResponsiveNumberInput = ({ label, propKey, min, max, step }: ResponsiveInputProps) => {
    const getValue = () => {
      const val = nodeProps[propKey];
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        return val[viewport] ?? '';
      }
      return viewport === 'desktop' ? (val ?? '') : '';
    };
    const setValue = (numValue: number) => {
      setProp((p: Record<string, unknown>) => {
        const current = p[propKey];
        if (current && typeof current === 'object' && !Array.isArray(current)) {
          p[propKey] = { ...(current as Record<string, unknown>), [viewport]: numValue };
        } else {
          p[propKey] = {
            desktop: viewport === 'desktop' ? numValue : (current ?? step === 1) ? 0 : '',
            tablet: viewport === 'tablet' ? numValue : 0,
            mobile: viewport === 'mobile' ? numValue : 0,
            [viewport]: numValue,
          };
        }
      });
    };
    return (
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider">{label}</span>
          <span className="text-[9px] bg-indigo-500/20 text-indigo-400 px-1 py-0.5 rounded font-mono font-bold uppercase">
            {viewport}
          </span>
        </div>
        <input
          type="number"
          min={min}
          max={max}
          step={step ?? 1}
          value={getValue()}
          onChange={(e) => setValue(parseInt(e.target.value) || 0)}
          className="w-full bg-[#151521] border border-[#252538] text-slate-200 rounded px-2 py-1.5 text-[11px] focus:outline-none focus:border-indigo-500 text-center"
        />
      </div>
    );
  };

  const ResponsiveSelect = ({ label, propKey, options }: ResponsiveSelectProps) => {
    const getValue = () => {
      const val = nodeProps[propKey];
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        return (val as Record<string, string>)[viewport] ?? '';
      }
      return viewport === 'desktop' ? (val as string ?? '') : '';
    };
    const setValue = (newVal: string) => {
      setProp((p: Record<string, unknown>) => {
        const current = p[propKey];
        if (current && typeof current === 'object' && !Array.isArray(current)) {
          p[propKey] = { ...(current as Record<string, unknown>), [viewport]: newVal };
        } else {
          p[propKey] = {
            desktop: viewport === 'desktop' ? newVal : (current as string ?? ''),
            tablet: viewport === 'tablet' ? newVal : '',
            mobile: viewport === 'mobile' ? newVal : '',
            [viewport]: newVal,
          };
        }
      });
    };
    return (
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider">{label}</span>
          <span className="text-[9px] bg-indigo-500/20 text-indigo-400 px-1 py-0.5 rounded font-mono font-bold uppercase">
            {viewport}
          </span>
        </div>
        <select
          value={getValue()}
          onChange={(e) => setValue(e.target.value)}
          className="w-full bg-[#151521] border border-[#252538] text-slate-200 rounded px-2 py-1.5 text-[11px] focus:outline-none focus:border-indigo-500"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
    );
  };

  const ResponsiveTextInput = ({ label, propKey, placeholder }: ResponsiveTextInputProps) => {
    const getValue = () => {
      const val = nodeProps[propKey];
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        return (val as Record<string, string>)[viewport] ?? '';
      }
      return viewport === 'desktop' ? (val as string ?? '') : '';
    };
    const setValue = (newVal: string) => {
      setProp((p: Record<string, unknown>) => {
        const current = p[propKey];
        if (current && typeof current === 'object' && !Array.isArray(current)) {
          p[propKey] = { ...(current as Record<string, unknown>), [viewport]: newVal };
        } else {
          p[propKey] = {
            desktop: viewport === 'desktop' ? newVal : (current as string ?? ''),
            tablet: viewport === 'tablet' ? newVal : '',
            mobile: viewport === 'mobile' ? newVal : '',
            [viewport]: newVal,
          };
        }
      });
    };
    return (
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider">{label}</span>
          <span className="text-[9px] bg-indigo-500/20 text-indigo-400 px-1 py-0.5 rounded font-mono font-bold uppercase">
            {viewport}
          </span>
        </div>
        <input
          type="text"
          value={getValue()}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-[#151521] border border-[#252538] text-slate-200 rounded px-2 py-1.5 text-[11px] font-mono focus:outline-none focus:border-indigo-500"
        />
      </div>
    );
  };

  const ResponsiveFontFamilyInput = ({
    nodeProps,
    setProp,
    viewport,
  }: {
    nodeProps: Record<string, unknown>;
    setProp: NodePropSetter;
    viewport: string;
  }) => {
    const fonts = useFontsStore((s) => s.fonts);
    const getValue = () => {
      const val = nodeProps.fontFamily;
      if (val && typeof val === 'object' && !Array.isArray(val)) return (val as Record<string, string>)[viewport] ?? '';
      return viewport === 'desktop' ? (val as string ?? '') : '';
    };
    const setValue = (newVal: string) => {
      setProp((p: Record<string, unknown>) => {
        const current = p.fontFamily;
        if (current && typeof current === 'object' && !Array.isArray(current)) {
          p.fontFamily = { ...(current as Record<string, unknown>), [viewport]: newVal };
        } else {
          p.fontFamily =
            viewport === 'desktop' ? newVal : { desktop: current as string ?? '', [viewport]: newVal };
        }
      });
    };
    const activeFonts = fonts.filter((f) => f.active).map((f) => f.name);
    const systemFonts = [
      'Inter, sans-serif',
      'Arial, sans-serif',
      'Helvetica, sans-serif',
      'Georgia, serif',
      'Times New Roman, serif',
      'Courier New, monospace',
      'system-ui, sans-serif',
    ];
    const allFonts = [...new Set([...systemFonts, ...activeFonts])];
    return (
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider">Police</span>
          <span className="text-[9px] bg-indigo-500/20 text-indigo-400 px-1 py-0.5 rounded font-mono font-bold uppercase">
            {viewport}
          </span>
        </div>
        <select
          value={getValue()}
          onChange={(e) => setValue(e.target.value)}
          className="w-full bg-[#151521] border border-[#252538] text-slate-200 rounded px-2 py-1.5 text-[11px] focus:outline-none focus:border-indigo-500"
        >
          <option value="">Police par défaut</option>
          {allFonts.map((f) => (
            <option key={f} value={f} style={{ fontFamily: f }}>
              {f}
            </option>
          ))}
        </select>
      </div>
    );
  };

  return (
    <div>
      {/* Selector viewports in panel */}
      <div className="flex justify-end gap-1.5 mb-3 bg-[#0d0d1a] border border-[#252538] rounded-lg p-1">
        {(['desktop', 'tablet', 'mobile'] as const).map((vp) => (
          <button
            key={vp}
            onClick={() => {
              setViewport(vp);
              window.dispatchEvent(new CustomEvent('god-viewport-change', { detail: vp }));
            }}
            className={`flex-1 py-1 rounded text-center transition-all flex items-center justify-center gap-1 ${
              viewport === vp
                ? 'bg-indigo-500 text-white font-bold shadow-md shadow-indigo-900/30'
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider">
              {vp === 'desktop' && '🖥️'}
              {vp === 'tablet' && '📱'}
              {vp === 'mobile' && '📱'}
              <span className="ml-1 text-[9px]">{vp}</span>
            </span>
          </button>
        ))}
      </div>

      <Section id="spacing" title="📐 Espacement">
        <FourSideInput
          label="Marge (margin)"
          keys={['marginTop', 'marginRight', 'marginBottom', 'marginLeft']}
        />
        <FourSideInput
          label="Rembourrage (padding)"
          keys={['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft']}
        />
      </Section>

      <Section id="layout" title="📐 Layout">
        <ResponsiveSelect
          label="Affichage"
          propKey="display"
          options={[
            { value: 'block', label: 'Block' },
            { value: 'flex', label: 'Flexbox' },
            { value: 'grid', label: 'CSS Grid' },
            { value: 'inline', label: 'Inline' },
            { value: 'inline-block', label: 'Inline-Block' },
            { value: 'none', label: 'Aucun' },
          ]}
        />
        <ResponsiveSelect
          label="Direction Flex"
          propKey="flexDirection"
          options={[
            { value: 'row', label: 'Ligne (row)' },
            { value: 'row-reverse', label: 'Ligne inversée' },
            { value: 'column', label: 'Colonne' },
            { value: 'column-reverse', label: 'Colonne inversée' },
          ]}
        />
        <ResponsiveSelect
          label="Wrap Flex"
          propKey="flexWrap"
          options={[
            { value: 'nowrap', label: 'Sans retour' },
            { value: 'wrap', label: 'Retour ligne' },
            { value: 'wrap-reverse', label: 'Retour inversé' },
          ]}
        />
        <ResponsiveSelect
          label="Justify Content"
          propKey="justifyContent"
          options={[
            { value: 'flex-start', label: 'Début' },
            { value: 'flex-end', label: 'Fin' },
            { value: 'center', label: 'Centré' },
            { value: 'space-between', label: 'Entre éléments' },
            { value: 'space-around', label: 'Autour éléments' },
            { value: 'space-evenly', label: 'Équiréparti' },
          ]}
        />
        <ResponsiveSelect
          label="Align Items"
          propKey="alignItems"
          options={[
            { value: 'stretch', label: 'Étiré' },
            { value: 'flex-start', label: 'Début' },
            { value: 'flex-end', label: 'Fin' },
            { value: 'center', label: 'Centré' },
            { value: 'baseline', label: 'Ligne de base' },
          ]}
        />
        <ResponsiveNumberInput label="Espace (gap)" propKey="gap" min={0} max={200} />
        <div className="grid grid-cols-2 gap-2">
          <ResponsiveNumberInput label="Flex Grow" propKey="flexGrow" min={0} max={10} step={1} />
          <ResponsiveNumberInput
            label="Flex Shrink"
            propKey="flexShrink"
            min={0}
            max={10}
            step={1}
          />
        </div>
        <ResponsiveTextInput
          label="Flex Basis"
          propKey="flexBasis"
          placeholder="auto, 50%, 200px"
        />
        <ResponsiveNumberInput label="Ordre (order)" propKey="order" min={-10} max={10} step={1} />
        <ResponsiveSelect
          label="Align Self"
          propKey="alignSelf"
          options={[
            { value: 'auto', label: 'Auto' },
            { value: 'flex-start', label: 'Début' },
            { value: 'flex-end', label: 'Fin' },
            { value: 'center', label: 'Centré' },
            { value: 'baseline', label: 'Ligne base' },
            { value: 'stretch', label: 'Étiré' },
          ]}
        />
        <div className="border-t border-[#252538] my-2" />
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider">
            Inverser ordre sur mobile
          </span>
          <button
            onClick={() =>
              setProp((p: Record<string, unknown>) => {
                p.reverseMobile = !p.reverseMobile;
              })
            }
            className={`text-[10px] font-bold px-2 py-1 rounded transition-all ${
              nodeProps.reverseMobile
                ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                : 'bg-[#151521] text-slate-500 border border-[#252538]'
            }`}
          >
            {nodeProps.reverseMobile ? 'ACTIF' : 'INACTIF'}
          </button>
        </div>
        <ResponsiveTextInput
          label="Grid Template Columns"
          propKey="gridTemplateColumns"
          placeholder="1fr 1fr, repeat(3,1fr)"
        />
        <ResponsiveTextInput
          label="Grid Template Rows"
          propKey="gridTemplateRows"
          placeholder="auto 1fr, 100px 200px"
        />
        <ResponsiveTextInput
          label="Place Items"
          propKey="placeItems"
          placeholder="center, stretch"
        />
      </Section>

      {/* Typography Section */}
      <Section id="typography" title="🔤 Typographie">
        <ResponsiveFontFamilyInput nodeProps={nodeProps} setProp={setProp} viewport={viewport} />
        <ResponsiveNumberInput label="Taille (px)" propKey="fontSize" min={0} max={200} />
        <ResponsiveSelect
          label="Poids"
          propKey="fontWeight"
          options={[
            { value: '100', label: 'Thin (100)' },
            { value: '200', label: 'Extra Light (200)' },
            { value: '300', label: 'Light (300)' },
            { value: '400', label: 'Normal (400)' },
            { value: '500', label: 'Medium (500)' },
            { value: '600', label: 'Semi Bold (600)' },
            { value: '700', label: 'Bold (700)' },
            { value: '800', label: 'Extra Bold (800)' },
            { value: '900', label: 'Black (900)' },
          ]}
        />
        <ResponsiveSelect
          label="Style"
          propKey="fontStyle"
          options={[
            { value: 'normal', label: 'Normal' },
            { value: 'italic', label: 'Italic' },
          ]}
        />
        <ResponsiveNumberInput
          label="Hauteur ligne"
          propKey="lineHeight"
          min={0}
          max={5}
          step={0.1}
        />
        <ResponsiveNumberInput
          label="Espace lettres (px)"
          propKey="letterSpacing"
          min={-5}
          max={20}
          step={0.5}
        />
        <div>
          <label className="block text-[10px] text-slate-500 mb-1 uppercase tracking-wider">
            Couleur texte
          </label>
          <div className="flex gap-2 items-center">
            <input
              type="color"
              value={nodeProps.fontColor ?? '#0f172a'}
              onChange={(e) =>
                setProp((p: Record<string, unknown>) => {
                  p.fontColor = e.target.value;
                })
              }
              className="w-10 h-8 rounded cursor-pointer bg-transparent border-0"
            />
            <input
              type="text"
              value={nodeProps.fontColor ?? '#0f172a'}
              onChange={(e) =>
                setProp((p: Record<string, unknown>) => {
                  p.fontColor = e.target.value;
                })
              }
              className="flex-1 bg-[#151521] border border-[#252538] text-slate-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>
        <ResponsiveSelect
          label="Alignement"
          propKey="textAlign"
          options={[
            { value: 'left', label: 'Gauche' },
            { value: 'center', label: 'Centré' },
            { value: 'right', label: 'Droite' },
            { value: 'justify', label: 'Justifié' },
          ]}
        />
      </Section>

      {/* Scroll Entrance Animations Section */}
      <Section id="animations" title="🎬 Animation entrée">
        <ResponsiveSelect
          label="Animation"
          propKey="entranceAnimation"
          options={getAnimationPresetOptions()}
        />
        <ResponsiveSelect
          label="Déclenchement"
          propKey="animationTrigger"
          options={[
            { value: 'viewport', label: 'Au scroll / visible' },
            { value: 'load', label: 'Au chargement' },
          ]}
        />
        <ResponsiveNumberInput
          label="Durée (ms)"
          propKey="animationDuration"
          min={0}
          max={5000}
          step={100}
        />
        <ResponsiveNumberInput
          label="Délai (ms)"
          propKey="animationDelay"
          min={0}
          max={5000}
          step={100}
        />
        <ResponsiveSelect
          label="Easing"
          propKey="animationEasing"
          options={BUILDER_ANIMATION_EASING_OPTIONS}
        />
        <ResponsiveSelect
          label="Répétition"
          propKey="animationRepeat"
          options={[
            { value: '1', label: '1 fois' },
            { value: '2', label: '2 fois' },
            { value: '3', label: '3 fois' },
            { value: 'infinite', label: 'Infini' },
          ]}
        />
        <ResponsiveSelect
          label="Direction"
          propKey="animationDirection"
          options={[
            { value: 'normal', label: 'Normale' },
            { value: 'reverse', label: 'Inversée' },
            { value: 'alternate', label: 'Alternée' },
            { value: 'alternate-reverse', label: 'Alternée inversée' },
          ]}
        />
        <ResponsiveSelect
          label="État final"
          propKey="animationFillMode"
          options={[
            { value: 'both', label: 'Conserver début + fin' },
            { value: 'forwards', label: 'Conserver fin' },
            { value: 'backwards', label: 'Conserver début' },
            { value: 'none', label: 'Aucun' },
          ]}
        />
      </Section>

      <Section id="border" title="🔲 Bordure">
        <div>
          <label className="block text-[10px] text-slate-500 mb-1 uppercase tracking-wider">
            Épaisseur (px)
          </label>
          <input
            type="number"
            min={0}
            max={20}
            value={nodeProps.borderWidth ?? 0}
            onChange={(e) =>
              setProp((p: Record<string, unknown>) => {
                p.borderWidth = parseInt(e.target.value) || 0;
              })
            }
            className="w-full bg-[#151521] border border-[#252538] text-slate-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-[10px] text-slate-500 mb-1 uppercase tracking-wider">
            Couleur
          </label>
          <div className="flex gap-2 items-center">
            <input
              type="color"
              value={nodeProps.borderColor ?? '#e2e8f0'}
              onChange={(e) =>
                setProp((p: Record<string, unknown>) => {
                  p.borderColor = e.target.value;
                })
              }
              className="w-10 h-8 rounded cursor-pointer bg-transparent border-0"
            />
            <input
              type="text"
              value={nodeProps.borderColor ?? '#e2e8f0'}
              onChange={(e) =>
                setProp((p: Record<string, unknown>) => {
                  p.borderColor = e.target.value;
                })
              }
              className="flex-1 bg-[#151521] border border-[#252538] text-slate-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>
        <div>
          <label className="block text-[10px] text-slate-500 mb-1 uppercase tracking-wider">
            Style
          </label>
          <select
            value={nodeProps.borderStyle ?? 'solid'}
            onChange={(e) =>
              setProp((p: Record<string, unknown>) => {
                p.borderStyle = e.target.value;
              })
            }
            className="w-full bg-[#151521] border border-[#252538] text-slate-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500"
          >
            <option value="solid">Solide</option>
            <option value="dashed">Tirets</option>
            <option value="dotted">Points</option>
            <option value="none">Aucune</option>
          </select>
        </div>
        <div>
          <label className="block text-[10px] text-slate-500 mb-1 uppercase tracking-wider">
            Arrondi (px)
          </label>
          <input
            type="number"
            min={0}
            max={100}
            value={nodeProps.borderRadius ?? 0}
            onChange={(e) =>
              setProp((p: Record<string, unknown>) => {
                p.borderRadius = parseInt(e.target.value) || 0;
              })
            }
            className="w-full bg-[#151521] border border-[#252538] text-slate-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>
      </Section>

      <Section id="effects" title="✨ Effets">
        <ResponsiveSelect
          label="Effet au survol"
          propKey="hoverEffect"
          options={BUILDER_HOVER_EFFECT_OPTIONS}
        />
        <ResponsiveNumberInput
          label="Durée survol (ms)"
          propKey="hoverDuration"
          min={80}
          max={2000}
          step={20}
        />
        <ResponsiveNumberInput
          label="Intensité survol"
          propKey="hoverIntensity"
          min={0}
          max={40}
          step={1}
        />
        <ResponsiveSelect
          label="Easing survol"
          propKey="hoverEasing"
          options={BUILDER_ANIMATION_EASING_OPTIONS}
        />
        <div>
          <label className="block text-[10px] text-slate-500 mb-1 uppercase tracking-wider">
            Couleur glow
          </label>
          <div className="flex gap-2 items-center">
            <input
              type="color"
              value={nodeProps.hoverGlowColor ?? '#2563eb'}
              onChange={(e) =>
                setProp((p: Record<string, unknown>) => {
                  p.hoverGlowColor = e.target.value;
                })
              }
              className="w-10 h-8 rounded cursor-pointer bg-transparent border-0"
            />
            <input
              type="text"
              value={nodeProps.hoverGlowColor ?? '#2563eb'}
              onChange={(e) =>
                setProp((p: Record<string, unknown>) => {
                  p.hoverGlowColor = e.target.value;
                })
              }
              className="flex-1 bg-[#151521] border border-[#252538] text-slate-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>
        <ResponsiveSelect
          label="Filtre visuel"
          propKey="filterEffect"
          options={BUILDER_FILTER_EFFECT_OPTIONS}
        />
        <ResponsiveNumberInput
          label="Intensité filtre"
          propKey="filterIntensity"
          min={0}
          max={200}
          step={5}
        />
        <div className="border-t border-[#252538] my-2" />
        <div>
          <label className="block text-[10px] text-slate-500 mb-1 uppercase tracking-wider">
            Opacité (%)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round((nodeProps.opacity ?? 1) * 100)}
              onChange={(e) =>
                setProp((p: Record<string, unknown>) => {
                  p.opacity = parseInt(e.target.value) / 100;
                })
              }
              className="flex-1 accent-indigo-500"
            />
            <span className="text-xs text-slate-300 w-8 text-right">
              {Math.round((nodeProps.opacity ?? 1) * 100)}%
            </span>
          </div>
        </div>
        <div>
          <label className="block text-[10px] text-slate-500 mb-1 uppercase tracking-wider">
            Ombre
          </label>
          <select
            value={nodeProps.boxShadow ?? 'none'}
            onChange={(e) =>
              setProp((p: Record<string, unknown>) => {
                p.boxShadow = e.target.value;
              })
            }
            className="w-full bg-[#151521] border border-[#252538] text-slate-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500"
          >
            <option value="none">Aucune</option>
            <option value="0 1px 3px rgba(0,0,0,0.12)">Légère (SM)</option>
            <option value="0 4px 6px rgba(0,0,0,0.15)">Douce (MD)</option>
            <option value="0 10px 25px rgba(0,0,0,0.20)">Prononcée (LG)</option>
            <option value="0 20px 50px rgba(0,0,0,0.30)">Dramatique (XL)</option>
            <option value="inset 0 2px 8px rgba(0,0,0,0.15)">Intérieure</option>
          </select>
        </div>
        <div className="border-t border-[#252538] my-2" />
        <div>
          <label className="block text-[10px] text-slate-500 mb-1.5 uppercase tracking-wider">
            Visibilité Responsive
          </label>
          <div className="flex gap-2">
            {(
              [
                { key: 'hideDesktop', vp: 'desktop', icon: '🖥️ Desktop' },
                { key: 'hideTablet', vp: 'tablet', icon: '📱 Tablet' },
                { key: 'hideMobile', vp: 'mobile', icon: '📱 Mobile' },
              ] as const
            ).map(({ key, vp, icon }) => {
              const isHidden = nodeProps[key] ?? false;
              return (
                <button
                  key={key}
                  onClick={() =>
                    setProp((p: Record<string, unknown>) => {
                      p[key] = !isHidden;
                    })
                  }
                  className={`flex-1 text-[10px] font-bold uppercase tracking-wider py-2 px-1 rounded transition-all ${
                    isHidden
                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      : 'bg-[#151521] text-slate-500 border border-[#252538] hover:text-slate-300'
                  }`}
                >
                  {isHidden ? '🙈 ' : '👁️ '}
                  {vp}
                </button>
              );
            })}
          </div>
        </div>
      </Section>

      {/* Display Conditions */}
      <Section id="conditions" title="Conditions d'affichage">
        <div className="space-y-2">
          <p className="text-[10px] text-slate-500">
            Le bloc n'est affiché que si TOUTES les conditions sont vraies.
          </p>
          {((nodeProps.conditions as Array<Record<string, string>>) || []).length === 0 && (
            <p className="text-[10px] text-slate-600 italic">
              Aucune condition — toujours affiché.
            </p>
          )}
          {((nodeProps.conditions as Array<Record<string, string>>) || []).map((c: Record<string, string>, i: number) => (
            <div key={i} className="bg-[#151521] rounded p-2 border border-[#252538] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-semibold uppercase">
                  Condition {i + 1}
                </span>
                <button
                  onClick={() =>
                    setProp((p: Record<string, unknown>) => {
                      const arr = [...(p.conditions || [])];
                      arr.splice(i, 1);
                      p.conditions = arr;
                    })
                  }
                  className="text-rose-400 text-[10px] hover:underline"
                >
                  Supprimer
                </button>
              </div>
              <select
                value={c.type}
                onChange={(e) =>
                  setProp((p: Record<string, unknown>) => {
                    const arr = [...(p.conditions || [])];
                    arr[i] = { ...arr[i], type: e.target.value };
                    p.conditions = arr;
                  })
                }
                className="w-full bg-[#0d0d1a] border border-[#252538] text-slate-200 rounded px-2 py-1 text-[11px] focus:outline-none focus:border-indigo-500"
              >
                <option value="role">Rôle utilisateur</option>
                <option value="device">Appareil</option>
                <option value="url">URL</option>
                <option value="queryParam">Paramètre URL</option>
                <option value="date">Date</option>
                <option value="loggedIn">Connecté</option>
                <option value="cookie">Cookie</option>
              </select>
              {c.type !== 'loggedIn' && (
                <div className="flex gap-1.5">
                  <select
                    value={c.operator}
                    onChange={(e) =>
                      setProp((p: Record<string, unknown>) => {
                        const arr = [...(p.conditions || [])];
                        arr[i] = { ...arr[i], operator: e.target.value };
                        p.conditions = arr;
                      })
                    }
                    className="w-2/5 bg-[#0d0d1a] border border-[#252538] text-slate-200 rounded px-1.5 py-1 text-[10px] focus:outline-none focus:border-indigo-500"
                  >
                    <option value="equals">=</option>
                    <option value="notEquals">≠</option>
                    <option value="contains">contient</option>
                    <option value="notContains">ne contient pas</option>
                    <option value="exists">existe</option>
                    <option value="notExists">n'existe pas</option>
                  </select>
                  <input
                    type={c.type === 'date' ? 'datetime-local' : 'text'}
                    value={c.value || ''}
                    onChange={(e) =>
                      setProp((p: Record<string, unknown>) => {
                        const arr = [...(p.conditions || [])];
                        arr[i] = { ...arr[i], value: e.target.value };
                        p.conditions = arr;
                      })
                    }
                    placeholder={
                      c.type === 'role'
                        ? 'admin'
                        : c.type === 'device'
                          ? 'mobile'
                          : c.type === 'queryParam'
                            ? 'nom_param'
                            : c.type === 'cookie'
                              ? 'nom_cookie'
                              : c.type === 'url'
                                ? '/page'
                                : 'valeur'
                    }
                    className="flex-1 bg-[#0d0d1a] border border-[#252538] text-slate-200 rounded px-2 py-1 text-[11px] focus:outline-none focus:border-indigo-500"
                  />
                </div>
              )}
            </div>
          ))}
          <button
            onClick={() =>
              setProp((p: Record<string, unknown>) => {
                const arr = [...(p.conditions || [])];
                arr.push({ id: 'c_' + Date.now(), type: 'role', operator: 'equals', value: '' });
                p.conditions = arr;
              })
            }
            className="w-full py-1.5 border border-dashed border-[#252538] rounded text-[11px] text-slate-500 hover:text-slate-300 hover:border-slate-500 transition-colors"
          >
            + Ajouter une condition
          </button>
        </div>
      </Section>
    </div>
  );
});

// ─────────────────────────────────────────────────────────
// ADVANCED PANEL (CSS class, ID, custom CSS)
// ─────────────────────────────────────────────────────────
const AdvancedPanel = React.memo(({ nodeProps, setProp }: { nodeProps: Record<string, unknown>; setProp: NodePropSetter }) => (
  <div className="space-y-3">
    <div>
      <label className="block text-[10px] text-slate-500 mb-1.5 uppercase tracking-wider">
        ID HTML
      </label>
      <input
        type="text"
        value={nodeProps.htmlId ?? ''}
        onChange={(e) =>
          setProp((p: Record<string, unknown>) => {
            p.htmlId = e.target.value;
          })
        }
        placeholder="mon-id-unique"
        className="w-full bg-[#151521] border border-[#252538] text-slate-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500 font-mono"
      />
    </div>
    <div>
      <label className="block text-[10px] text-slate-500 mb-1.5 uppercase tracking-wider">
        Classes CSS
      </label>
      <input
        type="text"
        value={nodeProps.extraClasses ?? ''}
        onChange={(e) =>
          setProp((p: Record<string, unknown>) => {
            p.extraClasses = e.target.value;
          })
        }
        placeholder="ma-classe autre-classe"
        className="w-full bg-[#151521] border border-[#252538] text-slate-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500 font-mono"
      />
    </div>
    <div>
      <label className="block text-[10px] text-slate-500 mb-1.5 uppercase tracking-wider">
        CSS personnalisé (inline)
      </label>
      <textarea
        rows={5}
        value={nodeProps.customInlineCss ?? ''}
        onChange={(e) =>
          setProp((p: Record<string, unknown>) => {
            p.customInlineCss = e.target.value;
          })
        }
        placeholder={'color: red;\nfont-size: 18px;'}
        className="w-full bg-[#151521] border border-[#252538] text-slate-200 rounded px-2 py-1.5 text-xs focus:outline-none focus:border-indigo-500 font-mono resize-y"
      />
    </div>
    <div>
      <label className="block text-[10px] text-slate-500 mb-1.5 uppercase tracking-wider">
        Effet au clic
      </label>
      <select
        value={String(nodeProps.pressEffect ?? 'none')}
        onChange={(e) =>
          setProp((p: Record<string, unknown>) => {
            p.pressEffect = e.target.value;
          })
        }
        className="w-full bg-[#151521] border border-[#252538] text-slate-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500"
      >
        {BUILDER_PRESS_EFFECT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
    <div>
      <label className="block text-[10px] text-slate-500 mb-1.5 uppercase tracking-wider">
        Intensité du clic ({String(nodeProps.pressIntensity ?? 4)}%)
      </label>
      <input
        type="range"
        min={1}
        max={15}
        value={Number(nodeProps.pressIntensity ?? 4)}
        onChange={(e) =>
          setProp((p: Record<string, unknown>) => {
            p.pressIntensity = parseInt(e.target.value);
          })
        }
        className="w-full accent-indigo-500"
      />
    </div>
    <div>
      <label className="block text-[10px] text-slate-500 mb-1.5 uppercase tracking-wider">
        Z-index
      </label>
      <input
        type="number"
        value={nodeProps.zIndex ?? 'auto'}
        onChange={(e) =>
          setProp((p: Record<string, unknown>) => {
            p.zIndex = e.target.value === '' ? 'auto' : parseInt(e.target.value);
          })
        }
        className="w-full bg-[#151521] border border-[#252538] text-slate-200 rounded px-2 py-1.5 text-sm focus:outline-none focus:border-indigo-500"
      />
    </div>
  </div>
));

// ─────────────────────────────────────────────────────────
// PAGE METADATA PANEL
// ─────────────────────────────────────────────────────────
const PageMetaPanel = React.memo(() => {
  const { pageData, updateMetadata } = useGodEditor();
  if (!pageData)
    return <div className="text-sm text-slate-500 italic p-4 text-center">Chargement...</div>;

  const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="space-y-1.5">
      <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </label>
      {children}
    </div>
  );

  const inputCls =
    'w-full bg-[#151521] border border-[#252538] rounded px-2 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500';

  return (
    <div className="space-y-4">
      {/* Publication */}
      <div className="flex items-center justify-between p-3 bg-gradient-to-r from-emerald-900/20 to-teal-900/20 border border-emerald-500/20 rounded-lg">
        <div>
          <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
            <Globe size={12} /> Publié
          </span>
          <span className="text-[10px] text-slate-400">Visible publiquement</span>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={pageData.isPublished}
            onChange={(e) => updateMetadata({ isPublished: e.target.checked })}
            className="sr-only peer"
          />
          <div className="w-9 h-5 bg-[#252538] rounded-full peer peer-checked:bg-emerald-600 transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4" />
        </label>
      </div>

      <Row label="Titre de la page">
        <input
          type="text"
          value={pageData.title}
          onChange={(e) => updateMetadata({ title: e.target.value })}
          className={inputCls}
        />
      </Row>
      <Row label="Slug (URL)">
        <input
          type="text"
          value={pageData.slug}
          onChange={(e) => updateMetadata({ slug: e.target.value })}
          className={`${inputCls} font-mono text-xs`}
        />
      </Row>
      <Row label="Statut">
        <select
          value={pageData.workflowStatus}
          onChange={(e) => updateMetadata({ workflowStatus: e.target.value as PageDataState['workflowStatus'] })}
          className={inputCls}
        >
          <option value="draft">📝 Brouillon</option>
          <option value="review">👁️ En revue</option>
          <option value="approved">✅ Approuvé</option>
          <option value="published">🚀 Publié</option>
          <option value="archived">📦 Archivé</option>
        </select>
      </Row>

      <div className="w-full h-px bg-[#252538]" />
      <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">SEO</p>

      <Row label="Meta description">
        <textarea
          rows={3}
          value={pageData.metaDescription}
          onChange={(e) => updateMetadata({ metaDescription: e.target.value })}
          className={`${inputCls} resize-none`}
          placeholder="Description pour les moteurs de recherche..."
        />
        <span
          className={`text-[10px] ${pageData.metaDescription.length > 160 ? 'text-red-400' : 'text-slate-500'}`}
        >
          {pageData.metaDescription.length}/160 caractères
        </span>
      </Row>
      <Row label="Mots-clés">
        <input
          type="text"
          value={pageData.metaKeywords}
          onChange={(e) => updateMetadata({ metaKeywords: e.target.value })}
          className={inputCls}
          placeholder="électricité, audit, sécurité"
        />
      </Row>
      <Row label="Robots">
        <select
          value={pageData.metaRobots}
          onChange={(e) => updateMetadata({ metaRobots: e.target.value })}
          className={inputCls}
        >
          <option value="index,follow">Index + Follow (défaut)</option>
          <option value="noindex,follow">No Index + Follow</option>
          <option value="index,nofollow">Index + No Follow</option>
          <option value="noindex,nofollow">No Index + No Follow</option>
        </select>
      </Row>

      <div className="w-full h-px bg-[#252538]" />
      <p className="text-[10px] text-purple-400 font-bold uppercase tracking-wider">
        Code personnalisé
      </p>

      <Row label="CSS personnalisé">
        <textarea
          rows={4}
          value={pageData.customCss}
          onChange={(e) => updateMetadata({ customCss: e.target.value })}
          className={`${inputCls} resize-y font-mono text-xs`}
          placeholder="/* styles CSS... */"
        />
      </Row>
      <Row label="JS personnalisé">
        <textarea
          rows={4}
          value={pageData.customJs}
          onChange={(e) => updateMetadata({ customJs: e.target.value })}
          className={`${inputCls} resize-y font-mono text-xs`}
          placeholder="// scripts JS..."
        />
      </Row>
    </div>
  );
});

// ─────────────────────────────────────────────────────────
// THEME CONFIGURATION PANEL
// ─────────────────────────────────────────────────────────
const ThemeConfigPanel = React.memo(() => {
  const { themeConfig, setThemeConfig, applyPreset, toggleMode } = useBuilderThemeStore();
  const mode = resolveThemeMode(themeConfig);

  const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div className="space-y-1.5">
      <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </label>
      {children}
    </div>
  );

  const inputCls =
    'w-full bg-[#151521] border border-[#252538] rounded px-2 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500';

  return (
    <div className="space-y-4">
      <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-lg">
        <span className="text-xs font-bold text-indigo-400 flex items-center gap-1">
          🎨 Thème Global
        </span>
        <span className="text-[10px] text-slate-400">
          Configurez les tokens de design appliqués à toute la page.
        </span>
      </div>

      <Row label="Mode d'affichage">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (mode !== 'light') toggleMode();
            }}
            className={`flex-1 rounded px-2 py-1.5 text-xs font-semibold border transition ${
              mode === 'light'
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-[#151521] text-slate-400 border-[#252538] hover:text-white'
            }`}
          >
            ☀️ Clair
          </button>
          <button
            type="button"
            onClick={() => {
              if (mode !== 'dark') toggleMode();
            }}
            className={`flex-1 rounded px-2 py-1.5 text-xs font-semibold border transition ${
              mode === 'dark'
                ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                : 'bg-[#151521] text-slate-400 border-[#252538] hover:text-white'
            }`}
          >
            🌙 Sombre
          </button>
        </div>
      </Row>

      <Row label="Palettes rapides">
        <div className="grid grid-cols-2 gap-1.5">
          {THEME_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className="flex items-center gap-2 rounded border border-[#252538] bg-[#151521] px-2 py-1.5 text-[10px] font-semibold text-slate-300 hover:border-indigo-500/50 hover:text-white transition"
              title={`Appliquer la palette ${preset.label}`}
            >
              <span className="flex shrink-0 gap-0.5">
                <span
                  className="h-3 w-3 rounded-full border border-black/20"
                  style={{ backgroundColor: preset.colors.primaryColor }}
                />
                <span
                  className="h-3 w-3 rounded-full border border-black/20"
                  style={{ backgroundColor: preset.colors.accentColor }}
                />
              </span>
              <span className="truncate">{preset.label}</span>
            </button>
          ))}
        </div>
      </Row>

      <Row label="Couleur Primaire">
        <div className="flex gap-2 items-center">
          <input
            type="color"
            value={themeConfig.primaryColor || '#2563eb'}
            onChange={(e) => setThemeConfig({ primaryColor: e.target.value })}
            className="w-10 h-8 rounded cursor-pointer bg-transparent border-0 shrink-0"
          />
          <input
            type="text"
            value={themeConfig.primaryColor || '#2563eb'}
            onChange={(e) => setThemeConfig({ primaryColor: e.target.value })}
            className={`${inputCls} font-mono text-xs`}
          />
        </div>
      </Row>

      <Row label="Couleur Secondaire">
        <div className="flex gap-2 items-center">
          <input
            type="color"
            value={themeConfig.secondaryColor || '#4f46e5'}
            onChange={(e) => setThemeConfig({ secondaryColor: e.target.value })}
            className="w-10 h-8 rounded cursor-pointer bg-transparent border-0 shrink-0"
          />
          <input
            type="text"
            value={themeConfig.secondaryColor || '#4f46e5'}
            onChange={(e) => setThemeConfig({ secondaryColor: e.target.value })}
            className={`${inputCls} font-mono text-xs`}
          />
        </div>
      </Row>

      <Row label="Couleur d'Accent">
        <div className="flex gap-2 items-center">
          <input
            type="color"
            value={themeConfig.accentColor || '#f59e0b'}
            onChange={(e) => setThemeConfig({ accentColor: e.target.value })}
            className="w-10 h-8 rounded cursor-pointer bg-transparent border-0 shrink-0"
          />
          <input
            type="text"
            value={themeConfig.accentColor || '#f59e0b'}
            onChange={(e) => setThemeConfig({ accentColor: e.target.value })}
            className={`${inputCls} font-mono text-xs`}
          />
        </div>
      </Row>

      <Row label="Fond de page">
        <div className="flex gap-2 items-center">
          <input
            type="color"
            value={themeConfig.surfaceColor || '#ffffff'}
            onChange={(e) => setThemeConfig({ surfaceColor: e.target.value })}
            className="w-10 h-8 rounded cursor-pointer bg-transparent border-0 shrink-0"
          />
          <input
            type="text"
            value={themeConfig.surfaceColor || '#ffffff'}
            onChange={(e) => setThemeConfig({ surfaceColor: e.target.value })}
            className={`${inputCls} font-mono text-xs`}
          />
        </div>
      </Row>

      <Row label="Couleur du Texte">
        <div className="flex gap-2 items-center">
          <input
            type="color"
            value={themeConfig.textColor || '#0f172a'}
            onChange={(e) => setThemeConfig({ textColor: e.target.value })}
            className="w-10 h-8 rounded cursor-pointer bg-transparent border-0 shrink-0"
          />
          <input
            type="text"
            value={themeConfig.textColor || '#0f172a'}
            onChange={(e) => setThemeConfig({ textColor: e.target.value })}
            className={`${inputCls} font-mono text-xs`}
          />
        </div>
      </Row>

      <Row label="Police de Caractères">
        <select
          value={themeConfig.fontFamily || 'Inter, sans-serif'}
          onChange={(e) => setThemeConfig({ fontFamily: e.target.value })}
          className={inputCls}
        >
          <option value="Inter, sans-serif">Inter</option>
          <option value="Roboto, sans-serif">Roboto</option>
          <option value="Poppins, sans-serif">Poppins</option>
          <option value="'Outfit', sans-serif">Outfit</option>
          <option value="'Montserrat', sans-serif">Montserrat</option>
          <option value="'Playfair Display', serif">Playfair Display</option>
        </select>
      </Row>

      <Row label="Arrondi Global (Border Radius)">
        <input
          type="text"
          value={themeConfig.borderRadius || '8px'}
          onChange={(e) => setThemeConfig({ borderRadius: e.target.value })}
          placeholder="8px"
          className={inputCls}
        />
      </Row>

      <Row label="Échelle d'Espacement">
        <select
          value={themeConfig.spacingScale || '1'}
          onChange={(e) => setThemeConfig({ spacingScale: e.target.value })}
          className={inputCls}
        >
          <option value="0.75">Compact (0.75x)</option>
          <option value="1">Normal (1.0x)</option>
          <option value="1.25">Grand (1.25x)</option>
          <option value="1.5">Large (1.5x)</option>
        </select>
      </Row>
    </div>
  );
});

// ─────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────
export const GodSettings = () => {
  const { actions, selected, isEnabled } = useEditor((state, query) => {
    const selectedSet = state.events.selected;
    const currentNodeId = selectedSet ? Array.from(selectedSet)[0] : null;
    let selected: {
      id: string | null;
      name: string;
      settings: React.ComponentType | undefined;
      nodeProps: Record<string, unknown>;
      isDeletable: boolean;
      setProp: NodePropSetter;
    } | undefined;

    if (currentNodeId && state.nodes[currentNodeId as string]) {
      const node = state.nodes[currentNodeId as string];
      selected = {
        id: currentNodeId,
        name: node.data.displayName || node.data.name,
        settings: node.related?.settings,
        nodeProps: node.data.props,
        isDeletable: query.node(currentNodeId as string).isDeletable(),
        setProp: (cb: (props: Record<string, unknown>) => void) => actions.setProp(currentNodeId as string, cb),
      };
    }

    return { selected, isEnabled: state.options.enabled };
  });

  const [tab, setTab] = useState<'content' | 'style' | 'advanced'>('content');
  const [pageTab, setPageTab] = useState<'meta' | 'theme'>('meta');

  const lockedNodes = useBuilderUiStore((state) => state.lockedNodes);
  const isLocked = selected ? lockedNodes[selected.id] : false;

  // ── Permissions RBAC builder ──
  const { canEditStyles, canDeleteBlocks, canEditContent } = useBuilderPermissions();

  if (!isEnabled) return null;

  return (
    <div className="w-80 bg-[#12121f] border-l border-[#252538] h-full flex flex-col shrink-0 text-white z-40">
      {/* Header */}
      <div className="h-12 flex items-center px-4 border-b border-[#252538] shrink-0 justify-between">
        <span className="text-slate-300 font-bold text-[11px] uppercase tracking-wider flex items-center gap-1.5">
          {selected ? (
            <>
              <Settings size={12} className="text-indigo-400" /> {selected.name}
            </>
          ) : (
            <>
              <FileText size={12} className="text-blue-400" /> Paramètres de page
            </>
          )}
        </span>
        {selected && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => actions.selectNode(undefined as unknown as string)}
              className="text-[10px] text-slate-500 hover:text-slate-300 px-2 py-1 rounded hover:bg-[#252538] transition-colors"
              title="Désélectionner (Escape)"
            >
              ✕ Page
            </button>
          </div>
        )}
      </div>

      {/* Block Tabs */}
      {selected ? (
        <div className="flex border-b border-[#252538] shrink-0 bg-[#0d0d1a]">
          <TabBtn
            label="Contenu"
            icon={AlignLeft}
            active={tab === 'content'}
            onClick={() => setTab('content')}
          />
          {/* Onglet Style — masqué si pas de droit edit_styles */}
          {canEditStyles && (
            <TabBtn
              label="Style"
              icon={Palette}
              active={tab === 'style'}
              onClick={() => setTab('style')}
            />
          )}
          {/* Onglet Avancé — masqué si pas de droit edit_styles */}
          {canEditStyles && (
            <TabBtn
              label="Avancé"
              icon={Code2}
              active={tab === 'advanced'}
              onClick={() => setTab('advanced')}
            />
          )}
        </div>
      ) : (
        <div className="flex border-b border-[#252538] shrink-0 bg-[#0d0d1a]">
          <TabBtn
            label="Métadonnées"
            icon={FileText}
            active={pageTab === 'meta'}
            onClick={() => setPageTab('meta')}
          />
          <TabBtn
            label="Thème Global"
            icon={Palette}
            active={pageTab === 'theme'}
            onClick={() => setPageTab('theme')}
          />
        </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
        {selected ? (
          <div className="flex flex-col gap-4">
            {isLocked && (
              <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 p-2.5 rounded text-xs flex items-start gap-2 mb-1">
                <span className="shrink-0 mt-0.5">🔒</span>
                <span>
                  Ce bloc est verrouillé. Déverrouillez-le depuis le navigateur de calques pour
                  modifier ses propriétés.
                </span>
              </div>
            )}

            {/* Locked inputs wrapper */}
            <div className={isLocked ? 'pointer-events-none opacity-40 select-none' : ''}>
              {tab === 'content' && (
                <>
                  {selected.settings ? (
                    React.createElement(selected.settings)
                  ) : (
                    <div className="text-sm text-slate-500 italic p-4 text-center border border-dashed border-[#252538] rounded-lg">
                      Aucune propriété de contenu pour ce bloc.
                    </div>
                  )}
                </>
              )}

              {tab === 'style' && (
                <SharedStylePanel nodeProps={selected.nodeProps} setProp={selected.setProp} />
              )}

              {tab === 'advanced' && (
                <AdvancedPanel nodeProps={selected.nodeProps} setProp={selected.setProp} />
              )}
            </div>

            {/* Delete/Duplicate controls — visibles seulement si canDeleteBlocks */}
            {selected.isDeletable && canDeleteBlocks && (
              <div className="pt-3 border-t border-[#252538] mt-2">
                <div className="flex gap-2">
                  <button
                    disabled={isLocked}
                    onClick={() => {
                      window.dispatchEvent(
                        new CustomEvent('god-duplicate-node', { detail: selected.id }),
                      );
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-indigo-500/10 text-indigo-400 rounded border border-indigo-500/20 hover:bg-indigo-500/20 text-xs font-semibold transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <Copy size={12} />
                    Dupliquer
                  </button>
                  <button
                    disabled={isLocked}
                    onClick={() => {
                      actions.delete(selected.id as string);
                      toast.success('Bloc supprimé');
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-rose-500/10 text-rose-400 rounded border border-rose-500/20 hover:bg-rose-500/20 text-xs font-semibold transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <Trash2 size={12} />
                    Supprimer
                  </button>
                </div>
              </div>
            )}

            {/* Message si accès lecture seule */}
            {!canEditContent && (
              <div className="mt-3 p-2.5 rounded bg-slate-700/20 border border-slate-600/30 text-slate-400 text-[10px] flex items-start gap-1.5">
                <span className="shrink-0">👁️</span>
                <span>Vous êtes en mode lecture seule. Contactez l'administrateur pour obtenir les droits d'édition.</span>
              </div>
            )}
          </div>
        ) : pageTab === 'meta' ? (
          <PageMetaPanel />
        ) : (
          <ThemeConfigPanel />
        )}
      </div>
    </div>
  );
};
