import React, { useMemo, useState } from 'react';
import { Download, Copy, Code2, FileCode2, Globe2, Braces, Check, Loader2 } from 'lucide-react';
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
  generateExport,
  type ExportFormat,
  type ExportResult,
  type ThemeExportConfig,
} from '@/lib/builder/export-engine';
import { useBuilderThemeStore } from '@/stores/builder-theme.store';

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  getStructure: () => unknown;
  pageTitle?: string;
}

const FORMATS: Array<{
  id: ExportFormat;
  label: string;
  description: string;
  icon: React.ReactNode;
  extension: string;
}> = [
  {
    id: 'react',
    label: 'Composant React',
    description: 'Fichier .tsx autonome, prêt à intégrer.',
    icon: <Code2 size={16} />,
    extension: 'tsx',
  },
  {
    id: 'html',
    label: 'HTML statique',
    description: 'Page HTML complète avec styles inclus.',
    icon: <Globe2 size={16} />,
    extension: 'html',
  },
  {
    id: 'wordpress',
    label: 'Thème WordPress',
    description: 'style.css, functions.php, index.php, page.php.',
    icon: <FileCode2 size={16} />,
    extension: 'php',
  },
  {
    id: 'json',
    label: 'Structure JSON',
    description: 'Sauvegarde de la structure et du thème.',
    icon: <Braces size={16} />,
    extension: 'json',
  },
];

const downloadFile = (filename: string, content: string) => {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
};

export const ExportDialog = ({ open, onOpenChange, getStructure, pageTitle }: ExportDialogProps) => {
  const themeConfig = useBuilderThemeStore((state) => state.themeConfig);
  const [format, setFormat] = useState<ExportFormat>('react');
  const [result, setResult] = useState<ExportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [title, setTitle] = useState(pageTitle || 'Page PROQUELEC');

  const exportTheme = useMemo<ThemeExportConfig>(
    () => ({
      primaryColor: themeConfig.primaryColor,
      secondaryColor: themeConfig.secondaryColor,
      accentColor: themeConfig.accentColor,
      surfaceColor: themeConfig.surfaceColor,
      textColor: themeConfig.textColor,
      fontFamily: themeConfig.fontFamily,
      borderRadius: themeConfig.borderRadius,
      spacingScale: themeConfig.spacingScale,
      mode: themeConfig.mode === 'dark' ? 'dark' : 'light',
    }),
    [themeConfig],
  );

  const handleGenerate = () => {
    setGenerating(true);
    setError(null);
    try {
      const structure = getStructure();
      const next = generateExport(structure, {
        format,
        title: title.trim() || 'Page PROQUELEC',
        componentName: 'ExportedPage',
        theme: exportTheme,
      });
      setResult(next);
      setCopied(false);
      toast.success(`Export ${format.toUpperCase()} généré (${next.blockCount} blocs).`);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'Export impossible.');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.code);
      setCopied(true);
      toast.success('Code copié dans le presse-papier.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Impossible de copier le code.');
    }
  };

  const handleDownload = () => {
    if (!result) return;
    if (result.format === 'wordpress' && result.files) {
      Object.entries(result.files).forEach(([name, content], index) => {
        window.setTimeout(() => downloadFile(name, content), index * 180);
      });
      toast.success('Fichiers du thème WordPress téléchargés.');
      return;
    }
    downloadFile(result.filename, result.code);
    toast.success(`Fichier ${result.filename} téléchargé.`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl w-[94vw] h-[88vh] bg-[#0c0c14] border border-[#252538] text-white flex flex-col p-6 rounded-xl shadow-2xl">
        <DialogHeader className="border-b border-[#252538] pb-3">
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <Download size={20} className="text-emerald-400" />
            Exporter la page
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Générez un code propre et autonome depuis la structure Craft.js actuelle.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)] flex-1 min-h-0">
          <div className="space-y-2 overflow-y-auto pr-1">
            <div className="space-y-1">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Nom de la page
              </label>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="w-full rounded-lg border border-[#252538] bg-[#151521] px-3 py-2 text-sm text-white outline-none focus:border-emerald-500"
                placeholder="Page PROQUELEC"
              />
            </div>

            <div className="pt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Format
            </div>
            {FORMATS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setFormat(item.id);
                  setResult(null);
                }}
                className={`w-full rounded-lg border p-3 text-left transition ${
                  format === item.id
                    ? 'border-emerald-500/60 bg-emerald-500/10'
                    : 'border-[#252538] bg-[#11111c] hover:border-slate-600'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <span className={format === item.id ? 'text-emerald-400' : 'text-slate-400'}>
                    {item.icon}
                  </span>
                  {item.label}
                </div>
                <p className="mt-1 text-[11px] leading-4 text-slate-500">{item.description}</p>
              </button>
            ))}

            <div className="pt-2 flex flex-col gap-2">
              <Button
                onClick={handleGenerate}
                disabled={generating}
                className="bg-emerald-600 text-white hover:bg-emerald-500"
              >
                {generating ? <Loader2 size={14} className="mr-2 animate-spin" /> : <Download size={14} className="mr-2" />}
                Générer l’export
              </Button>
              {result && (
                <>
                  <Button
                    variant="outline"
                    onClick={handleCopy}
                    className="border-[#252538] bg-[#151521] text-slate-200 hover:bg-[#1f1f35]"
                  >
                    {copied ? <Check size={14} className="mr-2 text-emerald-400" /> : <Copy size={14} className="mr-2" />}
                    {copied ? 'Copié' : 'Copier le code'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleDownload}
                    className="border-[#252538] bg-[#151521] text-slate-200 hover:bg-[#1f1f35]"
                  >
                    <Download size={14} className="mr-2 text-emerald-400" />
                    Télécharger
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="min-h-0 flex flex-col rounded-lg border border-[#252538] bg-[#07070a]">
            <div className="flex items-center justify-between border-b border-[#252538] px-3 py-2 text-[11px] text-slate-400">
              <span className="font-mono">
                {result ? result.filename : 'Aperçu du code'}
              </span>
              {result && (
                <span className="rounded bg-emerald-500/10 px-2 py-0.5 font-semibold text-emerald-400">
                  {result.blockCount} blocs
                </span>
              )}
            </div>
            <pre className="flex-1 overflow-auto p-3 text-[11px] leading-5 text-slate-300">
              {error ? (
                <span className="text-rose-400">⚠ {error}</span>
              ) : result ? (
                result.code
              ) : (
                <span className="text-slate-600">
                  Choisissez un format, puis cliquez sur « Générer l’export ».
                </span>
              )}
            </pre>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
