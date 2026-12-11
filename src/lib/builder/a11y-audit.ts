/**
 * a11y-audit.ts — Audit d'accessibilité WCAG d'une page Craft.js.
 *
 * Vérifie les points les plus impactants et actionnables dans un builder :
 * alternatives d'images, textes de liens/boutons, hiérarchie des titres,
 * contraste des couleurs, libellés de formulaires et liens dangereux.
 */

import { contrastRatio, ensureAccessibleColor, formatContrast, wcagLevel } from './color';
import { normalizeCraftDocument, nodeChildren, nodeType, type CraftDocument } from './export-engine';

export type A11ySeverity = 'error' | 'warning' | 'info';

export type A11yRule =
  | 'image-alt'
  | 'link-text'
  | 'heading-order'
  | 'contrast'
  | 'form-label'
  | 'unsafe-link'
  | 'empty-block';

export interface A11yIssue {
  id: string;
  nodeId: string;
  nodeName: string;
  rule: A11yRule;
  severity: A11ySeverity;
  wcag: string;
  message: string;
  suggestion: string;
  meta?: {
    foreground?: string;
    background?: string;
    ratio?: number;
    required?: number;
    accessibleColor?: string;
  };
}

export interface A11yReport {
  issues: A11yIssue[];
  counts: Record<A11ySeverity, number>;
  score: number;
  checkedNodes: number;
  passed: boolean;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const stringProp = (props: Record<string, unknown>, keys: string[]): string => {
  for (const key of keys) {
    const value = props[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
};

const hasText = (props: Record<string, unknown>, keys: string[]): boolean =>
  stringProp(props, keys).length > 0;

/**
 * Vérifie un couple texte/fond et renvoie un diagnostic exploitable.
 */
export function checkContrast(
  foreground: string,
  background: string,
  isLargeText = false,
): { ratio: number; level: ReturnType<typeof wcagLevel>; required: number; accessibleColor: string } {
  const ratio = contrastRatio(foreground, background);
  const required = isLargeText ? 3 : 4.5;
  return {
    ratio,
    level: wcagLevel(ratio, isLargeText),
    required,
    accessibleColor: ensureAccessibleColor(foreground, background, required),
  };
}

export function auditCraftDocument(
  input: unknown,
  theme?: { primaryColor?: string; surfaceColor?: string; textColor?: string },
): A11yReport {
  const doc = normalizeCraftDocument(input);
  const issues: A11yIssue[] = [];
  let checkedNodes = 0;

  const addIssue = (
    nodeId: string,
    nodeName: string,
    rule: A11yRule,
    severity: A11ySeverity,
    wcag: string,
    message: string,
    suggestion: string,
    meta?: A11yIssue['meta'],
  ) => {
    issues.push({
      id: `${rule}:${nodeId}:${issues.length}`,
      nodeId,
      nodeName,
      rule,
      severity,
      wcag,
      message,
      suggestion,
      meta,
    });
  };

  const visit = (id: string) => {
    const node = doc.nodes[id];
    if (!node || node.hidden) return;
    const type = nodeType(node);
    const props = node.props ?? {};
    const children = nodeChildren(node);

    if (id !== doc.rootId) checkedNodes += 1;

    switch (type) {
      case 'ImageBlock': {
        const src = stringProp(props, ['src', 'url']);
        const alt = stringProp(props, ['alt', 'imageAlt']);
        if (src && !alt) {
          addIssue(
            id,
            type,
            'image-alt',
            'error',
            'WCAG 1.1.1',
            'Image sans texte alternatif.',
            'Renseignez une description courte de l’image (ou alt="" si elle est décorative).',
          );
        }
        break;
      }
      case 'ButtonBlock': {
        const label = stringProp(props, ['label', 'text']);
        if (!label) {
          addIssue(
            id,
            type,
            'link-text',
            'error',
            'WCAG 2.4.4',
            'Bouton sans texte accessible.',
            'Ajoutez un libellé explicite au bouton.',
          );
        }
        const href = stringProp(props, ['href']);
        if (/^javascript:/i.test(href)) {
          addIssue(
            id,
            type,
            'unsafe-link',
            'error',
            'WCAG 4.1.2',
            'Lien JavaScript potentiellement inaccessible.',
            'Utilisez une URL classique ou un vrai bouton avec gestionnaire d’événement.',
          );
        }
        break;
      }
      case 'FormBlock': {
        const submit = stringProp(props, ['submitText', 'ctaLabel']);
        if (!submit) {
          addIssue(
            id,
            type,
            'form-label',
            'warning',
            'WCAG 3.3.2',
            'Formulaire sans libellé de soumission.',
            'Ajoutez un texte explicite au bouton d’envoi.',
          );
        }
        break;
      }
      case 'HeroBlock':
      case 'ElectricHeroBlock': {
        const headline = stringProp(props, ['headline', 'title']);
        if (!headline) {
          addIssue(
            id,
            type,
            'heading-order',
            'warning',
            'WCAG 1.3.1',
            'Hero sans titre principal.',
            'Ajoutez un titre H1 décrivant clairement la page.',
          );
        }
        break;
      }
      default:
        break;
    }

    // Contraste texte/fond déclaré sur le bloc.
    const background = stringProp(props, ['backgroundColor', 'background', 'bgColor']);
    const foreground = stringProp(props, ['textColor', 'fontColor', 'color']);
    if (background && foreground) {
      const result = checkContrast(foreground, background);
      if (result.ratio < result.required) {
        addIssue(
          id,
          type,
          'contrast',
          'error',
          'WCAG 1.4.3',
          `Contraste insuffisant (${formatContrast(result.ratio)}, minimum ${result.required}:1).`,
          `Utilisez une couleur de texte plus contrastée (ex. ${result.accessibleColor}).`,
          {
            foreground,
            background,
            ratio: result.ratio,
            required: result.required,
            accessibleColor: result.accessibleColor,
          },
        );
      }
    }

    // Contraste de la couleur d'accent utilisée comme texte sur le fond du bloc.
    const accent = stringProp(props, ['accentColor']);
    if (background && accent && ['ElectricComplianceBlock', 'ElectricServicesBlock', 'ElectricProjectsBlock'].includes(type)) {
      const result = checkContrast(accent, background);
      if (result.ratio < 3) {
        addIssue(
          id,
          type,
          'contrast',
          'warning',
          'WCAG 1.4.11',
          `Couleur d’accent peu visible sur le fond (${formatContrast(result.ratio)}).`,
          `Renforcez le contraste de l’accent (ex. ${result.accessibleColor}).`,
          {
            foreground: accent,
            background,
            ratio: result.ratio,
            required: 3,
            accessibleColor: result.accessibleColor,
          },
        );
      }
    }

    // Bloc totalement vide.
    if (
      id !== doc.rootId &&
      children.length === 0 &&
      !hasText(props, ['text', 'content', 'html', 'title', 'headline', 'label']) &&
      !['SpacerBlock', 'DividerBlock', 'ImageBlock', 'VideoBlock'].includes(type)
    ) {
      addIssue(
        id,
        type,
        'empty-block',
        'info',
        '—',
        'Bloc vide sans contenu visible.',
        'Supprimez-le ou ajoutez du contenu.',
      );
    }

    children.forEach(visit);
  };

  visit(doc.rootId);

  // Contraste du thème global.
  const primary = theme?.primaryColor;
  const surface = theme?.surfaceColor || '#ffffff';
  if (primary) {
    const result = checkContrast(primary, surface);
    if (result.ratio < 4.5) {
      addIssue(
        'theme',
        'Thème global',
        'contrast',
        'warning',
        'WCAG 1.4.3',
        `La couleur primaire du thème manque de contraste sur le fond (${formatContrast(result.ratio)}).`,
        `Choisissez une couleur primaire plus sombre (ex. ${result.accessibleColor}).`,
        {
          foreground: primary,
          background: surface,
          ratio: result.ratio,
          required: 4.5,
          accessibleColor: result.accessibleColor,
        },
      );
    }
  }

  const counts: Record<A11ySeverity, number> = { error: 0, warning: 0, info: 0 };
  for (const issue of issues) counts[issue.severity] += 1;

  const penalty = counts.error * 12 + counts.warning * 5 + counts.info * 1;
  const score = Math.max(0, Math.min(100, 100 - penalty));

  return {
    issues: issues.sort((a, b) => {
      const order: Record<A11ySeverity, number> = { error: 0, warning: 1, info: 2 };
      return order[a.severity] - order[b.severity];
    }),
    counts,
    score,
    checkedNodes,
    passed: counts.error === 0,
  };
}

/** Libellés lisibles pour l'UI. */
export const A11Y_RULE_LABELS: Record<A11yRule, string> = {
  'image-alt': 'Alternative d’image',
  'link-text': 'Texte du lien',
  'heading-order': 'Hiérarchie des titres',
  contrast: 'Contraste des couleurs',
  'form-label': 'Libellés de formulaire',
  'unsafe-link': 'Lien dangereux',
  'empty-block': 'Bloc vide',
};

export function reportToMarkdown(report: A11yReport): string {
  const lines = [
    `# Audit accessibilité — score ${report.score}/100`,
    '',
    `- Erreurs : ${report.counts.error}`,
    `- Avertissements : ${report.counts.warning}`,
    `- Informations : ${report.counts.info}`,
    `- Blocs analysés : ${report.checkedNodes}`,
    '',
  ];

  if (report.issues.length === 0) {
    lines.push('Aucun problème détecté. 🎉');
    return lines.join('\n');
  }

  for (const issue of report.issues) {
    lines.push(`## [${issue.severity.toUpperCase()}] ${A11Y_RULE_LABELS[issue.rule]} (${issue.wcag})`);
    lines.push(`- Bloc : ${issue.nodeName} (${issue.nodeId})`);
    lines.push(`- Problème : ${issue.message}`);
    lines.push(`- Correction : ${issue.suggestion}`);
    lines.push('');
  }

  return lines.join('\n');
}

export type { CraftDocument };
