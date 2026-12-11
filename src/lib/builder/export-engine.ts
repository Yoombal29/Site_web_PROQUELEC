/**
 * export-engine.ts — Génération de code propre depuis une structure Craft.js.
 *
 * Formats supportés : JSON (structure), HTML statique, composant React (TSX)
 * et thème WordPress (style.css / functions.php / index.php).
 *
 * Le moteur est volontairement autonome (aucun appel serveur) et sécurisé :
 * les textes sont échappés et les liens nettoyés.
 */

import { ensureAccessibleColor } from './color';

// ─────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────

export interface CraftNode {
  type?: unknown;
  displayName?: string;
  props?: Record<string, unknown>;
  nodes?: string[];
  linkedNodes?: Record<string, string>;
  parent?: string | null;
  isCanvas?: boolean;
  hidden?: boolean;
}

export interface CraftDocument {
  rootId: string;
  nodes: Record<string, CraftNode>;
}

export interface ThemeExportConfig {
  primaryColor?: string;
  secondaryColor?: string;
  fontFamily?: string;
  borderRadius?: string;
  spacingScale?: string;
  mode?: 'light' | 'dark';
  surfaceColor?: string;
  textColor?: string;
  accentColor?: string;
}

export type ExportFormat = 'react' | 'html' | 'wordpress' | 'json';

export interface ExportOptions {
  format: ExportFormat;
  title?: string;
  componentName?: string;
  theme?: ThemeExportConfig;
  includeTheme?: boolean;
}

export interface WordPressFiles {
  'style.css': string;
  'functions.php': string;
  'index.php': string;
  'page.php': string;
}

export interface ExportResult {
  format: ExportFormat;
  filename: string;
  code: string;
  blockCount: number;
  files?: WordPressFiles;
}

export const DEFAULT_EXPORT_THEME: Required<ThemeExportConfig> = {
  primaryColor: '#2563eb',
  secondaryColor: '#4f46e5',
  fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  borderRadius: '12px',
  spacingScale: '1',
  mode: 'light',
  surfaceColor: '#ffffff',
  textColor: '#0f172a',
  accentColor: '#2563eb',
};

// ─────────────────────────────────────────────────────────
// AST
// ─────────────────────────────────────────────────────────

type AttrValue = string | number | boolean | undefined;

interface ExportElement {
  tag: string;
  attrs: Record<string, AttrValue>;
  children: Array<ExportElement | string>;
}

const el = (
  tag: string,
  attrs: Record<string, AttrValue> = {},
  children: Array<ExportElement | string> | string = [],
): ExportElement => ({
  tag,
  attrs,
  children: typeof children === 'string' ? [children] : children,
});

// ─────────────────────────────────────────────────────────
// Normalisation
// ─────────────────────────────────────────────────────────

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const asString = (value: unknown, fallback = ''): string =>
  typeof value === 'string' ? value : typeof value === 'number' ? String(value) : fallback;

const asNumber = (value: unknown, fallback: number): number => {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const firstString = (props: Record<string, unknown>, keys: string[], fallback = ''): string => {
  for (const key of keys) {
    const value = props[key];
    if (typeof value === 'string' && value.trim()) return value;
  }
  return fallback;
};

export function nodeType(node: CraftNode | undefined): string {
  if (!node) return 'unknown';
  const type = node.type;
  if (isRecord(type) && typeof type.resolvedName === 'string') return type.resolvedName;
  if (typeof type === 'string') return type;
  return node.displayName || 'unknown';
}

export function nodeChildren(node: CraftNode | undefined): string[] {
  if (!node) return [];
  const children = Array.isArray(node.nodes) ? node.nodes.filter((id): id is string => typeof id === 'string') : [];
  const linked = isRecord(node.linkedNodes)
    ? Object.values(node.linkedNodes).filter((id): id is string => typeof id === 'string')
    : [];
  return [...children, ...linked];
}

/** Normalise les deux formats Craft supportés : `query.serialize()` et NodeTree. */
export function normalizeCraftDocument(input: unknown): CraftDocument {
  const parsed = typeof input === 'string' ? JSON.parse(input) : input;
  if (!isRecord(parsed)) throw new Error('Structure de page invalide.');

  // Format NodeTree { rootNodeId, nodes: { id: { data: {...} } } }
  if (typeof parsed.rootNodeId === 'string' && isRecord(parsed.nodes)) {
    const nodes: Record<string, CraftNode> = {};
    for (const [id, rawNode] of Object.entries(parsed.nodes)) {
      if (!isRecord(rawNode)) continue;
      const data = isRecord(rawNode.data) ? rawNode.data : rawNode;
      nodes[id] = {
        type: data.type,
        displayName: asString(data.displayName),
        props: isRecord(data.props) ? data.props : {},
        nodes: Array.isArray(data.nodes) ? (data.nodes as string[]) : [],
        linkedNodes: isRecord(data.linkedNodes) ? (data.linkedNodes as Record<string, string>) : {},
        parent: typeof data.parent === 'string' ? data.parent : null,
        isCanvas: data.isCanvas === true,
        hidden: rawNode.hidden === true || data.hidden === true,
      };
    }
    return { rootId: parsed.rootNodeId, nodes };
  }

  // Format sérialisé Craft { ROOT: {...}, nodeId: {...} }
  const entries = Object.entries(parsed).filter(([, value]) => isRecord(value));
  if (entries.length === 0) throw new Error('Aucun bloc à exporter.');

  const nodes: Record<string, CraftNode> = {};
  for (const [id, value] of entries) {
    const raw = value as Record<string, unknown>;
    nodes[id] = {
      type: raw.type,
      displayName: asString(raw.displayName),
      props: isRecord(raw.props) ? raw.props : {},
      nodes: Array.isArray(raw.nodes) ? (raw.nodes as string[]) : [],
      linkedNodes: isRecord(raw.linkedNodes) ? (raw.linkedNodes as Record<string, string>) : {},
      parent: typeof raw.parent === 'string' ? raw.parent : null,
      isCanvas: raw.isCanvas === true,
      hidden: raw.hidden === true,
    };
  }

  const rootId = nodes.ROOT ? 'ROOT' : entries[0][0];
  return { rootId, nodes };
}

export function countNodes(doc: CraftDocument): number {
  return Object.keys(doc.nodes).filter((id) => id !== doc.rootId).length;
}

// ─────────────────────────────────────────────────────────
// Helpers de rendu
// ─────────────────────────────────────────────────────────

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const escapeJsxText = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\{/g, '&#123;')
    .replace(/\}/g, '&#125;');

