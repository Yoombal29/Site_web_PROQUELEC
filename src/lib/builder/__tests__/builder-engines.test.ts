import { describe, expect, it } from 'vitest';
import {
  contrastRatio,
  ensureAccessibleColor,
  formatContrast,
  parseColor,
  readableTextColor,
  wcagLevel,
} from '../color';
import { generateExport, normalizeCraftDocument } from '../export-engine';
import { auditCraftDocument, reportToMarkdown } from '../a11y-audit';
import {
  detectSector,
  enrichCraftTree,
  generateSectorContent,
  placeholderImage,
  suggestBlocks,
} from '../content-generator';
import { DEFAULT_THEME, THEME_PRESETS, useBuilderThemeStore } from '@/stores/builder-theme.store';

const serializedStructure = () => ({
  ROOT: {
    type: 'div',
    nodes: ['hero', 'image', 'contact'],
    props: {},
    linkedNodes: {},
    isCanvas: true,
  },
  hero: {
    type: { resolvedName: 'ElectricHeroBlock' },
    nodes: [],
    props: {
      badge: 'Certifié',
      headline: 'Électricien de confiance',
      subheadline: 'Intervention rapide et garantie.',
      ctaLabel: 'Demander un devis',
      ctaHref: '/contact',
      accentColor: '#f59e0b',
      backgroundColor: '#ffffff',
      textColor: '#0f172a',
    },
    parent: 'ROOT',
    linkedNodes: {},
    isCanvas: false,
    displayName: 'ElectricHeroBlock',
  },
  image: {
    type: { resolvedName: 'ImageBlock' },
    nodes: [],
    props: { src: 'https://example.com/photo.jpg', alt: 'Tableau électrique' },
    parent: 'ROOT',
    linkedNodes: {},
    isCanvas: false,
    displayName: 'ImageBlock',
  },
  contact: {
    type: { resolvedName: 'ElectricContactBlock' },
    nodes: [],
    props: { title: 'Parlons de votre projet', ctaLabel: 'Nous contacter', phone: '+221 33 000 00 00' },
    parent: 'ROOT',
    linkedNodes: {},
    isCanvas: false,
    displayName: 'ElectricContactBlock',
  },
});

describe('color utilities', () => {
  it('parses hex and rgb colors', () => {
    expect(parseColor('#fff')).toMatchObject({ r: 255, g: 255, b: 255 });
    expect(parseColor('rgb(15, 23, 42)')).toMatchObject({ r: 15, g: 23, b: 42 });
    expect(parseColor('not-a-color')).toBeNull();
  });

  it('computes WCAG contrast ratio and level', () => {
    const ratio = contrastRatio('#000000', '#ffffff');
    expect(ratio).toBeCloseTo(21, 1);
    expect(wcagLevel(ratio)).toBe('AAA');
    expect(wcagLevel(2.1)).toBe('fail');
    expect(wcagLevel(3.2, true)).toBe('AA-large');
    expect(formatContrast(4.567)).toBe('4.57:1');
  });

  it('suggests an accessible color and readable text', () => {
    const fixed = ensureAccessibleColor('#cccccc', '#ffffff', 4.5);
    expect(contrastRatio(fixed, '#ffffff')).toBeGreaterThanOrEqual(4.5);
    expect(readableTextColor('#ffffff')).toBe('#0f172a');
    expect(readableTextColor('#0f172a')).toBe('#ffffff');
  });
});

describe('export engine', () => {
  it('normalizes serialized Craft structures', () => {
    const doc = normalizeCraftDocument(serializedStructure());
    expect(doc.rootId).toBe('ROOT');
    expect(Object.keys(doc.nodes)).toHaveLength(4);
  });

  it('generates a clean static HTML document', () => {
    const result = generateExport(serializedStructure(), {
      format: 'html',
      title: 'Page test',
    });
    expect(result.filename).toBe('index.html');
    expect(result.code).toContain('<!DOCTYPE html>');
    expect(result.code).toContain('Électricien de confiance');
    expect(result.code).toContain('<img');
    expect(result.blockCount).toBe(3);
  });

  it('generates a React component', () => {
    const result = generateExport(serializedStructure(), {
      format: 'react',
      title: 'Page test',
      componentName: 'TestPage',
    });
    expect(result.filename).toBe('TestPage.tsx');
    expect(result.code).toContain('export default function TestPage');
    expect(result.code).toContain('className="pq-page"');
  });

  it('generates a WordPress theme bundle', () => {
    const result = generateExport(serializedStructure(), {
      format: 'wordpress',
      title: 'PROQUELEC',
    });
    expect(result.files?.['style.css']).toContain('Theme Name: PROQUELEC');
    expect(result.files?.['functions.php']).toContain('<?php');
    expect(result.files?.['index.php']).toContain('get_header');
  });

  it('exports the structure as JSON', () => {
    const result = generateExport(serializedStructure(), { format: 'json', title: 'JSON' });
    const parsed = JSON.parse(result.code);
    expect(parsed.title).toBe('JSON');
    expect(parsed.structure.rootId).toBe('ROOT');
  });
});

