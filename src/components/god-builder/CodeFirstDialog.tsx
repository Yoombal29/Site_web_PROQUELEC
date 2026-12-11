import React, { lazy, Suspense, useEffect, useState } from 'react';
import { useEditor } from '@craftjs/core';
import { Braces, Eye, Copy, RotateCcw, Check, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { generateExport } from '@/lib/builder/export-engine';
import { useBuilderThemeStore } from '@/stores/builder-theme.store';

const LazyMonacoEditor = lazy(() => import('@monaco-editor/react'));

interface CodeFirstDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CodeFirstDialog = ({ open, onOpenChange }: CodeFirstDialogProps) => {
  const { actions, query } = useEditor((state) => ({ enabled: state.options.enabled }));
  const themeConfig = useBuilderThemeStore((state) => state.themeConfig);

  const [jsonText, setJsonText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [previewHtml, setPreviewHtml] = useState('');
  const [applied, setApplied] = useState(false);

  // Synchronise l'éditeur avec la structure courante à l'ouverture.
  useEffect(() => {
    if (!open) return;
    try {
      const serialized = query.serialize();
      const parsed = typeof serialized === 'string' ? JSON.parse(serialized) : serialized;
      setJsonText(JSON.stringify(parsed, null, 2));
      setError(null);
      setApplied(false);
      setPreviewHtml('');
    } catch (err) {
      setError('Impossible de lire la structure actuelle.');
    }
  }, [open, query]);

  const parseJson = (): unknown | null => {
    try {
      const parsed = JSON.parse(jsonText);
      setError(null);
      return parsed;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'JSON invalide.');
      return null;
    }
  };

  const handleFormat = () => {
    const parsed = parseJson();
    if (parsed === null) return;
    setJsonText(JSON.stringify(parsed, null, 2));
    toast.success('JSON formaté.');
  };

  const handleRefresh = () => {
    try {
      const serialized = query.serialize();
      const parsed = typeof serialized === 'string' ? JSON.parse(serialized) : serialized;
      setJsonText(JSON.stringify(parsed, null, 2));
      setError(null);
      setPreviewHtml('');
      toast.info('Structure rechargée depuis le builder.');
    } catch {
      toast.error('Lecture de la structure impossible.');
    }
  };

  const handlePreview = () => {
    const parsed = parseJson();
    if (parsed === null) return;
    try {
      const html = generateExport(parsed, {
        format: 'html',
        title: 'Aperçu',
        theme: {
          primaryColor: themeConfig.primaryColor,
          secondaryColor: themeConfig.secondaryColor,
          accentColor: themeConfig.accentColor,
          surfaceColor: themeConfig.surfaceColor,
          textColor: themeConfig.textColor,
          fontFamily: themeConfig.fontFamily,
          borderRadius: themeConfig.borderRadius,
          spacingScale: themeConfig.spacingScale,
          mode: themeConfig.mode === 'dark' ? 'dark' : 'light',
        },
      });
      setPreviewHtml(html.code);
      toast.success('Aperçu généré.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Aperçu impossible.');
    }
  };

  const handleApply = () => {
    const parsed = parseJson();
    if (parsed === null) return;
    try {
      actions.deserialize(parsed as Parameters<typeof actions.deserialize>[0]);
      setApplied(true);
      toast.success('Structure appliquée au builder.');
    } catch (err) {
      console.error('[CodeFirst] deserialize error', err);
      setError('Structure invalide : application impossible.');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonText);
      toast.success('JSON copié.');
    } catch {
      toast.error('Copie impossible.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl w-[96vw] h-[90vh] bg-[#0c0c14] border border-[#252538] text-white flex flex-col p-6 rounded-xl shadow-2xl">
        <DialogHeader className="border-b border-[#252538] pb-3">
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <Braces size={20} className="text-sky-400" />
            Mode code-first
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Éditez la structure JSON directement et visualisez le rendu en temps réel.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={handleRefresh}
            className="border-[#252538] bg-[#151521] text-slate-200 hover:bg-[#1f1f35]"
          >
            <RotateCcw size={14} className="mr-1.5 text-amber-400" />
            Recharger
          </Button>
          <Button
            variant="outline"
            onClick={handleFormat}
            className="border-[#252538] bg-[#151521] text-slate-200 hover:bg-[#1f1f35]"
          >
            <Braces size={14} className="mr-1.5 text-sky-400" />
            Formater
          </Button>
          <Button
            variant="outline"
            onClick={handlePreview}
            className="border-[#252538] bg-[#151521] text-slate-200 hover:bg-[#1f1f35]"
          >
            <Eye size={14} className="mr-1.5 text-emerald-400" />
            Aperçu
          </Button>
          <Button
            variant="outline"
            onClick={handleCopy}
            className="border-[#252538] bg-[#151521] text-slate-200 hover:bg-[#1f1f35]"
          >
            <Copy size={14} className="mr-1.5 text-slate-400" />
            Copier
          </Button>
          <div className="ml-auto flex items-center gap-2">
            {applied && (
              <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                <Check size={12} /> Appliqué
              </span>
            )}
            <Button
              onClick={handleApply}
              className="bg-sky-600 text-white hover:bg-sky-500"
            >
              Appliquer au builder
            </Button>
          </div>
        </div>

        {error && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[11px] text-rose-300">
            <AlertTriangle size={14} className="mt-0.5 shrink-0" />
            <span className="font-mono">{error}</span>
          </div>
        )}

        <div className="mt-3 grid flex-1 min-h-0 gap-3 lg:grid-cols-2">
          <div className="min-h-0 overflow-hidden rounded-lg border border-[#252538] bg-[#07070a]">
            <Suspense
              fallback={
                <div className="flex h-full items-center justify-center text-slate-500">
                  Chargement de l’éditeur…
                </div>
              }
            >
              <LazyMonacoEditor
                height="100%"
                language="json"
                theme="vs-dark"
                value={jsonText}
                onChange={(value) => setJsonText(value || '')}
                options={{
                  minimap: { enabled: false },
                  fontSize: 12,
                  wordWrap: 'on',
                  automaticLayout: true,
                  formatOnPaste: true,
                  tabSize: 2,
                }}
              />
            </Suspense>
          </div>
          <div className="min-h-0 overflow-hidden rounded-lg border border-[#252538] bg-white">
            {previewHtml ? (
              <iframe
                title="Aperçu de la page"
                className="h-full w-full"
                srcDoc={previewHtml}
                sandbox=""
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-slate-400">
                <Eye size={28} className="text-slate-300" />
                <p className="text-xs">
                  Cliquez sur « Aperçu » pour générer un rendu HTML de la structure éditée.
                </p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