const escapeJsxAttr = (value: string): string => value.replace(/"/g, '&quot;');

const safeHref = (value: string): string => {
  const href = value.trim();
  if (!href) return '#';
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(href)) return href;
  return '#';
};

const asBool = (value: unknown): boolean => value === true || value === 'true';

const styleString = (style: Record<string, string>): string =>
  Object.entries(style)
    .filter(([, value]) => value !== '')
    .map(([key, value]) => `${key}:${value}`)
    .join(';');

const sectionStyle = (
  props: Record<string, unknown>,
  options: { background?: boolean; text?: boolean; padding?: boolean } = {},
): Record<string, string> => {
  const style: Record<string, string> = {};
  if (options.background !== false) {
    const bg = firstString(props, ['backgroundColor', 'background', 'bgColor']);
    if (bg) style.backgroundColor = bg;
  }
  if (options.text !== false) {
    const color = firstString(props, ['textColor', 'fontColor', 'color']);
    if (color) style.color = color;
  }
  if (options.padding !== false) {
    const padding = props.padding;
    if (padding !== undefined) style.padding = `${asNumber(padding, 0)}px`;
    const paddingY = props.paddingY;
    if (paddingY !== undefined) style.paddingTop = style.paddingBottom = `${asNumber(paddingY, 0)}px`;
    const paddingTop = props.paddingTop;
    if (paddingTop !== undefined) style.paddingTop = `${asNumber(paddingTop, 0)}px`;
    const paddingBottom = props.paddingBottom;
    if (paddingBottom !== undefined) style.paddingBottom = `${asNumber(paddingBottom, 0)}px`;
  }
  const maxWidth = props.maxWidth;
  if (typeof maxWidth === 'string' && maxWidth && maxWidth !== '100%') {
    style.maxWidth = maxWidth;
  }
  const radius = props.borderRadius;
  if (radius !== undefined) style.borderRadius = `${asNumber(radius, 0)}px`;
  const textAlign = props.textAlign;
  if (typeof textAlign === 'string') style.textAlign = textAlign;
  return style;
};

const buttonStyle = (props: Record<string, unknown>, theme: Required<ThemeExportConfig>): Record<string, string> => ({
  display: 'inline-block',
  padding: '12px 24px',
  borderRadius: theme.borderRadius,
  backgroundColor: firstString(props, ['backgroundColor'], theme.primaryColor),
  color: firstString(props, ['textColor'], '#ffffff'),
  fontWeight: '700',
  textDecoration: 'none',
});

const planFeatures = (value: unknown): string[] =>
  asString(value)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

// ─────────────────────────────────────────────────────────
// Renderer AST
// ─────────────────────────────────────────────────────────

class CraftExporter {
  private readonly doc: CraftDocument;
  private readonly theme: Required<ThemeExportConfig>;
  private readonly seen = new Set<string>();

  constructor(doc: CraftDocument, theme?: ThemeExportConfig) {
    this.doc = doc;
    this.theme = { ...DEFAULT_EXPORT_THEME, ...theme };
  }

  public render(): ExportElement {
    return el('div', { className: 'pq-page' }, this.renderChildren(this.doc.rootId));
  }

  private renderChildren(id: string): Array<ExportElement | string> {
    const node = this.doc.nodes[id];
    return nodeChildren(node)
      .map((childId) => this.renderNode(childId))
      .filter((child): child is ExportElement => Boolean(child));
  }