describe('accessibility audit', () => {
  it('flags a missing image alternative', () => {
    const structure = serializedStructure();
    structure.image.props.alt = '';
    const report = auditCraftDocument(structure);
    expect(report.issues.some((issue) => issue.rule === 'image-alt')).toBe(true);
    expect(report.passed).toBe(false);
    expect(report.score).toBeLessThan(100);
  });

  it('passes a well-formed page', () => {
    const report = auditCraftDocument(serializedStructure(), {
      primaryColor: '#0f172a',
      surfaceColor: '#ffffff',
    });
    expect(report.counts.error).toBe(0);
    expect(report.score).toBe(100);
    expect(reportToMarkdown(report)).toContain('Aucun problème détecté');
  });
});

describe('content generator', () => {
  it('detects sectors from a free prompt', () => {
    expect(detectSector('Je tiens un restaurant avec menu du jour')).toBe('restaurant');
    expect(detectSector('clinique et cabinet médical')).toBe('sante');
    expect(detectSector('agence immobilière à Dakar')).toBe('immobilier');
    expect(detectSector('bonjour')).toBe('generic');
  });

  it('generates deterministic sector content', () => {
    const content = generateSectorContent('sante', { city: 'Dakar' });
    expect(content.services).toHaveLength(3);
    expect(content.hero.stats).toHaveLength(3);
    expect(content.contact.address).toBe('Dakar');
    expect(content.theme.primary).toBe('#0d9488');
  });

  it('builds deterministic placeholder SVG images', () => {
    const image = placeholderImage('Test', '#000000', '#ffffff', 100, 100);
    expect(image.startsWith('data:image/svg+xml')).toBe(true);
    expect(decodeURIComponent(image)).toContain('Test');
  });

  it('suggests relevant blocks per sector', () => {
    const suggestions = suggestBlocks('restaurant');
    expect(suggestions.some((item) => item.type === 'GoogleMapBlock')).toBe(true);
    expect(suggestBlocks('education').some((item) => item.type === 'CalendlyBlock')).toBe(true);
  });

  it('enriches an empty page with sector content', () => {
    const structure = serializedStructure();
    structure.hero.props = {
      headline: '',
      subheadline: 'Double-cliquez pour éditer',
      ctaLabel: 'Cliquez ici',
    };
    const { updates } = enrichCraftTree(structure, 'sante');
    const heroUpdate = updates.find((update) => update.nodeId === 'hero');
    expect(heroUpdate?.patch.headline).toBeTruthy();
    expect(heroUpdate?.patch.subheadline).toBeTruthy();
  });
});

describe('builder theme store', () => {
  it('applies a preset and exposes brand tokens', () => {
    useBuilderThemeStore.getState().loadTheme(DEFAULT_THEME);
    const preset = THEME_PRESETS.find((item) => item.id === 'ocean');
    expect(preset).toBeTruthy();
    useBuilderThemeStore.getState().applyPreset('ocean');
    const theme = useBuilderThemeStore.getState().themeConfig;
    expect(theme.primaryColor).toBe(preset?.colors.primaryColor);
    expect(theme.accentColor).toBe(preset?.colors.accentColor);
    expect(document.documentElement.style.getPropertyValue('--theme-primary-color')).toBe(
      preset?.colors.primaryColor,
    );
  });

  it('toggles between light and dark mode', () => {
    useBuilderThemeStore.getState().loadTheme({ ...DEFAULT_THEME, mode: 'light' });
    useBuilderThemeStore.getState().toggleMode();
    expect(useBuilderThemeStore.getState().themeConfig.mode).toBe('dark');
    expect(useBuilderThemeStore.getState().themeConfig.surfaceColor).toBe('#0f172a');
    useBuilderThemeStore.getState().toggleMode();
    expect(useBuilderThemeStore.getState().themeConfig.mode).toBe('light');
  });
});
