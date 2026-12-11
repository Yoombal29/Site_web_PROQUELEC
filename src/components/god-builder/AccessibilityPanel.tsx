import React, { useCallback, useEffect, useState } from 'react';
import { useEditor } from '@craftjs/core';
import {
  Accessibility,
  RefreshCw,
  Copy,
  AlertTriangle,
  XCircle,
  Info,
  Wand2,
} from 'lucide-react';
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
  auditCraftDocument,
  reportToMarkdown,
  A11Y_RULE_LABELS,
  type A11yIssue,
  type A11yReport,
  type A11ySeverity,
} from '@/lib/builder/a11y-audit';
import { useBuilderThemeStore } from '@/stores/builder-theme.store';

interface AccessibilityPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SEVERITY_STYLES: Record<A11ySeverity, string> = {
  error: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  warning: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  info: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
};

const SEVERITY_ICONS: Record<A11ySeverity, React.ReactNode> = {
  error: <XCircle size={13} />,
  warning: <AlertTriangle size={13} />,
  info: <Info size={13} />,
};

const SEVERITY_LABELS: Record<A11ySeverity, string> = {
  error: 'Erreur',
  warning: 'Avertissement',
  info: 'Information',
};

export const AccessibilityPanel = ({ open, onOpenChange }: AccessibilityPanelProps) => {
  const { actions, query } = useEditor((state) => ({ enabled: state.options.enabled }));
  const { themeConfig, setThemeConfig } = useBuilderThemeStore();
  const [report, setReport] = useState<A11yReport | null>(null);

  const runAudit = useCallback(() => {
    try {
      const structure = query.serialize();
      const next = auditCraftDocument(structure, {
        primaryColor: themeConfig.primaryColor,
        surfaceColor: themeConfig.surfaceColor,
        textColor: themeConfig.textColor,
      });
      setReport(next);
    } catch (error) {
      console.error('[A11y] audit error', error);
      toast.error('Audit impossible sur cette page.');
    }
  }, [query, themeConfig.primaryColor, themeConfig.surfaceColor, themeConfig.textColor]);

  useEffect(() => {
    if (open) runAudit();
  }, [open, runAudit]);

  const handleSelect = (issue: A11yIssue) => {
    if (issue.nodeId === 'theme') return;
    try {
      actions.selectNode(issue.nodeId);
    } catch {
      /* node may have been removed */
    }
  };

  const handleFix = (issue: A11yIssue) => {
    const color = issue.meta?.accessibleColor;
    if (!color) return;

    if (issue.nodeId === 'theme') {
      setThemeConfig({ primaryColor: color });
      toast.success('Couleur primaire du thème ajustée.');
      runAudit();
      return;
    }

    try {
      actions.setProp(issue.nodeId, (props: Record<string, unknown>) => {
        if (typeof props.textColor === 'string') props.textColor = color;
        else if (typeof props.color === 'string') props.color = color;
        else props.textColor = color;
      });
      toast.success('Couleur corrigée sur le bloc.');
      runAudit();
    } catch {
      toast.error('Correction impossible sur ce bloc.');
    }
  };

  const handleCopy = async () => {
    if (!report) return;
    try {
      await navigator.clipboard.writeText(reportToMarkdown(report));
      toast.success('Rapport copié dans le presse-papier.');
    } catch {
      toast.error('Copie impossible.');
    }
  };

  const scoreColor = !report
    ? 'text-slate-400'
    : report.score >= 80
      ? 'text-emerald-400'
      : report.score >= 50
        ? 'text-amber-400'
        : 'text-rose-400';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl w-[94vw] max-h-[90vh] overflow-y-auto bg-[#0c0c14] border border-[#252538] text-white p-6 rounded-xl shadow-2xl">
        <DialogHeader className="border-b border-[#252538] pb-3">
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <Accessibility size={20} className="text-sky-400" />
            Accessibilité WCAG
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Vérifiez les contrastes, les alternatives d’images, les libellés et la structure des
            titres.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-[#252538] bg-[#11111c] p-4">
          <div className="text-center">
            <div className={`text-3xl font-black ${scoreColor}`}>{report ? report.score : '—'}</div>
            <div className="text-[9px] uppercase tracking-wider text-slate-500">score /100</div>
          </div>
          <div className="flex-1 space-y-2">
            <div className="h-2 overflow-hidden rounded-full bg-[#1f1f35]">
              <div
                className={`h-full rounded-full transition-all ${
                  report && report.score >= 80
                    ? 'bg-emerald-500'
                    : report && report.score >= 50
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                }`}
                style={{ width: `${report ? report.score : 0}%` }}
              />
            </div>
            <div className="flex flex-wrap gap-2 text-[10px] font-semibold">
              <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-rose-300">
                {report?.counts.error ?? 0} erreurs
              </span>
              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-amber-300">
                {report?.counts.warning ?? 0} avertissements
              </span>
              <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-sky-300">
                {report?.counts.info ?? 0} infos
              </span>
              <span className="rounded-full border border-[#252538] px-2 py-0.5 text-slate-400">
                {report?.checkedNodes ?? 0} blocs analysés
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={runAudit}
              className="border-[#252538] bg-[#151521] text-slate-200 hover:bg-[#1f1f35]"
            >
              <RefreshCw size={13} className="mr-1.5 text-sky-400" />
              Relancer
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="border-[#252538] bg-[#151521] text-slate-200 hover:bg-[#1f1f35]"
            >
              <Copy size={13} className="mr-1.5 text-slate-400" />
              Rapport
            </Button>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {!report || report.issues.length === 0 ? (
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-6 text-center text-sm text-emerald-300">
              🎉 Aucun problème détecté. La page respecte les vérifications de base.
            </div>
          ) : (
            report.issues.map((issue) => (
              <div
                key={issue.id}
                className={`rounded-lg border p-3 ${SEVERITY_STYLES[issue.severity]}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelect(issue)}
                    className="flex min-w-0 flex-1 items-start gap-2 text-left"
                  >
                    <span className="mt-0.5 shrink-0">{SEVERITY_ICONS[issue.severity]}</span>
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                        {A11Y_RULE_LABELS[issue.rule]}
                        <span className="rounded bg-black/20 px-1 py-0.5 text-[9px] font-semibold uppercase">
                          {SEVERITY_LABELS[issue.severity]}
                        </span>
                        <span className="text-[9px] font-normal opacity-70">{issue.wcag}</span>
                      </span>
                      <span className="mt-1 block text-[11px] leading-4 text-slate-300">
                        {issue.message}
                      </span>
                      <span className="mt-1 block text-[10px] leading-4 text-slate-400">
                        💡 {issue.suggestion}
                      </span>
                      <span className="mt-1 block text-[9px] font-mono opacity-60">
                        {issue.nodeName} · {issue.nodeId}
                      </span>
                    </span>
                  </button>
                  {issue.rule === 'contrast' && issue.meta?.accessibleColor && (
                    <Button
                      size="sm"
                      onClick={() => handleFix(issue)}
                      className="shrink-0 bg-emerald-600 text-white hover:bg-emerald-500"
                      title={`Appliquer ${issue.meta.accessibleColor}`}
                    >
                      <Wand2 size={12} className="mr-1" />
                      Corriger
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