  private renderNode(id: string): ExportElement | null {
    if (this.seen.has(id)) return null;
    const node = this.doc.nodes[id];
    if (!node || node.hidden) return null;

    this.seen.add(id);
    const type = nodeType(node);
    const props = node.props ?? {};
    const children = this.renderChildren(id);

    try {
      switch (type) {
        case 'ROOT':
          return el('div', { className: 'pq-page' }, children);
        case 'ContainerBlock':
          return el(
            'section',
            { className: 'pq-container', style: styleString(sectionStyle(props)) },
            children,
          );
        case 'TextBlock': {
          const text = firstString(props, ['text', 'content', 'html'], '');
          const style: Record<string, string> = {
            color: firstString(props, ['color', 'fontColor', 'textColor'], this.theme.textColor),
            fontSize: `${asNumber(props.fontSize, 16)}px`,
            fontWeight: asString(props.fontWeight, '400'),
            lineHeight: asString(props.lineHeight, '1.6'),
            textAlign: asString(props.textAlign, 'left'),
          };
          return el('p', { className: 'pq-text', style: styleString(style) }, [text]);
        }
        case 'HeroBlock':
        case 'ElectricHeroBlock':
          return this.renderHero(type, props);
        case 'ButtonBlock': {
          const style = buttonStyle(props, this.theme);
          return el(
            'a',
            {
              className: 'pq-btn',
              href: safeHref(firstString(props, ['href', 'ctaHref'], '#')),
              style: styleString(style),
            },
            [firstString(props, ['label', 'ctaLabel'], 'En savoir plus')],
          );
        }
        case 'ImageBlock': {
          const src = firstString(props, ['src', 'url'], '');
          if (!src) return null;
          return el('img', {
            className: 'pq-image',
            src,
            alt: firstString(props, ['alt'], 'Illustration'),
            loading: 'lazy',
            style: styleString({
              width: '100%',
              height: props.height ? `${asNumber(props.height, 400)}px` : 'auto',
              objectFit: asString(props.objectFit, 'cover'),
              borderRadius: this.theme.borderRadius,
            }),
          });
        }
        case 'StatsBlock':
          return this.renderStats(props);
        case 'CardBlock':
          return this.renderCard(props, children);
        case 'ColumnsBlock': {
          const columns = Math.min(Math.max(asNumber(props.columns, 2), 1), 4);
          return el(
            'div',
            { className: `pq-grid pq-grid-${columns}`, style: styleString({ gap: `${asNumber(props.gap, 24)}px` }) },
            children,
          );
        }
        case 'FormBlock':
          return this.renderForm(props);
        case 'TestimonialsBlock':
        case 'ElectricTestimonialsBlock':
          return this.renderTestimonials(props);
        case 'PricingBlock':
        case 'ElectricPricingBlock':
          return this.renderPricing(props);
        case 'GalleryBlock':
          return this.renderGallery(props);
        case 'ElectricServicesBlock':
          return this.renderServices(props);
        case 'ElectricContactBlock':
          return this.renderContact(props);
        case 'ElectricComplianceBlock':
          return this.renderCompliance(props);
        case 'ElectricProjectsBlock':
          return this.renderProjects(props);
        case 'HtmlBlock': {
          const html = asString(props.html, '');
          if (!html) return null;
          return el('div', { className: 'pq-html', dangerouslySetInnerHTML: true }, [html]);
        }
        case 'GoogleMapBlock':
        case 'CalendlyBlock':
        case 'StripePaymentBlock':
        case 'SocialLinksBlock':
          return this.renderIntegration(type, props);
        default:
          return this.renderFallback(type, props, children);
      }
    } catch {
      return null;
    }
  }

  private renderHero(type: string, props: Record<string, unknown>): ExportElement {
    const headline = firstString(props, ['headline', 'title', 'heading'], 'Bienvenue');
    const subheadline = firstString(props, ['subheadline', 'subtitle', 'description'], '');
    const badge = firstString(props, ['badge', 'badgeText', 'eyebrow'], '');
    const ctaLabel = firstString(props, ['ctaLabel', 'primaryCtaLabel'], '');
    const ctaHref = safeHref(firstString(props, ['ctaHref', 'primaryCtaHref'], '#'));
    const secondaryLabel = firstString(props, ['secondaryCtaLabel'], '');
    const secondaryHref = safeHref(firstString(props, ['secondaryCtaHref'], '#'));
    const accent = firstString(props, ['accentColor'], this.theme.accentColor);
    const background = firstString(props, ['backgroundColor'], this.theme.surfaceColor);
    const textColor = firstString(props, ['textColor'], this.theme.textColor);

    const inner: ExportElement[] = [];
    if (badge) inner.push(el('span', { className: 'pq-eyebrow', style: styleString({ color: accent }) }, [badge]));
    inner.push(el('h1', { className: 'pq-hero-title' }, [headline]));
    if (subheadline) inner.push(el('p', { className: 'pq-hero-subtitle' }, [subheadline]));

    const actions: ExportElement[] = [];
    if (ctaLabel) {
      actions.push(el('a', { className: 'pq-btn', href: ctaHref, style: styleString({ backgroundColor: accent, color: '#ffffff' }) }, [ctaLabel]));
    }
    if (secondaryLabel) {
      actions.push(el('a', { className: 'pq-btn pq-btn-ghost', href: secondaryHref, style: styleString({ border: `2px solid ${accent}`, color: accent }) }, [secondaryLabel]));
    }
    if (actions.length) inner.push(el('div', { className: 'pq-actions' }, actions));

    if (asBool(props.showStats) !== false) {
      const stats = this.statsFromProps(props, type === 'ElectricHeroBlock');
      if (stats.length) inner.push(el('div', { className: 'pq-stats' }, stats));
    }

    return el(
      'header',
      {
        className: 'pq-hero',
        style: styleString({
          backgroundColor: background,
          color: textColor,
          padding: '72px 24px',
          textAlign: 'center',
        }),
      },
      [el('div', { className: 'pq-container' }, inner)],
    );
  }

  private statsFromProps(props: Record<string, unknown>, electric: boolean): ExportElement[] {
    const stats: ExportElement[] = [];
    for (let i = 1; i <= 3; i += 1) {
      const value = firstString(props, [`stat${i}Value`], '');
      const label = firstString(props, [`stat${i}Label`], '');
      if (value || label) {
        stats.push(
          el('div', { className: 'pq-stat' }, [
            el('strong', {}, [value]),
            el('span', {}, [label]),
          ]),
        );
      }
    }
    if (stats.length === 0 && !electric) {
      return [];
    }
    return stats;
  }

  private renderStats(props: Record<string, unknown>): ExportElement {
    const stats = this.statsFromProps(props, false);
    return el(
      'section',
      {
        className: 'pq-stats',
        style: styleString({
          backgroundColor: firstString(props, ['backgroundColor'], '#f8fafc'),
          padding: '48px 24px',
          color: firstString(props, ['textColor'], this.theme.textColor),
        }),
      },
      stats,
    );
  }

  private renderCard(props: Record<string, unknown>, children: ExportElement[]): ExportElement {
    const icon = firstString(props, ['icon'], '');
    const title = firstString(props, ['title'], '');
    const subtitle = firstString(props, ['subtitle'], '');
    const text = firstString(props, ['text', 'description'], '');
    const content: Array<ExportElement | string> = [];
    if (icon) content.push(el('div', { className: 'pq-card-icon' }, [icon]));
    if (title) content.push(el('h3', {}, [title]));
    if (subtitle) content.push(el('p', { className: 'pq-muted' }, [subtitle]));
    if (text) content.push(el('p', {}, [text]));
    content.push(...children);
    return el(
      'article',
      {
        className: 'pq-card',
        style: styleString({
          backgroundColor: firstString(props, ['backgroundColor'], '#ffffff'),
          border: `1px solid ${firstString(props, ['borderColor'], '#e2e8f0')}`,
          borderTop: `4px solid ${firstString(props, ['accentColor'], this.theme.accentColor)}`,
          borderRadius: this.theme.borderRadius,
        }),
      },
      content,
    );
  }

  private renderForm(props: Record<string, unknown>): ExportElement {
    const title = firstString(props, ['title'], 'Contactez-nous');
    const subtitle = firstString(props, ['subtitle'], '');
    const submitText = firstString(props, ['submitText', 'ctaLabel'], 'Envoyer');
    const fields = ['Nom complet', 'Email', 'Téléphone', 'Message'];
    return el(
      'section',
      {
        className: 'pq-form',
        style: styleString({
          backgroundColor: firstString(props, ['backgroundColor'], '#f8fafc'),
          borderRadius: this.theme.borderRadius,
          padding: '32px',
        }),
      },
      [
        el('h2', {}, [title]),
        ...(subtitle ? [el('p', { className: 'pq-muted' }, [subtitle])] : []),
        el(
          'form',
          { action: '#', method: 'post' },
          fields.map((field, index) =>
            el('label', { key: field }, [
              field,
              index === fields.length - 1
                ? el('textarea', { name: field.toLowerCase(), rows: 4, required: true })
                : el('input', {
                    type: field === 'Email' ? 'email' : field === 'Téléphone' ? 'tel' : 'text',
                    name: field.toLowerCase(),
                    required: true,
                  }),
            ]),
          ),
        ),
        el('button', { type: 'submit', className: 'pq-btn', style: styleString({ backgroundColor: this.theme.primaryColor, color: '#ffffff' }) }, [submitText]),
      ],
    );
  }

  private renderTestimonials(props: Record<string, unknown>): ExportElement {
    const count = 3;
    const cards: ExportElement[] = [];
    for (let i = 1; i <= count; i += 1) {
      const name = firstString(props, [`testimonial${i}Name`], '');
      const role = firstString(props, [`testimonial${i}Role`], '');
      const text = firstString(props, [`testimonial${i}Text`], '');
      if (!name && !text) continue;
      const rating = asNumber(props[`testimonial${i}Rating`] ?? props[`testimonial${i}Stars`], 5);
      cards.push(
        el('figure', { className: 'pq-card' }, [
          el('div', { className: 'pq-stars', 'aria-label': `${rating} sur 5` }, ['★'.repeat(Math.max(0, Math.min(5, rating)))]),
          el('blockquote', {}, [`« ${text} »`]),
          el('figcaption', {}, [
            el('strong', {}, [name]),
            role ? el('span', { className: 'pq-muted' }, [role]) : '',
          ].filter((item): item is ExportElement => typeof item !== 'string')),
        ]),
      );
    }
    return el(
      'section',
      {
        className: 'pq-section',
        style: styleString({
          backgroundColor: firstString(props, ['backgroundColor'], '#0f172a'),
          color: firstString(props, ['textColor'], '#ffffff'),
          padding: '64px 24px',
        }),
      },
      [
        el('h2', { className: 'pq-center' }, [firstString(props, ['title'], 'Ils nous font confiance')]),
        el('div', { className: 'pq-grid pq-grid-3' }, cards),
      ],
    );
  }

  private renderPricing(props: Record<string, unknown>): ExportElement {
    const cards: ExportElement[] = [];
    for (let i = 1; i <= 3; i += 1) {
      const name = firstString(props, [`plan${i}Name`], '');
      const price = firstString(props, [`plan${i}Price`], '');
      const period = firstString(props, [`plan${i}Period`], '');
      const features = planFeatures(props[`plan${i}Features`]);
      const cta = firstString(props, [`plan${i}Cta`, `plan${i}CtaLabel`], 'Choisir');
      if (!name && !price) continue;
      const featured = asBool(props[`plan${i}Featured`]);
      cards.push(
        el(
          'article',
          {
            className: `pq-card pq-plan${featured ? ' pq-plan-featured' : ''}`,
            style: styleString({
              border: `2px solid ${featured ? this.theme.accentColor : '#e2e8f0'}`,
            }),
          },
          [
            el('h3', {}, [name]),
            el('div', { className: 'pq-price' }, [el('strong', {}, [price]), period ? el('span', {}, [period]) : '']),
            el('ul', {}, features.map((feature) => el('li', {}, [feature]))),
            el('a', { className: 'pq-btn', href: safeHref(firstString(props, ['ctaHref'], '#')), style: styleString({ backgroundColor: this.theme.accentColor, color: '#ffffff' }) }, [cta]),
          ],
        ),
      );
    }
    return el(
      'section',
      {
        className: 'pq-section',
        style: styleString({
          backgroundColor: firstString(props, ['backgroundColor'], '#f8fafc'),
          padding: '64px 24px',
        }),
      },
      [
        el('h2', { className: 'pq-center' }, [firstString(props, ['title'], 'Nos forfaits')]),
        el('div', { className: 'pq-grid pq-grid-3' }, cards),
      ],
    );
  }

  private renderGallery(props: Record<string, unknown>): ExportElement {
    const images = Array.isArray(props.images) ? props.images : [];
    const items = images
      .map((image) => {
        if (typeof image === 'string') return el('img', { src: image, alt: 'Réalisation', loading: 'lazy', className: 'pq-gallery-image' });
        if (isRecord(image)) {
          const src = firstString(image, ['src', 'url'], '');
          if (!src) return null;
          return el('img', {
            src,
            alt: firstString(image, ['alt', 'title'], 'Réalisation'),
            loading: 'lazy',
            className: 'pq-gallery-image',
          });
        }
        return null;
      })
      .filter((item): item is ExportElement => item !== null);

    return el('div', { className: `pq-grid pq-grid-${Math.min(Math.max(asNumber(props.columns, 3), 1), 4)}` }, items);
  }

  private renderServices(props: Record<string, unknown>): ExportElement {
    const cards: ExportElement[] = [];
    for (let i = 1; i <= 3; i += 1) {
      const title = firstString(props, [`service${i}Title`], '');
      const text = firstString(props, [`service${i}Text`], '');
      const icon = firstString(props, [`service${i}Icon`], '');
      if (!title && !text) continue;
      cards.push(
        el('article', { className: 'pq-card' }, [
          el('div', { className: 'pq-card-icon', style: styleString({ backgroundColor: firstString(props, ['accentColor'], this.theme.accentColor) }) }, [icon || '⚡']),
          el('h3', {}, [title]),
          el('p', {}, [text]),
        ]),
      );
    }
    return el(
      'section',
      {
        className: 'pq-section',
        style: styleString({
          backgroundColor: firstString(props, ['backgroundColor'], '#ffffff'),
          padding: '64px 24px',
        }),
      },
      [
        el('h2', { className: 'pq-center' }, [firstString(props, ['title'], 'Nos services')]),
        el('div', { className: 'pq-grid pq-grid-3' }, cards),
      ],
    );
  }

  private renderContact(props: Record<string, unknown>): ExportElement {
    const ctaLabel = firstString(props, ['ctaLabel'], '');
    return el(
      'section',
      {
        className: 'pq-section pq-contact',
        style: styleString({
          backgroundColor: firstString(props, ['backgroundColor'], '#0f172a'),
          color: firstString(props, ['textColor'], '#ffffff'),
          padding: '64px 24px',
          textAlign: 'center',
        }),
      },
      [
        el('h2', {}, [firstString(props, ['title'], 'Parlons de votre projet')]),
        el('p', { className: 'pq-muted' }, [firstString(props, ['subtitle', 'description'], '')]),
        el('p', {}, [
          firstString(props, ['phone'], ''),
          firstString(props, ['email'], ''),
          firstString(props, ['address'], ''),
        ].filter(Boolean).join(' · ')),
        ctaLabel
          ? el('a', {
              className: 'pq-btn',
              href: safeHref(firstString(props, ['ctaHref'], '#')),
              style: styleString({ backgroundColor: firstString(props, ['accentColor'], this.theme.accentColor), color: '#ffffff' }),
            }, [ctaLabel])
          : '',
      ].filter((item): item is ExportElement => typeof item !== 'string'),
    );
  }

  private renderCompliance(props: Record<string, unknown>): ExportElement {
    const items: ExportElement[] = [];
    for (let i = 1; i <= 4; i += 1) {
      const title = firstString(props, [`item${i}Title`], '');
      const text = firstString(props, [`item${i}Text`], '');
      if (!title && !text) continue;
      items.push(el('article', { className: 'pq-card' }, [el('h3', {}, [`✓ ${title}`]), el('p', {}, [text])]));
    }
    return el(
      'section',
      {
        className: 'pq-section',
        style: styleString({ backgroundColor: firstString(props, ['backgroundColor'], '#ffffff'), padding: '64px 24px' }),
      },
      [
        el('h2', { className: 'pq-center' }, [firstString(props, ['title'], 'Conformité')]),
        el('div', { className: 'pq-grid pq-grid-2' }, items),
      ],
    );
  }

  private renderProjects(props: Record<string, unknown>): ExportElement {
    const cards: ExportElement[] = [];
    for (let i = 1; i <= 3; i += 1) {
      const title = firstString(props, [`project${i}Title`], '');
      const category = firstString(props, [`project${i}Category`], '');
      const text = firstString(props, [`project${i}Text`], '');
      const image = firstString(props, [`project${i}Image`], '');
      if (!title && !text) continue;
      cards.push(
        el('article', { className: 'pq-card' }, [
          image
            ? el('img', { src: image, alt: title || 'Réalisation', loading: 'lazy', className: 'pq-gallery-image' })
            : el('div', { className: 'pq-card-visual', style: styleString({ backgroundColor: firstString(props, ['accentColor'], this.theme.accentColor) }) }, ['⚡']),
          el('div', {}, [
            el('span', { className: 'pq-eyebrow' }, [category]),
            el('h3', {}, [title]),
            el('p', {}, [text]),
          ]),
        ]),
      );
    }
    return el(
      'section',
      {
        className: 'pq-section',
        style: styleString({ backgroundColor: firstString(props, ['backgroundColor'], '#ffffff'), padding: '64px 24px' }),
      },
      [el('h2', { className: 'pq-center' }, [firstString(props, ['title'], 'Nos réalisations')]), el('div', { className: 'pq-grid pq-grid-3' }, cards)],
    );
  }

  private renderIntegration(type: string, props: Record<string, unknown>): ExportElement {
    if (type === 'GoogleMapBlock') {
      const query = firstString(props, ['address', 'query'], 'Dakar, Sénégal');
      const height = asNumber(props.height, 360);
      return el('iframe', {
        className: 'pq-map',
        src: `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`,
        title: `Carte — ${query}`,
        loading: 'lazy',
        style: styleString({ width: '100%', height: `${height}px`, border: '0', borderRadius: this.theme.borderRadius }),
      });
    }
    if (type === 'CalendlyBlock') {
      const url = firstString(props, ['url'], '');
      if (!url) {
        return el('div', { className: 'pq-card pq-center' }, ['Configurez votre lien Calendly.']);
      }
      return el('iframe', {
        className: 'pq-calendly',
        src: url,
        title: firstString(props, ['title'], 'Prendre rendez-vous'),
        loading: 'lazy',
        style: styleString({ width: '100%', height: `${asNumber(props.height, 640)}px`, border: '0', borderRadius: this.theme.borderRadius }),
      });
    }
    if (type === 'StripePaymentBlock') {
      return el(
        'div',
        { className: 'pq-card pq-center' },
        [
          el('h3', {}, [firstString(props, ['title'], 'Paiement sécurisé')]),
          el('p', { className: 'pq-muted' }, [firstString(props, ['description'], '')]),
          el('a', {
            className: 'pq-btn',
            href: safeHref(firstString(props, ['checkoutUrl'], '#')),
            style: styleString({ backgroundColor: firstString(props, ['accentColor'], '#635bff'), color: '#ffffff' }),
          }, [firstString(props, ['buttonLabel'], 'Payer maintenant')]),
        ],
      );
    }
    const links: ExportElement[] = [];
    for (const network of ['facebook', 'instagram', 'linkedin', 'youtube', 'whatsapp']) {
      const url = firstString(props, [network], '');
      if (!url) continue;
      links.push(el('a', { className: 'pq-social', href: safeHref(url), target: '_blank', rel: 'noopener noreferrer' }, [network]));
    }
    return el('div', { className: 'pq-socials' }, links);
  }

  private renderFallback(
    type: string,
    props: Record<string, unknown>,
    children: ExportElement[],
  ): ExportElement {
    const title = firstString(props, ['title', 'headline', 'heading'], '');
    const subtitle = firstString(props, ['subtitle', 'subheadline', 'description'], '');
    const text = firstString(props, ['text', 'content'], '');
    const background = firstString(props, ['backgroundColor'], '');
    const parts: Array<ExportElement | string> = [];
    if (title) parts.push(el('h2', {}, [title]));
    if (subtitle) parts.push(el('p', { className: 'pq-muted' }, [subtitle]));
    if (text) parts.push(el('p', {}, [text]));
    parts.push(...children);
    return el(
      'section',
      {
        className: `pq-block pq-block-${type.replace(/[^a-zA-Z0-9_-]/g, '').toLowerCase() || 'generic'}`,
        style: background ? styleString({ backgroundColor: background }) : undefined,
      },
      parts,
    );
  }
}

// ─────────────────────────────────────────────────────────
// Sérialisation HTML
// ─────────────────────────────────────────────────────────

const renderHtmlElement = (element: ExportElement): string => {
  const attrs = Object.entries(element.attrs)
    .filter(([key, value]) => key !== 'dangerouslySetInnerHTML' && value !== undefined && value !== false)
    .map(([key, value]) => {
      const htmlKey = key === 'className' ? 'class' : key === 'htmlFor' ? 'for' : key;
      if (value === true) return htmlKey;
      return `${htmlKey}="${escapeHtml(String(value))}"`;
    })
    .join(' ');

  const open = attrs ? `<${element.tag} ${attrs}>` : `<${element.tag}>`;
  const close = `</${element.tag}>`;

  if (element.attrs.dangerouslySetInnerHTML) {
    const raw = element.children.map((child) => (typeof child === 'string' ? child : '')).join('');
    return `${open}${raw}${close}`;
  }

  const voidTags = new Set(['img', 'br', 'hr', 'input', 'meta', 'link']);
  if (voidTags.has(element.tag)) return open;

  const content = element.children
    .map((child) => (typeof child === 'string' ? escapeHtml(child) : renderHtmlElement(child)))
    .join('');

  return `${open}${content}${close}`;
};

// ─────────────────────────────────────────────────────────
// Sérialisation JSX
// ─────────────────────────────────────────────────────────

const camelCase = (key: string): string =>
  key.replace(/-([a-z])/g, (_, char: string) => char.toUpperCase());

const styleToJsxObject = (style: string): string => {
  if (!style) return '{}';
  const entries = style
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const index = part.indexOf(':');
      if (index === -1) return null;
      const key = camelCase(part.slice(0, index).trim());
      const value = part.slice(index + 1).trim().replace(/'/g, "\\'");
      return `${key}: '${value}'`;
    })
    .filter((entry): entry is string => typeof entry === 'string');
  return `{ ${entries.join(', ')} }`;
};

const renderJsxElement = (element: ExportElement, indent: number): string => {
  const pad = '  '.repeat(indent);
  const attrs = Object.entries(element.attrs)
    .filter(([key, value]) => value !== undefined && value !== false && key !== 'dangerouslySetInnerHTML')
    .map(([key, value]) => {
      if (key === 'class' || key === 'className') {
        return `className="${escapeJsxAttr(String(value))}"`;
      }
      if (key === 'style') {
        return `style={${styleToJsxObject(String(value))}}`;
      }
      if (key === 'for') return `htmlFor="${escapeJsxAttr(String(value))}"`;
      if (value === true) return key;
      return `${key}="${escapeJsxAttr(String(value))}"`;
    })
    .join(' ');

  const open = attrs ? `<${element.tag} ${attrs}>` : `<${element.tag}>`;
  const close = `</${element.tag}>`;

  if (element.attrs.dangerouslySetInnerHTML) {
    const raw = element.children.map((child) => (typeof child === 'string' ? child : '')).join('');
    return `${pad}${open.slice(0, -1)} dangerouslySetInnerHTML={{ __html: ${JSON.stringify(raw)} }} />`;
  }

  const voidTags = new Set(['img', 'br', 'hr', 'input', 'meta', 'link']);
  if (voidTags.has(element.tag)) {
    return `${pad}${open.slice(0, -1)} />`;
  }

  const textChildren = element.children.filter((child): child is string => typeof child === 'string');
  const elementChildren = element.children.filter((child): child is ExportElement => typeof child !== 'string');

  if (textChildren.length && elementChildren.length === 0 && element.children.length === 1) {
    return `${pad}${open}${escapeJsxText(textChildren[0])}${close}`;
  }

  const inner = [
    ...textChildren.map((text) => `${'  '.repeat(indent + 1)}${escapeJsxText(text)}`),
    ...elementChildren.map((child) => renderJsxElement(child, indent + 1)),
  ].join('\n');

  return `${pad}${open}\n${inner}\n${pad}${close}`;
};

// ─────────────────────────────────────────────────────────
// CSS & thème
// ─────────────────────────────────────────────────────────

export const buildThemeCss = (theme?: ThemeExportConfig): string => {
  const t = { ...DEFAULT_EXPORT_THEME, ...theme };
  const isDark = t.mode === 'dark';
  const surface = t.surfaceColor || (isDark ? '#0f172a' : '#ffffff');
  const text = t.textColor || (isDark ? '#f8fafc' : '#0f172a');
  const primary = ensureAccessibleColor(t.primaryColor, surface, 4.5);

  return [
    ':root {',
    `  --pq-primary: ${primary};`,
    `  --pq-secondary: ${t.secondaryColor};`,
    `  --pq-accent: ${t.accentColor};`,
    `  --pq-surface: ${surface};`,
    `  --pq-text: ${text};`,
    `  --pq-font: ${t.fontFamily};`,
    `  --pq-radius: ${t.borderRadius};`,
    `  --pq-scale: ${t.spacingScale};`,
    '}',
    '* { box-sizing: border-box; }',
    'body { margin: 0; font-family: var(--pq-font); background: var(--pq-surface); color: var(--pq-text); line-height: 1.6; }',
    '.pq-page { width: 100%; overflow-x: hidden; }',
    '.pq-container { width: 100%; max-width: 1180px; margin: 0 auto; }',
    '.pq-section, .pq-hero { padding: calc(64px * var(--pq-scale)) 24px; }',
    '.pq-center { text-align: center; }',
    '.pq-muted { opacity: .72; }',
    '.pq-grid { display: grid; gap: 24px; }',
    '.pq-grid-2 { grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); }',
    '.pq-grid-3 { grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); }',
    '.pq-grid-4 { grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); }',
    '.pq-hero-title { font-size: clamp(2rem, 5vw, 3.6rem); line-height: 1.1; margin: 12px 0; }',
    '.pq-hero-subtitle { font-size: 1.1rem; max-width: 720px; margin: 0 auto 24px; opacity: .8; }',
    '.pq-eyebrow { display: inline-block; font-size: .75rem; font-weight: 800; text-transform: uppercase; letter-spacing: .08em; }',
    '.pq-actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin-top: 24px; }',
    '.pq-btn { display: inline-block; padding: 12px 24px; border-radius: var(--pq-radius); font-weight: 700; text-decoration: none; transition: transform .2s ease, box-shadow .2s ease; }',
    '.pq-btn:hover { transform: translateY(-2px); box-shadow: 0 14px 34px rgba(15,23,42,.18); }',
    '.pq-btn-ghost { background: transparent; }',
    '.pq-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 24px; margin-top: 40px; }',
    '.pq-stat { display: flex; flex-direction: column; align-items: center; gap: 4px; }',
    '.pq-stat strong { font-size: 2rem; }',
    '.pq-card { background: #fff; border-radius: var(--pq-radius); padding: 24px; box-shadow: 0 10px 30px rgba(15,23,42,.06); }',
    '.pq-card-icon { width: 48px; height: 48px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 800; margin-bottom: 12px; }',
    '.pq-card-visual { height: 160px; border-radius: var(--pq-radius); display: flex; align-items: center; justify-content: center; font-size: 3rem; margin-bottom: 16px; }',
    '.pq-image, .pq-gallery-image { width: 100%; border-radius: var(--pq-radius); display: block; }',
    '.pq-gallery-image { height: 200px; object-fit: cover; }',
    '.pq-stars { color: #f59e0b; font-size: 1.1rem; letter-spacing: 2px; }',
    '.pq-price strong { font-size: 2rem; }',
    '.pq-plan ul { padding-left: 18px; }',
    '.pq-plan-featured { transform: translateY(-6px); box-shadow: 0 24px 60px rgba(15,23,42,.16); }',
    '.pq-form form { display: grid; gap: 14px; margin-top: 20px; }',
    '.pq-form label { display: grid; gap: 6px; font-size: .9rem; font-weight: 600; }',
    '.pq-form input, .pq-form textarea { width: 100%; padding: 12px; border: 1px solid #cbd5e1; border-radius: 8px; font: inherit; }',
    '.pq-socials { display: flex; gap: 12px; flex-wrap: wrap; }',
    '.pq-social { text-transform: capitalize; font-weight: 700; color: var(--pq-primary); }',
    '@media (max-width: 640px) { .pq-section, .pq-hero { padding: calc(44px * var(--pq-scale)) 18px; } }',
    '@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }',
  ].join('\n');
};

// ─────────────────────────────────────────────────────────
// API publique
// ─────────────────────────────────────────────────────────

const sanitizeComponentName = (value: string): string => {
  const cleaned = value.replace(/[^a-zA-Z0-9_$]/g, '');
  if (!cleaned) return 'ExportedPage';
  return /^[a-zA-Z_$]/.test(cleaned) ? cleaned : `Page${cleaned}`;
};

const htmlDocument = (body: string, title: string, theme?: ThemeExportConfig): string => `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <style>
${buildThemeCss(theme)}
  </style>
</head>
<body>
${body}
</body>
</html>`;

export function generateExport(input: unknown, options: ExportOptions): ExportResult {
  const doc = normalizeCraftDocument(input);
  const blockCount = countNodes(doc);
  const exporter = new CraftExporter(doc, options.theme);
  const ast = exporter.render();
  const title = options.title || 'Page exportée';

  if (options.format === 'json') {
    return {
      format: 'json',
      filename: 'page-structure.json',
      blockCount,
      code: JSON.stringify(
        {
          version: 1,
          title,
          theme: { ...DEFAULT_EXPORT_THEME, ...options.theme },
          structure: doc,
        },
        null,
        2,
      ),
    };
  }

  if (options.format === 'html') {
    return {
      format: 'html',
      filename: 'index.html',
      blockCount,
      code: htmlDocument(renderHtmlElement(ast), title, options.theme),
    };
  }

  if (options.format === 'wordpress') {
    const themeName = title.replace(/[^a-zA-Z0-9 ]/g, '').trim() || 'PROQUELEC';
    const slug = themeName.toLowerCase().replace(/\s+/g, '-');
    const body = renderHtmlElement(ast);
    const files: WordPressFiles = {
      'style.css': `/*
Theme Name: ${themeName}
Theme URI: https://example.com
Author: Builder PROQUELEC
Description: Thème généré automatiquement depuis le builder.
Version: 1.0.0
Text Domain: ${slug}
*/

${buildThemeCss(options.theme)}
`,
      'functions.php': `<?php
/**
 * ${themeName} — fonctions du thème générées par le Builder PROQUELEC.
 */
if (!defined('ABSPATH')) { exit; }

add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('html5', ['style', 'script']);
});

add_action('wp_enqueue_scripts', function () {
    wp_enqueue_style('${slug}-style', get_stylesheet_uri(), [], '1.0.0');
});
`,
      'index.php': `<?php get_header(); ?>
<main id="primary" class="pq-page">
<?php
if (have_posts()) {
    while (have_posts()) {
        the_post();
        the_content();
    }
}
?>
</main>
<?php get_footer(); ?>
`,
      'page.php': `<?php
/**
 * Template de page généré depuis le Builder PROQUELEC.
 * Remplacez le contenu ci-dessous par votre structure exportée.
 */
get_header();
?>
<main id="primary" class="pq-page">
${body}
</main>
<?php get_footer(); ?>
`,
    };

    return {
      format: 'wordpress',
      filename: `${slug || 'proquelec'}-theme`,
      blockCount,
      files,
      code: Object.entries(files)
        .map(([name, content]) => `/* ===== ${name} ===== */\n${content}`)
        .join('\n\n'),
    };
  }

  const componentName = sanitizeComponentName(options.componentName || 'ExportedPage');
  const jsx = renderJsxElement(ast, 2);
  const code = `import React from 'react';

/**
 * ${componentName} — composant généré depuis le Builder PROQUELEC.
 * Styles : Tailwind CSS + variables de thème inline.
 */
export default function ${componentName}() {
  return (
${jsx}
  );
}
`;

  return {
    format: 'react',
    filename: `${componentName}.tsx`,
    blockCount,
    code,
  };
}
