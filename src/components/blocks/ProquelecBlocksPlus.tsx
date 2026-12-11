/**
 * ProquelecBlocksPlus.tsx
 * Extension premium : 60+ nouveaux blocs pour atteindre ~85 blocs au total.
 */
import React, { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { useNode } from '@craftjs/core';
import { getUniversalStyles } from './universalStyles';
import { resolveDynamicContent } from '@/lib/dynamic-data/resolver';
import { InlineTextEditor } from '../god-builder/InlineTextEditor';
import {
  SettingsLabel,
  SettingsInput,
  SettingsTextarea,
  SettingsSelect,
  SettingsColor,
  SettingsRow,
} from './ProquelecBlocks';
import { AutoSettingsPanel } from './AutoSettingsPanel';
import { toast } from 'sonner';
import { Phone, Mail, MapPin, Clock, Sparkles, Check, Send } from 'lucide-react';


type SettingsInputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  value?: string | number;
};
type SettingsTextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  value?: string | number;
};
type SettingsSelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  value?: string | number;
  options: { value: string | number; label: string }[];
};
type SettingsColorProps = SettingsInputProps;

const Input = (p: SettingsInputProps) => <SettingsInput {...p} />;
const Textarea = (p: SettingsTextareaProps) => <SettingsTextarea {...p} />;
const Select = ({ value, options, onChange, ...props }: SettingsSelectProps) => (
  <SettingsSelect
    {...props}
    value={String(value ?? '')}
    onChange={onChange}
    options={options.map((option) => ({ value: String(option.value), label: option.label }))}
  />
);
const Color = (p: SettingsColorProps) => <SettingsColor {...p} />;
const Row = (p: { children: React.ReactNode }) => <SettingsRow {...p} />;
const Label = (p: { label: string }) => <SettingsLabel {...p} />;
const Flex = ({ children, className }: any) => (
  <div className={'flex items-center gap-2 ' + (className || '')}>{children}</div>
);
const Grid2 = ({ children }: any) => <div className="grid grid-cols-2 gap-2">{children}</div>;

const splitLines = (value: string) =>
  String(value || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

const parsePipeItems = <T,>(value: string, mapper: (parts: string[], raw: string) => T) =>
  splitLines(value).map((line) =>
    mapper(
      line.split('|').map((part) => part.trim()),
      line,
    ),
  );

const useCraftRef = <T extends HTMLElement = HTMLElement>() => {
  const {
    connectors: { connect, drag },
  } = useNode();

  return useCallback(
    (ref: T | null) => {
      if (ref) connect(drag(ref));
    },
    [connect, drag],
  );
};

const DEFAULT_CAROUSEL_IMAGES = [
  'https://placehold.co/800x400/2563eb/ffffff?text=Image+1',
  'https://placehold.co/800x400/1e293b/ffffff?text=Image+2',
  'https://placehold.co/800x400/475569/ffffff?text=Image+3',
];

// ── 1. HeadingBlock ──
export const HeadingBlock = (props: any) => {
  const {
    text = 'Titre de la section',
    level = 'h2',
    fontSize = 32,
    textAlign = 'left',
    color = '#0f172a',
    fontWeight = '700',
    lineHeight = '1.3',
    letterSpacing,
  } = props;
  const {
    connectors: { connect, drag },
    selected,
    actions: { setProp },
  } = useNode((n: any) => ({ selected: n.events.selected }));
  const u = getUniversalStyles(props);
  const Tag = level;
  const displayVal = resolveDynamicContent(text);
  return React.createElement(
    Tag,
    {
      ref: (r: any) => {
        if (r) connect(drag(r));
      },
      style: {
        fontSize,
        textAlign,
        color,
        fontWeight,
        lineHeight,
        letterSpacing: letterSpacing ? letterSpacing + 'px' : void 0,
        ...u.style,
      },
      className: 'proquelec-builder-node m-0 ' + u.className,
      onClick: () => !selected && selected,
    },
    selected
      ? React.createElement(InlineTextEditor, {
          value: displayVal,
          onChange: (v: string) => setProp((p: any) => (p.text = v)),
          tagName: Tag,
          style: { fontSize, textAlign, color, fontWeight, lineHeight },
        })
      : displayVal,
  );
};
const HeadingSettings = () => {
  const {
    actions: { setProp },
    text,
    level,
    fontSize,
    textAlign,
    color,
    fontWeight,
    lineHeight,
    letterSpacing,
  } = useNode((n: any) => ({ ...n.data.props }));
  return (
    <div className="space-y-3">
      <Row>
        <Label label="Texte" />
        <Input value={text} onChange={(e: any) => setProp((p: any) => (p.text = e.target.value))} />
      </Row>
      <Row>
        <Label label="Niveau" />
        <Select
          value={level}
          onChange={(e: any) => setProp((p: any) => (p.level = e.target.value))}
          options={[
            { value: 'h1', label: 'H1' },
            { value: 'h2', label: 'H2' },
            { value: 'h3', label: 'H3' },
            { value: 'h4', label: 'H4' },
            { value: 'h5', label: 'H5' },
            { value: 'h6', label: 'H6' },
          ]}
        />
      </Row>
      <Grid2>
        <Row>
          <Label label="Taille (px)" />
          <Input
            type="number"
            value={fontSize}
            onChange={(e: any) => setProp((p: any) => (p.fontSize = parseInt(e.target.value)))}
          />
        </Row>
        <Row>
          <Label label="Poids" />
          <Select
            value={fontWeight}
            onChange={(e: any) => setProp((p: any) => (p.fontWeight = e.target.value))}
            options={[
              { value: '300', label: 'Light' },
              { value: '400', label: 'Normal' },
              { value: '600', label: 'Semi-bold' },
              { value: '700', label: 'Bold' },
              { value: '900', label: 'Black' },
            ]}
          />
        </Row>
      </Grid2>
      <Row>
        <Label label="Alignement" />
        <Select
          value={textAlign}
          onChange={(e: any) => setProp((p: any) => (p.textAlign = e.target.value))}
          options={[
            { value: 'left', label: 'Gauche' },
            { value: 'center', label: 'Centre' },
            { value: 'right', label: 'Droite' },
          ]}
        />
      </Row>
      <Row>
        <Label label="Couleur" />
        <Color
          value={color}
          onChange={(e: any) => setProp((p: any) => (p.color = e.target.value))}
        />
      </Row>
      <Grid2>
        <Row>
          <Label label="Interligne" />
          <Input
            type="number"
            step={0.1}
            value={lineHeight}
            onChange={(e: any) => setProp((p: any) => (p.lineHeight = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Espacement (px)" />
          <Input
            type="number"
            value={letterSpacing}
            onChange={(e: any) =>
              setProp((p: any) => (p.letterSpacing = parseInt(e.target.value) || 0))
            }
          />
        </Row>
      </Grid2>
    </div>
  );
};
HeadingBlock.craft = {
  displayName: 'Titre',
  props: {
    text: 'Titre de la section',
    level: 'h2',
    fontSize: 32,
    textAlign: 'left',
    color: '#0f172a',
    fontWeight: '700',
    lineHeight: '1.3',
  },
  related: { settings: HeadingSettings },
};

// ── 2. ListBlock ──
export const ListBlock = (props: any) => {
  const { items = ['Élément 1', 'Élément 2', 'Élément 3'], ordered = false } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const Tag = ordered ? 'ol' : 'ul';
  return React.createElement(
    Tag,
    {
      ref: (r: any) => {
        if (r) connect(drag(r));
      },
      style: { paddingLeft: '1.5em', ...u.style },
      className: 'proquelec-builder-node ' + u.className,
    },
    items.map((item: string, i: number) =>
      React.createElement(
        'li',
        { key: i, className: 'text-slate-700 mb-1' },
        resolveDynamicContent(item),
      ),
    ),
  );
};
const ListSettings = () => {
  const {
    actions: { setProp },
    items,
    ordered,
  } = useNode((n: any) => ({ ...n.data.props }));
  return (
    <div className="space-y-3">
      <Row>
        <Label label="Type" />
        <Select
          value={ordered ? 'ordered' : 'unordered'}
          onChange={(e: any) => setProp((p: any) => (p.ordered = e.target.value === 'ordered'))}
          options={[
            { value: 'unordered', label: 'Puce' },
            { value: 'ordered', label: 'Numérotée' },
          ]}
        />
      </Row>
      <Row>
        <Label label="Éléments (1 par ligne)" />
        <Textarea
          rows={5}
          value={(items || []).join('\n')}
          onChange={(e: any) =>
            setProp(
              (p: any) => (p.items = e.target.value.split('\n').filter((s: string) => s.trim())),
            )
          }
        />
      </Row>
    </div>
  );
};
ListBlock.craft = {
  displayName: 'Liste',
  props: { items: ['Élément 1', 'Élément 2', 'Élément 3'], ordered: false },
  related: { settings: ListSettings },
};

// ── 3. QuoteBlock ──
export const QuoteBlock = (props: any) => {
  const {
    quote = "Le meilleur moyen de prédire l'avenir est de le créer.",
    author = 'Peter Drucker',
    role = 'Auteur',
    accentColor = '#2563eb',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <figure
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ borderLeft: '4px solid ' + accentColor, padding: '16px 20px', ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      <blockquote className="text-lg italic text-slate-700 mb-3 font-medium">
        "{resolveDynamicContent(quote)}"
      </blockquote>
      <figcaption className="text-sm">
        <strong>{resolveDynamicContent(author)}</strong>
        {role ? <span className="text-slate-500"> — {resolveDynamicContent(role)}</span> : null}
      </figcaption>
    </figure>
  );
};
const QuoteSettings = () => {
  const {
    actions: { setProp },
    quote,
    author,
    role,
    accentColor,
  } = useNode((n: any) => ({ ...n.data.props }));
  return (
    <div className="space-y-3">
      <Row>
        <Label label="Citation" />
        <Textarea
          rows={3}
          value={quote}
          onChange={(e: any) => setProp((p: any) => (p.quote = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Auteur" />
        <Input
          value={author}
          onChange={(e: any) => setProp((p: any) => (p.author = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Rôle" />
        <Input value={role} onChange={(e: any) => setProp((p: any) => (p.role = e.target.value))} />
      </Row>
      <Row>
        <Label label="Accent" />
        <Color
          value={accentColor}
          onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))}
        />
      </Row>
    </div>
  );
};
QuoteBlock.craft = {
  displayName: 'Citation',
  props: {
    quote: "Le meilleur moyen de prédire l'avenir est de le créer.",
    author: 'Peter Drucker',
    role: 'Auteur',
    accentColor: '#2563eb',
  },
  related: { settings: QuoteSettings },
};

// ── 4. TableBlock ──
export const TableBlock = (props: any) => {
  const {
    headers = ['Colonne 1', 'Colonne 2', 'Colonne 3'],
    rows = [
      ['A1', 'B1', 'C1'],
      ['A2', 'B2', 'C2'],
    ],
    striped = true,
    headerBg = '#0f172a',
    headerColor = '#ffffff',
    borderColor = '#e2e8f0',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={u.style}
      className={'proquelec-builder-node overflow-x-auto ' + u.className}
    >
      <table className="w-full text-left border-collapse">
        {headers.length > 0 && (
          <thead>
            <tr>
              {headers.map((h: string, i: number) => (
                <th
                  key={i}
                  style={{
                    background: headerBg,
                    color: headerColor,
                    borderColor,
                    padding: '10px 12px',
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  {resolveDynamicContent(h)}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody>
          {rows.map((row: string[], ri: number) => (
            <tr key={ri} style={{ background: striped && ri % 2 === 1 ? '#f8fafc' : 'white' }}>
              {row.map((c: string, ci: number) => (
                <td
                  key={ci}
                  style={{ border: '1px solid ' + borderColor, padding: '8px 12px', fontSize: 13 }}
                >
                  {resolveDynamicContent(c)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
const TableSettings = () => {
  const {
    actions: { setProp },
    headers,
    rows,
    striped,
    headerBg,
    headerColor,
  } = useNode((n: any) => ({ ...n.data.props }));
  return (
    <div className="space-y-3">
      <Row>
        <Label label="En-têtes (séparés par |)" />
        <Input
          value={headers.join(' | ')}
          onChange={(e: any) =>
            setProp(
              (p: any) => (p.headers = e.target.value.split('|').map((s: string) => s.trim())),
            )
          }
        />
      </Row>
      <Row>
        <Label label="Lignes (| cellules, ; lignes)" />
        <Textarea
          rows={4}
          value={rows.map((r: string[]) => r.join(' | ')).join(' ;\n')}
          onChange={(e: any) =>
            setProp(
              (p: any) =>
                (p.rows = e.target.value
                  .split(';')
                  .map((l: string) =>
                    l
                      .split('|')
                      .map((s: string) => s.trim())
                      .filter(Boolean),
                  )
                  .filter((a: any) => a.length > 0)),
            )
          }
        />
      </Row>
      <Flex>
        <label className="text-xs text-slate-400">
          <input
            type="checkbox"
            checked={striped}
            onChange={(e: any) => setProp((p: any) => (p.striped = e.target.checked))}
            className="mr-1"
          />
          Rayé
        </label>
      </Flex>
      <Grid2>
        <Row>
          <Label label="Couleur en-tête" />
          <Color
            value={headerBg}
            onChange={(e: any) => setProp((p: any) => (p.headerBg = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Texte en-tête" />
          <Color
            value={headerColor}
            onChange={(e: any) => setProp((p: any) => (p.headerColor = e.target.value))}
          />
        </Row>
      </Grid2>
    </div>
  );
};
TableBlock.craft = {
  displayName: 'Tableau',
  props: {
    headers: ['Colonne 1', 'Colonne 2', 'Colonne 3'],
    rows: [
      ['A1', 'B1', 'C1'],
      ['A2', 'B2', 'C2'],
    ],
    striped: true,
    headerBg: '#0f172a',
    headerColor: '#ffffff',
  },
  related: { settings: TableSettings },
};

// ── 5. CodeBlock ──
export const CodeBlock = (props: any) => {
  const {
    code = 'console.log("Hello World");',
    language = 'javascript',
    showLineNumbers = true,
    theme = 'dark',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const bg = theme === 'dark' ? '#1e293b' : '#f8fafc',
    tc = theme === 'dark' ? '#e2e8f0' : '#0f172a';
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        background: bg,
        color: tc,
        borderRadius: 8,
        padding: 16,
        fontSize: 13,
        fontFamily: "'Fira Code','Cascadia Code',monospace",
        overflow: 'auto',
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      <div className="flex items-center gap-2 mb-2 text-xs opacity-50">
        <span>▸ {language}</span>
      </div>
      {code.split('\n').map((line: string, i: number) => (
        <div key={i} className="whitespace-pre">
          {showLineNumbers && (
            <span className="opacity-40 mr-4 select-none">{String(i + 1).padStart(3, ' ')}</span>
          )}
          <span>{line}</span>
        </div>
      ))}
    </div>
  );
};
const CodeSettings = () => {
  const {
    actions: { setProp },
    code,
    language,
    showLineNumbers,
    theme,
  } = useNode((n: any) => ({ ...n.data.props }));
  return (
    <div className="space-y-3">
      <Row>
        <Label label="Langage" />
        <Input
          value={language}
          onChange={(e: any) => setProp((p: any) => (p.language = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Code" />
        <Textarea
          rows={8}
          value={code}
          onChange={(e: any) => setProp((p: any) => (p.code = e.target.value))}
        />
      </Row>
      <Flex>
        <label className="text-xs text-slate-400">
          <input
            type="checkbox"
            checked={showLineNumbers}
            onChange={(e: any) => setProp((p: any) => (p.showLineNumbers = e.target.checked))}
            className="mr-1"
          />
          N° lignes
        </label>
        <Select
          value={theme}
          onChange={(e: any) => setProp((p: any) => (p.theme = e.target.value))}
          options={[
            { value: 'dark', label: 'Sombre' },
            { value: 'light', label: 'Clair' },
          ]}
        />
      </Flex>
    </div>
  );
};
CodeBlock.craft = {
  displayName: 'Code',
  props: {
    code: 'console.log("Hello World");',
    language: 'javascript',
    showLineNumbers: true,
    theme: 'dark',
  },
  related: { settings: CodeSettings },
};

// ── 6. BlockquoteBlock ──
export const BlockquoteBlock = (props: any) => {
  const {
    text = 'Texte de la citation longue…',
    backgroundColor = '#f1f5f9',
    borderColor = '#2563eb',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <blockquote
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        background: backgroundColor,
        borderLeft: '4px solid ' + borderColor,
        padding: '16px 20px',
        borderRadius: '0 8px 8px 0',
        fontStyle: 'italic',
        color: '#334155',
        lineHeight: 1.7,
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      {resolveDynamicContent(text)}
    </blockquote>
  );
};
BlockquoteBlock.craft = {
  displayName: 'Bloc Citation',
  props: {
    text: 'Texte de la citation longue…',
    backgroundColor: '#f1f5f9',
    borderColor: '#2563eb',
  },
  related: { settings: AutoSettingsPanel },
};

// ── 7. HighlightedTextBlock ──
export const HighlightedTextBlock = (props: any) => {
  const {
    text = 'Texte surligné',
    highlightColor = '#fef08a',
    textColor = '#0f172a',
    fontSize = 18,
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <span
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        background: highlightColor,
        color: textColor,
        fontSize,
        padding: '2px 8px',
        borderRadius: 3,
        fontWeight: 600,
        display: 'inline-block',
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      {resolveDynamicContent(text)}
    </span>
  );
};
HighlightedTextBlock.craft = {
  displayName: 'Texte surligné',
  props: { text: 'Texte surligné', highlightColor: '#fef08a', textColor: '#0f172a', fontSize: 18 },
  related: { settings: AutoSettingsPanel },
};

// ── 8. DropCapBlock ──
export const DropCapBlock = (props: any) => {
  const {
    text = 'Lettre initiale en grande taille.',
    dropCapSize = 60,
    dropCapColor = '#2563eb',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <p
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ lineHeight: 1.8, ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      <span
        style={{
          fontSize: dropCapSize,
          color: dropCapColor,
          fontWeight: 700,
          float: 'left',
          lineHeight: 0.8,
          marginRight: 8,
          marginTop: 4,
        }}
      >
        {text.charAt(0)}
      </span>
      {text.slice(1)}
    </p>
  );
};
DropCapBlock.craft = {
  displayName: 'Lettrine',
  props: { text: 'Lettre initiale en grande taille.', dropCapSize: 60, dropCapColor: '#2563eb' },
  related: { settings: AutoSettingsPanel },
};

// ── 9. PullquoteBlock ──
export const PullquoteBlock = (props: any) => {
  const {
    text = 'Citation flottante.',
    align = 'right',
    width = '40%',
    accentColor = '#2563eb',
    fontSize = 22,
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <aside
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        float: align as any,
        width,
        margin: align === 'right' ? '0 0 16px 24px' : '0 24px 16px 0',
        fontSize,
        color: accentColor,
        fontWeight: 700,
        lineHeight: 1.3,
        fontStyle: 'italic',
        borderLeft: align === 'left' ? '3px solid ' + accentColor : 'none',
        borderRight: align === 'right' ? '3px solid ' + accentColor : 'none',
        padding: '0 16px',
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      "{resolveDynamicContent(text)}"
    </aside>
  );
};
PullquoteBlock.craft = {
  displayName: 'Citation flottante',
  props: {
    text: 'Citation flottante.',
    align: 'right',
    width: '40%',
    accentColor: '#2563eb',
    fontSize: 22,
  },
  related: { settings: AutoSettingsPanel },
};

// ── 10. DefinitionListBlock ──
export const DefinitionListBlock = (props: any) => {
  const {
    items = [
      ['Terme 1', 'Définition 1'],
      ['Terme 2', 'Définition 2'],
    ],
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <dl
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={u.style}
      className={'proquelec-builder-node space-y-3 ' + u.className}
    >
      {items.map(([term, def]: string[], i: number) => (
        <div key={i}>
          <dt className="font-bold text-slate-900">{resolveDynamicContent(term)}</dt>
          <dd className="text-slate-600 ml-4 mt-0.5">{resolveDynamicContent(def)}</dd>
        </div>
      ))}
    </dl>
  );
};
DefinitionListBlock.craft = {
  displayName: 'Liste définitions',
  props: {
    items: [
      ['Terme 1', 'Déf 1'],
      ['Terme 2', 'Déf 2'],
    ],
  },
  related: { settings: AutoSettingsPanel },
};

// ── 11. AddressBlock ──
export const AddressBlock = (props: any) => {
  const {
    company = 'PROQUELEC',
    street = 'Immeuble Coumba Castel, 12 rue Saint-Michel, 4e étage',
    city = 'Dakar',
    phone = '+221 33 848 68 55',
    email = 'proquelec@proquelec.sn',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <address
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ fontStyle: 'normal', lineHeight: 1.8, ...u.style }}
      className={'proquelec-builder-node not-italic ' + u.className}
    >
      <strong className="block text-slate-900">{company}</strong>
      <span className="block text-slate-600">{street}</span>
      <span className="block text-slate-600">{city}</span>
      <a href={'tel:' + phone} className="block text-blue-600 hover:underline">
        {phone}
      </a>
      <a href={'mailto:' + email} className="block text-blue-600 hover:underline">
        {email}
      </a>
    </address>
  );
};
AddressBlock.craft = {
  displayName: 'Adresse',
  props: {
    company: 'PROQUELEC',
    street: 'Immeuble Coumba Castel, 12 rue Saint-Michel, 4e étage',
    city: 'Dakar',
    phone: '+221 33 848 68 55',
    email: 'proquelec@proquelec.sn',
  },
  related: { settings: AutoSettingsPanel },
};

// ─────────────────────────────────────────────
// MEDIA BLOCKS
// ─────────────────────────────────────────────

// ── 12. ImageCarouselBlock ──
export const ImageCarouselBlock = (props: any) => {
  const {
    images = DEFAULT_CAROUSEL_IMAGES,
    altText = 'Image du carrousel',
    autoPlay = true,
    interval = 3000,
    showDots = true,
    showArrows = true,
    aspectRatio = '16/9',
    objectFit = 'cover',
  } = props;
  const craftRef = useCraftRef<HTMLDivElement>();
  const u = getUniversalStyles(props);
  const safeImages = useMemo(
    () => (Array.isArray(images) ? images.filter((src: string) => Boolean(src?.trim())) : []),
    [images],
  );
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (current >= safeImages.length) {
      setCurrent(0);
    }
  }, [current, safeImages.length]);

  useEffect(() => {
    if (!autoPlay || safeImages.length <= 1) return undefined;

    const timer = window.setInterval(
      () => setCurrent((index) => (index + 1) % safeImages.length),
      Math.max(1000, Number(interval) || 3000),
    );

    return () => window.clearInterval(timer);
  }, [autoPlay, interval, safeImages.length]);

  const goPrevious = useCallback(() => {
    if (safeImages.length > 1) {
      setCurrent((index) => (index - 1 + safeImages.length) % safeImages.length);
    }
  }, [safeImages.length]);

  const goNext = useCallback(() => {
    if (safeImages.length > 1) {
      setCurrent((index) => (index + 1) % safeImages.length);
    }
  }, [safeImages.length]);

  const currentImage = safeImages[current] || safeImages[0];

  return (
    <div
      ref={craftRef}
      style={{ position: 'relative', aspectRatio, overflow: 'hidden', borderRadius: 8, ...u.style }}
      className={'proquelec-builder-node group ' + u.className}
    >
      {currentImage ? (
        <img
          key={currentImage}
          src={currentImage}
          alt={`${altText} ${current + 1}`}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: objectFit as any,
            opacity: 1,
            transition: 'opacity 0.5s',
            borderRadius: 8,
          }}
        />
      ) : (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            background: '#f8fafc',
            color: '#64748b',
            fontSize: 13,
          }}
        >
          Aucune image
        </div>
      )}
      {showArrows && safeImages.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Image précédente"
            onClick={goPrevious}
            style={{
              position: 'absolute',
              left: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'rgba(0,0,0,0.5)',
              color: 'white',
              border: 'none',
              borderRadius: '50%',
              width: 32,
              height: 32,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 16,
              opacity: 0.7,
            }}
            className="hover:opacity-100 transition"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Image suivante"
            onClick={goNext}
            style={{
              position: 'absolute',
              right: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'rgba(0,0,0,0.5)',
              color: 'white',
              border: 'none',
              borderRadius: '50%',
              width: 32,
              height: 32,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 16,
              opacity: 0.7,
            }}
            className="hover:opacity-100 transition"
          >
            ›
          </button>
        </>
      )}
      {showDots && safeImages.length > 1 && (
        <div
          style={{
            position: 'absolute',
            bottom: 8,
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: 6,
          }}
        >
          {safeImages.map((_: string, i: number) => (
            <button
              key={i}
              type="button"
              aria-label={`Afficher l'image ${i + 1}`}
              onClick={() => setCurrent(i)}
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                border: 'none',
                cursor: 'pointer',
                background: i === current ? 'white' : 'rgba(255,255,255,0.4)',
                padding: 0,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};
const ImageCarouselSettings = () => {
  const {
    actions: { setProp },
    images,
    altText,
    autoPlay,
    interval,
    showDots,
    showArrows,
  } = useNode((n: any) => ({ ...n.data.props }));
  return (
    <div className="space-y-3">
      <Row>
        <Label label="URL images (1 par ligne)" />
        <Textarea
          rows={4}
          value={images.join('\n')}
          onChange={(e: any) =>
            setProp(
              (p: any) => (p.images = e.target.value.split('\n').filter((s: string) => s.trim())),
            )
          }
        />
      </Row>
      <Row>
        <Label label="Texte alternatif" />
        <Input
          value={altText}
          onChange={(e: any) => setProp((p: any) => (p.altText = e.target.value))}
        />
      </Row>
      <Flex>
        <label className="text-xs text-slate-400">
          <input
            type="checkbox"
            checked={autoPlay}
            onChange={(e: any) => setProp((p: any) => (p.autoPlay = e.target.checked))}
            className="mr-1"
          />
          Auto
        </label>
        <label className="text-xs text-slate-400">
          <input
            type="checkbox"
            checked={showDots}
            onChange={(e: any) => setProp((p: any) => (p.showDots = e.target.checked))}
            className="mr-1"
          />
          Points
        </label>
        <label className="text-xs text-slate-400">
          <input
            type="checkbox"
            checked={showArrows}
            onChange={(e: any) => setProp((p: any) => (p.showArrows = e.target.checked))}
            className="mr-1"
          />
          Flèches
        </label>
      </Flex>
      <Row>
        <Label label="Intervalle (ms)" />
        <Input
          type="number"
          value={interval}
          onChange={(e: any) => setProp((p: any) => (p.interval = parseInt(e.target.value)))}
        />
      </Row>
    </div>
  );
};
ImageCarouselBlock.craft = {
  displayName: 'Carrousel Images',
  props: {
    images: DEFAULT_CAROUSEL_IMAGES.slice(0, 2),
    altText: 'Image du carrousel',
    autoPlay: true,
    interval: 3000,
    showDots: true,
    showArrows: true,
    aspectRatio: '16/9',
    objectFit: 'cover',
  },
  related: { settings: ImageCarouselSettings },
};

// ── 13. VideoPopupBlock ──
export const VideoPopupBlock = (props: any) => {
  const {
    videoUrl = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail = '',
    buttonLabel = '▶ Lire la vidéo',
    width = 800,
    height = 450,
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const [open, setOpen] = useState(false);
  const embedUrl = videoUrl.includes('watch?v=')
    ? videoUrl.replace('watch?v=', 'embed/')
    : videoUrl.includes('youtu.be')
      ? videoUrl.replace('youtu.be/', 'youtube.com/embed/')
      : videoUrl;
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={u.style}
      className={'proquelec-builder-node ' + u.className}
    >
      <div
        onClick={() => setOpen(true)}
        style={{
          position: 'relative',
          cursor: 'pointer',
          borderRadius: 8,
          overflow: 'hidden',
          display: 'inline-block',
        }}
      >
        {thumbnail ? (
          <img src={thumbnail} alt="" style={{ width: 320, height: 180, objectFit: 'cover' }} />
        ) : (
          <div
            style={{
              width: 320,
              height: 180,
              background: 'linear-gradient(135deg,#1e293b,#0f172a)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 8,
            }}
          >
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 28,
                color: 'white',
              }}
            >
              ▶
            </div>
          </div>
        )}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span
            style={{
              background: 'rgba(0,0,0,0.7)',
              color: 'white',
              padding: '8px 20px',
              borderRadius: 20,
              fontSize: 14,
            }}
          >
            {buttonLabel}
          </span>
        </div>
      </div>
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.8)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ maxWidth: '90vw' }}>
            <iframe
              src={embedUrl + '?autoplay=1'}
              width={width}
              height={height}
              style={{ border: 'none', borderRadius: 8 }}
              allow="autoplay; encrypted-media"
            />
          </div>
        </div>
      )}
    </div>
  );
};
VideoPopupBlock.craft = {
  displayName: 'Popup Vidéo',
  props: {
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    buttonLabel: '▶ Lire la vidéo',
    width: 800,
    height: 450,
  },
  related: { settings: AutoSettingsPanel },
};

// ── 14. ImageHotspotBlock ──
export const ImageHotspotBlock = (props: any) => {
  const {
    image = 'https://placehold.co/600x400/1e293b/ffffff?text=Hotspot',
    hotspots = [
      { x: 30, y: 40, label: 'Point 1', desc: 'Description du point 1' },
      { x: 70, y: 60, label: 'Point 2', desc: 'Description du point 2' },
    ],
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const [active, setActive] = useState<number | null>(null);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ position: 'relative', display: 'inline-block', ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      <img src={image} alt="" style={{ maxWidth: '100%', display: 'block', borderRadius: 8 }} />
      {hotspots.map((h: any, i: number) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: h.x + '%',
            top: h.y + '%',
            transform: 'translate(-50%,-50%)',
          }}
        >
          <div
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: 'rgba(37,99,235,0.9)',
              border: '2px solid white',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: 12,
              fontWeight: 700,
              boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
            }}
          >
            +
          </div>
          {active === i && (
            <div
              style={{
                position: 'absolute',
                left: '50%',
                bottom: 'calc(100% + 8px)',
                transform: 'translateX(-50%)',
                background: '#1e293b',
                color: 'white',
                padding: '8px 12px',
                borderRadius: 6,
                fontSize: 12,
                whiteSpace: 'nowrap',
                zIndex: 10,
              }}
            >
              <strong>{h.label}</strong>
              {h.desc ? <span className="block text-slate-300 font-normal">{h.desc}</span> : null}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
ImageHotspotBlock.craft = {
  displayName: 'Image Hotspots',
  props: {
    image: 'https://placehold.co/600x400/1e293b/ffffff?text=Hotspot',
    hotspots: [
      { x: 30, y: 40, label: 'Point 1', desc: 'Description' },
      { x: 70, y: 60, label: 'Point 2', desc: 'Description' },
    ],
  },
  related: { settings: AutoSettingsPanel },
};

// ── 15. ImageComparisonBlock ──
export const ImageComparisonBlock = (props: any) => {
  const {
    imageBefore = 'https://placehold.co/600x400/94a3b8/ffffff?text=Avant',
    imageAfter = 'https://placehold.co/600x400/2563eb/ffffff?text=Après',
    labelBefore = 'Avant',
    labelAfter = 'Après',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const [pos, setPos] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const handleMove = (e: React.MouseEvent) => {
    const r = containerRef.current?.getBoundingClientRect();
    if (r) setPos(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)));
  };
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={u.style}
      className={'proquelec-builder-node ' + u.className}
    >
      <div
        ref={containerRef}
        onMouseMove={handleMove}
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '16/10',
          overflow: 'hidden',
          borderRadius: 8,
          cursor: 'ew-resize',
          userSelect: 'none',
        }}
      >
        <img
          src={imageAfter}
          alt=""
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            width: pos + '%',
            overflow: 'hidden',
            borderRight: '2px solid white',
          }}
        >
          <img
            src={imageBefore}
            alt=""
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              maxWidth: 'none',
            }}
          />
        </div>
        <div
          style={{
            position: 'absolute',
            top: 8,
            left: 8,
            background: 'rgba(0,0,0,0.6)',
            color: 'white',
            padding: '2px 8px',
            borderRadius: 4,
            fontSize: 11,
          }}
        >
          {labelBefore}
        </div>
        <div
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            background: 'rgba(0,0,0,0.6)',
            color: 'white',
            padding: '2px 8px',
            borderRadius: 4,
            fontSize: 11,
          }}
        >
          {labelAfter}
        </div>
        <div
          style={{
            position: 'absolute',
            left: pos + '%',
            top: '50%',
            transform: 'translate(-50%,-50%)',
            width: 40,
            height: 40,
            borderRadius: '50%',
            background: 'white',
            boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 16,
          }}
        >
          ↔
        </div>
      </div>
    </div>
  );
};
ImageComparisonBlock.craft = {
  displayName: 'Comparaison Image',
  props: {
    imageBefore: 'https://placehold.co/600x400/94a3b8/ffffff?text=Avant',
    imageAfter: 'https://placehold.co/600x400/2563eb/ffffff?text=Après',
    labelBefore: 'Avant',
    labelAfter: 'Après',
  },
  related: { settings: AutoSettingsPanel },
};

// ── 16. MasonryGalleryBlock ──
export const MasonryGalleryBlock = (props: any) => {
  const {
    images = [
      'https://placehold.co/300x400/2563eb/ffffff?text=1',
      'https://placehold.co/300x500/1e293b/ffffff?text=2',
      'https://placehold.co/300x300/475569/ffffff?text=3',
      'https://placehold.co/300x450/0f172a/ffffff?text=4',
    ],
    columns = 3,
    gap = 8,
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const cols = Array.from({ length: columns }, () => [] as string[]);
  images.forEach((src: string, i: number) => cols[i % columns].push(src));
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ display: 'flex', gap, alignItems: 'flex-start', ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      {cols.map((col: string[], ci: number) => (
        <div key={ci} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap }}>
          {col.map((src: string, si: number) => (
            <img
              key={si}
              src={src}
              alt=""
              style={{ width: '100%', display: 'block', borderRadius: 6, objectFit: 'cover' }}
            />
          ))}
        </div>
      ))}
    </div>
  );
};
MasonryGalleryBlock.craft = {
  displayName: 'Galerie Masonry',
  props: {
    images: [
      'https://placehold.co/300x400/2563eb/ffffff?text=1',
      'https://placehold.co/300x500/1e293b/ffffff?text=2',
      'https://placehold.co/300x300/475569/ffffff?text=3',
      'https://placehold.co/300x450/0f172a/ffffff?text=4',
    ],
    columns: 3,
    gap: 8,
  },
  related: { settings: AutoSettingsPanel },
};

// ── 17. LottieBlock ──
export const LottieBlock = (props: any) => {
  const {
    animationUrl = 'https://assets5.lottiefiles.com/packages/lf20_sZTNZn.json',
    width = 300,
    height = 300,
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ width, height, ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      <lottie-player
        src={animationUrl}
        autoplay
        loop
        style={{ width: '100%', height: '100%' }}
      ></lottie-player>
    </div>
  );
};
LottieBlock.craft = {
  displayName: 'Lottie Animation',
  props: {
    animationUrl: 'https://assets5.lottiefiles.com/packages/lf20_sZTNZn.json',
    width: 300,
    height: 300,
  },
  related: { settings: AutoSettingsPanel },
};

// ── 18. AudioBlock ──
export const AudioBlock = (props: any) => {
  const {
    url = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    title = 'Audio Player',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        padding: 12,
        background: '#f8fafc',
        borderRadius: 8,
        border: '1px solid #e2e8f0',
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      <p className="text-sm font-medium text-slate-700 mb-2">{title}</p>
      <audio controls src={url} style={{ width: '100%' }}>
        Your browser does not support audio.
      </audio>
    </div>
  );
};
AudioBlock.craft = {
  displayName: 'Audio',
  props: { url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', title: 'Audio' },
  related: { settings: AutoSettingsPanel },
};

// ── 19. FileDownloadBlock ──
export const FileDownloadBlock = (props: any) => {
  const {
    url = '#',
    label = 'Télécharger le fichier',
    fileSize = '2.4 Mo',
    icon = '📄',
    bgColor = '#f1f5f9',
    accentColor = '#2563eb',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <a
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      href={url}
      download
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        background: bgColor,
        padding: '10px 16px',
        borderRadius: 8,
        border: '1px solid ' + accentColor,
        color: '#0f172a',
        textDecoration: 'none',
        ...u.style,
      }}
      className={'proquelec-builder-node hover:bg-slate-100 transition ' + u.className}
    >
      <span style={{ fontSize: 24 }}>{icon}</span>
      <div>
        <span className="font-medium text-sm">{label}</span>
        {fileSize && <span className="block text-xs text-slate-500">{fileSize}</span>}
      </div>
      <span style={{ marginLeft: 'auto', color: accentColor, fontSize: 14 }}>↓</span>
    </a>
  );
};
FileDownloadBlock.craft = {
  displayName: 'Téléchargement',
  props: {
    url: '#',
    label: 'Télécharger le fichier',
    fileSize: '2.4 Mo',
    icon: '📄',
    bgColor: '#f1f5f9',
    accentColor: '#2563eb',
  },
  related: { settings: AutoSettingsPanel },
};

// ── 20. ThumbnailGalleryBlock ──
export const ThumbnailGalleryBlock = (props: any) => {
  const {
    images = [
      'https://placehold.co/600x400/2563eb/ffffff?text=1',
      'https://placehold.co/600x400/1e293b/ffffff?text=2',
      'https://placehold.co/600x400/475569/ffffff?text=3',
    ],
    gap = 8,
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const [active, setActive] = useState(0);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={u.style}
      className={'proquelec-builder-node ' + u.className}
    >
      <img
        src={images[active]}
        alt=""
        style={{
          width: '100%',
          aspectRatio: '16/9',
          objectFit: 'cover',
          borderRadius: 8,
          marginBottom: gap,
        }}
      />
      <div style={{ display: 'flex', gap }}>
        {images.map((src: string, i: number) => (
          <img
            key={i}
            src={src}
            alt=""
            onClick={() => setActive(i)}
            style={{
              width: 64,
              height: 48,
              objectFit: 'cover',
              borderRadius: 4,
              cursor: 'pointer',
              opacity: i === active ? 1 : 0.5,
              border: i === active ? '2px solid #2563eb' : '2px solid transparent',
            }}
          />
        ))}
      </div>
    </div>
  );
};
ThumbnailGalleryBlock.craft = {
  displayName: 'Galerie Vignettes',
  props: {
    images: [
      'https://placehold.co/600x400/2563eb/ffffff?text=1',
      'https://placehold.co/600x400/1e293b/ffffff?text=2',
      'https://placehold.co/600x400/475569/ffffff?text=3',
    ],
    gap: 8,
  },
  related: { settings: AutoSettingsPanel },
};
// ─────────────────────────────────────────────
// INTERACTIVE BLOCKS
// ─────────────────────────────────────────────

// ── 21. FlipBoxBlock ──
export const FlipBoxBlock = (props: any) => {
  const {
    frontText = 'Face avant',
    backText = 'Face arrière',
    frontBg = '#2563eb',
    backBg = '#1e293b',
    textColor = '#ffffff',
    height = 280,
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const [flipped, setFlipped] = useState(false);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      onClick={() => setFlipped(!flipped)}
      style={{ perspective: 1000, height, cursor: 'pointer', ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          transition: 'transform 0.6s',
          transformStyle: 'preserve-3d',
          transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backfaceVisibility: 'hidden',
            background: frontBg,
            color: textColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 12,
            padding: 24,
            fontSize: 18,
            fontWeight: 600,
            textAlign: 'center',
          }}
        >
          {resolveDynamicContent(frontText)}
        </div>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backfaceVisibility: 'hidden',
            background: backBg,
            color: textColor,
            transform: 'rotateY(180deg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 12,
            padding: 24,
            fontSize: 16,
            textAlign: 'center',
          }}
        >
          {resolveDynamicContent(backText)}
        </div>
      </div>
    </div>
  );
};
FlipBoxBlock.craft = {
  displayName: 'FlipBox',
  props: {
    frontText: 'Face avant',
    backText: 'Face arrière',
    frontBg: '#2563eb',
    backBg: '#1e293b',
    textColor: '#ffffff',
    height: 280,
  },
  related: { settings: AutoSettingsPanel },
};

// ── 22. CountdownBlock ──
export const CountdownBlock = (props: any) => {
  const {
    targetDate = '2027-01-01T00:00:00',
    labels = { days: 'Jours', hours: 'Heures', minutes: 'Minutes', seconds: 'Secondes' },
    boxBg = '#1e293b',
    boxTextColor = '#ffffff',
  } = props;
  const craftRef = useCraftRef<HTMLDivElement>();
  const u = getUniversalStyles(props);

  const calc = useCallback(() => {
    const d = new Date(targetDate).getTime() - Date.now();
    return d > 0
      ? {
          d: Math.floor(d / 86400000),
          h: Math.floor((d % 86400000) / 3600000),
          m: Math.floor((d % 3600000) / 60000),
          s: Math.floor((d % 60000) / 1000),
        }
      : { d: 0, h: 0, m: 0, s: 0 };
  }, [targetDate]);

  const [t, setT] = useState(() => calc());

  useEffect(() => {
    setT(calc());
    const timer = window.setInterval(() => setT(calc()), 1000);

    return () => window.clearInterval(timer);
  }, [calc]);

  const box = useMemo(
    () => ({
      background: boxBg,
      color: boxTextColor,
      borderRadius: 8,
      padding: '12px 16px',
      minWidth: 60,
      textAlign: 'center' as const,
    }),
    [boxBg, boxTextColor],
  );

  const timeParts = useMemo(
    () => [
      { l: labels.days, v: t.d },
      { l: labels.hours, v: t.h },
      { l: labels.minutes, v: t.m },
      { l: labels.seconds, v: t.s },
    ],
    [labels.days, labels.hours, labels.minutes, labels.seconds, t.d, t.h, t.m, t.s],
  );

  return (
    <div
      ref={craftRef}
      style={{ display: 'flex', gap: 12, justifyContent: 'center', ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      {timeParts.map((o, i: number) => (
        <div key={i}>
          <div style={box}>
            <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.2 }}>
              {String(o.v).padStart(2, '0')}
            </div>
            <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>{o.l}</div>
          </div>
        </div>
      ))}
    </div>
  );
};
CountdownBlock.craft = {
  displayName: 'Compte à rebours',
  props: {
    targetDate: '2027-01-01T00:00:00',
    labels: { days: 'Jours', hours: 'Heures', minutes: 'Minutes', seconds: 'Secondes' },
    boxBg: '#1e293b',
    boxTextColor: '#ffffff',
  },
  related: { settings: AutoSettingsPanel },
};

// ── 23. TestimonialCarouselBlock ──
export const TestimonialCarouselBlock = (props: any) => {
  const {
    items = [
      { text: 'Excellent service !', author: 'Jean Dupont', role: 'CEO', avatar: '' },
      { text: 'Produits de grande qualité.', author: 'Marie Martin', role: 'CTO', avatar: '' },
    ],
    bgColor = '#f8fafc',
    textColor = '#0f172a',
    accentColor = '#2563eb',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const [current, setCurrent] = useState(0);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ background: bgColor, borderRadius: 12, padding: 32, ...u.style }}
      className={'proquelec-builder-node relative ' + u.className}
    >
      {items.map((item: any, i: number) => (
        <div key={i} style={{ display: i === current ? 'block' : 'none', textAlign: 'center' }}>
          <div style={{ fontSize: 40, opacity: 0.2, lineHeight: 0.3 }}>""</div>
          <p
            style={{
              color: textColor,
              fontSize: 16,
              lineHeight: 1.7,
              maxWidth: 500,
              margin: '16px auto',
            }}
          >
            {item.text}
          </p>
          <div>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                background: accentColor,
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                margin: '0 auto 8px',
              }}
            >
              {item.author.charAt(0)}
            </div>
            <p style={{ color: textColor, fontWeight: 600, fontSize: 14 }}>{item.author}</p>
            {item.role && (
              <p style={{ color: textColor, opacity: 0.6, fontSize: 12 }}>{item.role}</p>
            )}
          </div>
        </div>
      ))}
      {items.length > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
          {items.map((_: any, i: number) => (
            <button
              key={i}
              type="button"
              aria-label={`Afficher le témoignage ${i + 1}`}
              onClick={() => setCurrent(i)}
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                border: 'none',
                cursor: 'pointer',
                background: i === current ? accentColor : '#cbd5e1',
                padding: 0,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};
TestimonialCarouselBlock.craft = {
  displayName: 'Carrousel Témoignages',
  props: {
    items: [
      { text: 'Excellent service !', author: 'Jean Dupont', role: 'CEO' },
      { text: 'Produits de grande qualité.', author: 'Marie Martin', role: 'CTO' },
    ],
    bgColor: '#f8fafc',
    textColor: '#0f172a',
    accentColor: '#2563eb',
  },
  related: { settings: AutoSettingsPanel },
};

// ── 24. FAQBlock ──
export const FAQBlock = (props: any) => {
  const {
    items = [
      { q: 'Question 1 ?', a: 'Réponse 1…' },
      { q: 'Question 2 ?', a: 'Réponse 2…' },
    ],
    activeColor = '#2563eb',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={u.style}
      className={
        'proquelec-builder-node divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden ' +
        u.className
      }
    >
      {items.map((item: any, i: number) => (
        <div key={i}>
          <button
            onClick={() => setOpen(open === i ? null : i)}
            style={{
              width: '100%',
              textAlign: 'left',
              padding: '12px 16px',
              border: 'none',
              background: open === i ? '#f8fafc' : 'white',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: 14,
              color: open === i ? activeColor : '#0f172a',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            {item.q}
            <span
              style={{
                transition: 'transform 0.2s',
                transform: open === i ? 'rotate(180deg)' : 'rotate(0deg)',
              }}
            >
              ▼
            </span>
          </button>
          {open === i && (
            <div
              style={{ padding: '0 16px 12px', fontSize: 13, color: '#475569', lineHeight: 1.7 }}
            >
              {item.a}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
FAQBlock.craft = {
  displayName: 'FAQ',
  props: {
    items: [
      { q: 'Question 1 ?', a: 'Réponse 1…' },
      { q: 'Question 2 ?', a: 'Réponse 2…' },
    ],
    activeColor: '#2563eb',
  },
  related: { settings: AutoSettingsPanel },
};

// ── 25. ModalBlock ──
export const ModalBlock = (props: any) => {
  const {
    buttonLabel = 'Ouvrir la modale',
    title = 'Titre de la modale',
    content = 'Contenu de la modale…',
    width = 480,
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const [open, setOpen] = useState(false);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={u.style}
      className={'proquelec-builder-node inline-block ' + u.className}
    >
      <button
        onClick={() => setOpen(true)}
        style={{
          background: '#2563eb',
          color: 'white',
          border: 'none',
          padding: '8px 20px',
          borderRadius: 8,
          cursor: 'pointer',
          fontSize: 14,
        }}
      >
        {buttonLabel}
      </button>
      {open && (
        <div
          onClick={() => setOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'white',
              borderRadius: 12,
              width: Math.min(
                Number(width) || 480,
                typeof window !== 'undefined' ? window.innerWidth - 32 : Number(width) || 480,
              ),
              maxHeight: '80vh',
              overflow: 'auto',
              padding: 24,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
              }}
            >
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>{title}</h3>
              <button
                onClick={() => setOpen(false)}
                style={{
                  border: 'none',
                  background: 'none',
                  fontSize: 20,
                  cursor: 'pointer',
                  color: '#94a3b8',
                }}
              >
                ✕
              </button>
            </div>
            <p style={{ color: '#475569', lineHeight: 1.7, fontSize: 14 }}>{content}</p>
          </div>
        </div>
      )}
    </div>
  );
};
ModalBlock.craft = {
  displayName: 'Modale',
  props: {
    buttonLabel: 'Ouvrir la modale',
    title: 'Titre',
    content: 'Contenu de la modale…',
    width: 480,
  },
  related: { settings: AutoSettingsPanel },
};

// ── 26. ToggleBlock ──
export const ToggleBlock = (props: any) => {
  const { label = 'Afficher plus', content = 'Contenu dépliable…', openByDefault = false } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const [open, setOpen] = useState(openByDefault);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ border: '1px solid #e2e8f0', borderRadius: 8, ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: '100%',
          textAlign: 'left',
          padding: '10px 14px',
          background: '#f8fafc',
          border: 'none',
          cursor: 'pointer',
          fontWeight: 600,
          fontSize: 13,
          display: 'flex',
          justifyContent: 'space-between',
          borderRadius: 8,
        }}
      >
        {label}
        <span
          style={{
            transition: 'transform 0.2s',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
        >
          ▾
        </span>
      </button>
      {open && (
        <div
          style={{
            padding: '10px 14px',
            fontSize: 13,
            color: '#475569',
            lineHeight: 1.7,
            borderTop: '1px solid #e2e8f0',
          }}
        >
          {content}
        </div>
      )}
    </div>
  );
};
ToggleBlock.craft = {
  displayName: 'Toggle',
  props: { label: 'Afficher plus', content: 'Contenu dépliable…', openByDefault: false },
  related: { settings: AutoSettingsPanel },
};

// ── 27. TimelineBlock ──
export const TimelineBlock = (props: any) => {
  const {
    items = [
      { year: '2023', title: 'Étape 1', desc: "Description de l'étape 1." },
      { year: '2024', title: 'Étape 2', desc: "Description de l'étape 2." },
    ],
    accentColor = '#2563eb',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={u.style}
      className={'proquelec-builder-node ' + u.className}
    >
      {items.map((item: any, i: number) => (
        <div
          key={i}
          style={{
            display: 'flex',
            gap: 16,
            paddingBottom: i < items.length - 1 ? 24 : 0,
            position: 'relative',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                background: accentColor,
                border: '3px solid #e2e8f0',
                flexShrink: 0,
              }}
            />
            {i < items.length - 1 && <div style={{ width: 2, flex: 1, background: '#e2e8f0' }} />}
          </div>
          <div>
            <span style={{ fontSize: 12, color: accentColor, fontWeight: 600 }}>{item.year}</span>
            <h4 style={{ margin: '2px 0 4px', fontSize: 15, fontWeight: 600 }}>{item.title}</h4>
            <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.6, margin: 0 }}>
              {item.desc}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};
TimelineBlock.craft = {
  displayName: 'Timeline',
  props: {
    items: [
      { year: '2023', title: 'Étape 1', desc: 'Description' },
      { year: '2024', title: 'Étape 2', desc: 'Description' },
    ],
    accentColor: '#2563eb',
  },
  related: { settings: AutoSettingsPanel },
};

// ── 28. StepsBlock ──
export const StepsBlock = (props: any) => {
  const {
    items = [
      { title: 'Étape 1', desc: "Description de l'étape 1." },
      { title: 'Étape 2', desc: "Description de l'étape 2." },
      { title: 'Étape 3', desc: "Description de l'étape 3." },
    ],
    accentColor = '#2563eb',
    layout = 'horizontal',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const isH = layout === 'horizontal';
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        display: 'flex',
        flexDirection: isH ? 'row' : 'column',
        gap: isH ? 24 : 16,
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      {items.map((item: any, i: number) => (
        <div
          key={i}
          style={{
            flex: isH ? 1 : 'none',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flexDirection: isH ? 'column' : 'row',
            textAlign: isH ? 'center' : 'left',
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: accentColor,
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: 14,
              flexShrink: 0,
            }}
          >
            {i + 1}
          </div>
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 2px' }}>{item.title}</h4>
            <p style={{ fontSize: 12, color: '#475569', margin: 0, lineHeight: 1.5 }}>
              {item.desc}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};
StepsBlock.craft = {
  displayName: 'Étapes',
  props: {
    items: [
      { title: 'Étape 1', desc: 'Desc' },
      { title: 'Étape 2', desc: 'Desc' },
      { title: 'Étape 3', desc: 'Desc' },
    ],
    accentColor: '#2563eb',
    layout: 'horizontal',
  },
  related: { settings: AutoSettingsPanel },
};

const TeamMembersSettings = () => {
  const {
    actions: { setProp },
    members,
    columns,
    gap,
  } = useNode((n: any) => ({ ...n.data.props }));
  const [local, setLocal] = useState<any[]>(members || []);
  const sync = (m: any[]) => {
    setLocal(m);
    setProp((p: any) => (p.members = m));
  };
  return (
    <div className="space-y-3">
      <SettingsRow>
        <SettingsLabel label="Colonnes" />
        <SettingsInput
          type="number"
          min={1}
          max={6}
          value={columns}
          onChange={(e: any) => setProp((p: any) => (p.columns = parseInt(e.target.value)))}
        />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Espacement" />
        <SettingsInput
          type="number"
          min={4}
          max={60}
          value={gap}
          onChange={(e: any) => setProp((p: any) => (p.gap = parseInt(e.target.value)))}
        />
      </SettingsRow>
      <div className="border-t border-slate-700 pt-3">
        <div className="flex items-center justify-between mb-2">
          <SettingsLabel label={`Membres (${local.length})`} />
          <button
            onClick={() =>
              sync([...local, { name: 'Nouveau', role: 'Rôle', photo: '', bio: 'Description' }])
            }
            className="text-[10px] px-2 py-1 rounded bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30"
          >
            + Ajouter
          </button>
        </div>
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {local.map((m: any, i: number) => (
            <div
              key={i}
              className="p-2 rounded-lg bg-slate-800/50 border border-slate-700 space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400">{m.name || 'Membre'}</span>
                <button
                  type="button"
                  aria-label={`Supprimer ${m.name || 'ce membre'}`}
                  onClick={() => sync(local.filter((_: any, j: number) => j !== i))}
                  className="text-[10px] text-red-400"
                >
                  ✕
                </button>
              </div>
              <input
                value={m.name || ''}
                onChange={(e: any) => {
                  const n = [...local];
                  n[i] = { ...n[i], name: e.target.value };
                  sync(n);
                }}
                className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs text-slate-200"
                placeholder="Nom"
              />
              <input
                value={m.role || ''}
                onChange={(e: any) => {
                  const n = [...local];
                  n[i] = { ...n[i], role: e.target.value };
                  sync(n);
                }}
                className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs text-slate-200"
                placeholder="Rôle"
              />
              <input
                value={m.photo || ''}
                onChange={(e: any) => {
                  const n = [...local];
                  n[i] = { ...n[i], photo: e.target.value };
                  sync(n);
                }}
                className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs text-slate-200"
                placeholder="URL photo (optionnel)"
              />
              <textarea
                value={m.bio || ''}
                onChange={(e: any) => {
                  const n = [...local];
                  n[i] = { ...n[i], bio: e.target.value };
                  sync(n);
                }}
                rows={2}
                className="w-full bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs text-slate-200 resize-none"
                placeholder="Bio"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ── 29. TeamMembersGridBlock ──
export const TeamMembersGridBlock = (props: any) => {
  const {
    members = [
      { name: 'Alice Dupont', role: 'CEO', photo: '', bio: 'Description…' },
      { name: 'Bob Martin', role: 'CTO', photo: '', bio: 'Description…' },
    ],
    columns = 3,
    gap = 20,
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        display: 'grid',
        gridTemplateColumns:
          'repeat(auto-fill,minmax(' + (columns > 3 ? '250' : '280') + 'px,1fr))',
        gap,
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      {members.map((m: any, i: number) => (
        <div
          key={i}
          style={{ textAlign: 'center', padding: 16, background: '#f8fafc', borderRadius: 8 }}
        >
          {m.photo ? (
            <img
              src={m.photo}
              alt=""
              style={{
                width: 96,
                height: 96,
                borderRadius: '50%',
                objectFit: 'cover',
                margin: '0 auto 12px',
              }}
            />
          ) : (
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: '50%',
                background: '#2563eb',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 28,
                fontWeight: 700,
                margin: '0 auto 12px',
              }}
            >
              {m.name.charAt(0)}
            </div>
          )}
          <h4 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 2px' }}>{m.name}</h4>
          <p style={{ fontSize: 12, color: '#2563eb', fontWeight: 500, margin: '0 0 6px' }}>
            {m.role}
          </p>
          <p style={{ fontSize: 12, color: '#475569', lineHeight: 1.5, margin: 0 }}>{m.bio}</p>
        </div>
      ))}
    </div>
  );
};
TeamMembersGridBlock.craft = {
  displayName: 'Membres Équipe',
  props: {
    members: [
      { name: 'Alice Dupont', role: 'CEO', photo: '', bio: 'Description…' },
      { name: 'Bob Martin', role: 'CTO', photo: '', bio: 'Description…' },
    ],
    columns: 3,
    gap: 20,
  },
  related: { settings: TeamMembersSettings },
};
// ─────────────────────────────────────────────
// MARKETING BLOCKS
// ─────────────────────────────────────────────

// ── 30. CallToActionBlock ──
export const CallToActionBlock = (props: any) => {
  const {
    title = 'Prêt à démarrer ?',
    description = "Rejoignez-nous dès aujourd'hui.",
    buttonText = 'Commencer',
    buttonUrl = '#',
    bgColor = '#2563eb',
    textColor = '#ffffff',
    buttonBg = '#ffffff',
    buttonTextColor = '#2563eb',
    layout = 'horizontal',
    padding = 48,
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const isH = layout === 'horizontal';
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        background: bgColor,
        color: textColor,
        padding,
        borderRadius: 12,
        display: 'flex',
        flexDirection: isH ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 20,
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      <div style={{ textAlign: isH ? 'left' : 'center' }}>
        <h3 style={{ margin: '0 0 6px', fontSize: 24, fontWeight: 700 }}>
          {resolveDynamicContent(title)}
        </h3>
        <p style={{ margin: 0, opacity: 0.9, fontSize: 14, lineHeight: 1.6 }}>
          {resolveDynamicContent(description)}
        </p>
      </div>
      <a
        href={buttonUrl}
        style={{
          background: buttonBg,
          color: buttonTextColor,
          padding: '10px 28px',
          borderRadius: 8,
          fontWeight: 600,
          fontSize: 14,
          textDecoration: 'none',
          whiteSpace: 'nowrap',
          display: 'inline-block',
          flexShrink: 0,
        }}
      >
        {buttonText}
      </a>
    </div>
  );
};
CallToActionBlock.craft = {
  displayName: 'CTA',
  props: {
    title: 'Prêt à démarrer ?',
    description: "Rejoignez-nous dès aujourd'hui.",
    buttonText: 'Commencer',
    buttonUrl: '#',
    bgColor: '#2563eb',
    textColor: '#ffffff',
    buttonBg: '#ffffff',
    buttonTextColor: '#2563eb',
    layout: 'horizontal',
    padding: 48,
  },
  related: { settings: AutoSettingsPanel },
};

// ── 31. PriceListBlock ──
export const PriceListBlock = (props: any) => {
  const {
    items = [
      { name: 'Pack Standard', price: '49€', desc: 'Description du pack', featured: false },
      { name: 'Pack Premium', price: '99€', desc: 'Description du pack', featured: true },
    ],
    columns = 3,
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(auto-fill,minmax(${columns > 3 ? 250 : 280}px,1fr))`,
        gap: 20,
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      {items.map((item: any, i: number) => (
        <div
          key={i}
          style={{
            border: item.featured ? '2px solid #2563eb' : '1px solid #e2e8f0',
            borderRadius: 12,
            padding: 24,
            textAlign: 'center',
            position: 'relative',
            background: item.featured ? '#f8fafc' : 'white',
          }}
        >
          {item.featured && (
            <span
              style={{
                position: 'absolute',
                top: -10,
                left: '50%',
                transform: 'translateX(-50%)',
                background: '#2563eb',
                color: 'white',
                padding: '2px 12px',
                borderRadius: 20,
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              Populaire
            </span>
          )}
          <h4 style={{ fontSize: 16, fontWeight: 600, margin: '0 0 8px' }}>{item.name}</h4>
          <div style={{ fontSize: 32, fontWeight: 700, color: '#0f172a', margin: '8px 0' }}>
            {item.price}
          </div>
          <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.6, margin: '0 0 16px' }}>
            {item.desc}
          </p>
          <button
            style={{
              width: '100%',
              background: item.featured ? '#2563eb' : '#f1f5f9',
              color: item.featured ? 'white' : '#0f172a',
              border: 'none',
              padding: '8px 16px',
              borderRadius: 8,
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: 13,
            }}
          >
            Souscrire
          </button>
        </div>
      ))}
    </div>
  );
};
PriceListBlock.craft = {
  displayName: 'Grille Tarifs',
  props: {
    items: [
      { name: 'Pack Standard', price: '49€', desc: 'Description', featured: false },
      { name: 'Pack Premium', price: '99€', desc: 'Description', featured: true },
    ],
    columns: 3,
  },
  related: { settings: AutoSettingsPanel },
};

// ── 32. StarRatingBlock ──
export const StarRatingBlock = (props: any) => {
  const { rating = 4.5, maxStars = 5, size = 24, color = '#f59e0b', showValue = true } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ display: 'flex', alignItems: 'center', gap: 6, ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      {Array.from({ length: maxStars }, (_, i) => (
        <span
          key={i}
          style={{
            fontSize: size,
            color: i < Math.floor(rating) ? color : i < rating ? color : '#e2e8f0',
            lineHeight: 1,
          }}
        >
          {i < Math.floor(rating) || (i === Math.floor(rating) && rating % 1 < 0.25)
            ? '★'
            : i < rating
              ? '⯨'
              : '☆'}
        </span>
      ))}
      {showValue && (
        <span style={{ fontSize: size * 0.7, color: '#64748b', fontWeight: 600 }}>
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
};
StarRatingBlock.craft = {
  displayName: 'Avis ★',
  props: { rating: 4.5, maxStars: 5, size: 24, color: '#f59e0b', showValue: true },
  related: { settings: AutoSettingsPanel },
};

// ── 33. SocialIconsBlock ──
export const SocialIconsBlock = (props: any) => {
  const {
    platforms = ['facebook', 'twitter', 'linkedin', 'instagram'],
    iconSize = 24,
    iconColor = '#0f172a',
    bgColor = 'transparent',
    shape = 'circle',
    gap = 12,
    alignment = 'center',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const icons: any = {
    facebook: 'f',
    twitter: '𝕏',
    linkedin: 'in',
    instagram: 'ig',
    youtube: '▶',
    github: '⌂',
    tiktok: '♪',
  };
  const urls: any = {
    facebook: 'https://facebook.com',
    twitter: 'https://twitter.com',
    linkedin: 'https://linkedin.com',
    instagram: 'https://instagram.com',
    youtube: 'https://youtube.com',
    github: 'https://github.com',
    tiktok: 'https://tiktok.com',
  };
  const borderRadius = shape === 'circle' ? '50%' : shape === 'square' ? '4px' : '0';
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ display: 'flex', gap, justifyContent: alignment, ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      {platforms.map((p: string, i: number) => (
        <a
          key={i}
          href={urls[p] || '#'}
          target="_blank"
          style={{
            width: iconSize + 16,
            height: iconSize + 16,
            borderRadius,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: bgColor,
            color: iconColor,
            fontSize: iconSize * 0.7,
            fontWeight: 700,
            textDecoration: 'none',
            border: '1px solid #e2e8f0',
          }}
        >
          {icons[p] || p.charAt(0).toUpperCase()}
        </a>
      ))}
    </div>
  );
};
SocialIconsBlock.craft = {
  displayName: 'Réseaux sociaux',
  props: {
    platforms: ['facebook', 'twitter', 'linkedin', 'instagram'],
    iconSize: 24,
    iconColor: '#0f172a',
    bgColor: 'transparent',
    shape: 'circle',
    gap: 12,
    alignment: 'center',
  },
  related: { settings: AutoSettingsPanel },
};

// ── 34. ShareButtonsBlock ──
export const ShareButtonsBlock = (props: any) => {
  const {
    buttons = ['facebook', 'twitter', 'linkedin', 'whatsapp'],
    size = 36,
    label = 'Partager :',
    alignment = 'center',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const shareLinks: any = {
    facebook: 'https://facebook.com/sharer.php?u=',
    twitter: 'https://twitter.com/intent/tweet?url=',
    linkedin: 'https://linkedin.com/sharing/share-offsite/?url=',
    whatsapp: 'https://wa.me/?text=',
    email: 'mailto:?body=',
  };
  const shareLabels: any = {
    facebook: 'f',
    twitter: '𝕏',
    linkedin: 'in',
    whatsapp: 'WA',
    email: '✉',
  };
  const shareBgs: any = {
    facebook: '#1877f2',
    twitter: '#000',
    linkedin: '#0a66c2',
    whatsapp: '#25d366',
    email: '#64748b',
  };
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        justifyContent: alignment,
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      {label && <span style={{ fontSize: 13, color: '#64748b', marginRight: 4 }}>{label}</span>}
      {buttons.map((b: string, i: number) => (
        <a
          key={i}
          href={
            shareLinks[b] +
            encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')
          }
          target="_blank"
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            background: shareBgs[b] || '#94a3b8',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: size * 0.35,
            fontWeight: 700,
            textDecoration: 'none',
          }}
        >
          {shareLabels[b] || b.charAt(0).toUpperCase()}
        </a>
      ))}
    </div>
  );
};
ShareButtonsBlock.craft = {
  displayName: 'Partage social',
  props: {
    buttons: ['facebook', 'twitter', 'linkedin', 'whatsapp'],
    size: 36,
    label: 'Partager :',
    alignment: 'center',
  },
  related: { settings: AutoSettingsPanel },
};

// ── 35. NewsletterBlock ──
export const NewsletterBlock = (props: any) => {
  const {
    title = 'Newsletter',
    description = 'Recevez nos actualités.',
    buttonText = "S'abonner",
    placeholder = 'Votre email',
    bgColor = '#f1f5f9',
    textColor = '#0f172a',
    accentColor = '#2563eb',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        background: bgColor,
        color: textColor,
        padding: 32,
        borderRadius: 12,
        textAlign: 'center',
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      <h3 style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 600 }}>
        {resolveDynamicContent(title)}
      </h3>
      <p style={{ margin: '0 0 16px', fontSize: 13, opacity: 0.7 }}>
        {resolveDynamicContent(description)}
      </p>
      <div style={{ display: 'flex', gap: 8, maxWidth: 400, margin: '0 auto' }}>
        <input
          type="email"
          placeholder={placeholder}
          style={{
            flex: 1,
            padding: '8px 14px',
            borderRadius: 6,
            border: '1px solid #e2e8f0',
            fontSize: 13,
            outline: 'none',
          }}
        />
        <button
          style={{
            background: accentColor,
            color: 'white',
            border: 'none',
            padding: '8px 18px',
            borderRadius: 6,
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: 13,
            whiteSpace: 'nowrap',
          }}
        >
          {buttonText}
        </button>
      </div>
    </div>
  );
};
NewsletterBlock.craft = {
  displayName: 'Newsletter',
  props: {
    title: 'Newsletter',
    description: 'Recevez nos actualités.',
    buttonText: "S'abonner",
    placeholder: 'Votre email',
    bgColor: '#f1f5f9',
    textColor: '#0f172a',
    accentColor: '#2563eb',
  },
  related: { settings: AutoSettingsPanel },
};
// ─────────────────────────────────────────────
// UTILITY BLOCKS
// ─────────────────────────────────────────────

// ── 36. BreadcrumbsBlock ──
export const BreadcrumbsBlock = (props: any) => {
  const {
    items = [
      { label: 'Accueil', url: '/' },
      { label: 'Services', url: '/services' },
      { label: 'Électricité', url: '#' },
    ],
    separator = '/',
    fontSize = 13,
    color = '#64748b',
    activeColor = '#0f172a',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <nav
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize, ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      {items.map((item: any, i: number) => (
        <React.Fragment key={i}>
          {i > 0 && <span style={{ color: '#94a3b8', fontSize: fontSize * 0.8 }}>{separator}</span>}
          {i < items.length - 1 ? (
            <a href={item.url} style={{ color, textDecoration: 'none', fontSize }}>
              {item.label}
            </a>
          ) : (
            <span style={{ color: activeColor, fontWeight: 600 }}>{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};
BreadcrumbsBlock.craft = {
  displayName: "Fil d'Ariane",
  props: {
    items: [
      { label: 'Accueil', url: '/' },
      { label: 'Services', url: '/services' },
      { label: 'Électricité', url: '#' },
    ],
    separator: '/',
    fontSize: 13,
    color: '#64748b',
    activeColor: '#0f172a',
  },
  related: { settings: AutoSettingsPanel },
};

// ── 37. AuthorBoxBlock ──
export const AuthorBoxBlock = (props: any) => {
  const {
    name = 'Jean Dupont',
    role = 'Auteur',
    bio = "Biographie de l'auteur…",
    photo = '',
    bgColor = '#f8fafc',
    accentColor = '#2563eb',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        display: 'flex',
        gap: 16,
        padding: 20,
        background: bgColor,
        borderRadius: 12,
        alignItems: 'center',
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      {photo ? (
        <img
          src={photo}
          alt=""
          style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover' }}
        />
      ) : (
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            background: accentColor,
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 24,
            fontWeight: 700,
            flexShrink: 0,
          }}
        >
          {name.charAt(0)}
        </div>
      )}
      <div>
        <h4 style={{ margin: '0 0 2px', fontSize: 15, fontWeight: 600 }}>{name}</h4>
        <p style={{ margin: '0 0 4px', fontSize: 12, color: accentColor, fontWeight: 500 }}>
          {role}
        </p>
        <p style={{ margin: 0, fontSize: 12, color: '#475569', lineHeight: 1.6 }}>{bio}</p>
      </div>
    </div>
  );
};
AuthorBoxBlock.craft = {
  displayName: 'Boîte Auteur',
  props: {
    name: 'Jean Dupont',
    role: 'Auteur',
    bio: 'Biographie…',
    photo: '',
    bgColor: '#f8fafc',
    accentColor: '#2563eb',
  },
  related: { settings: AutoSettingsPanel },
};

// ── 38. LogoGridBlock ──
export const LogoGridBlock = (props: any) => {
  const {
    logos = [
      'https://placehold.co/120x60/94a3b8/ffffff?text=Logo+1',
      'https://placehold.co/120x60/64748b/ffffff?text=Logo+2',
      'https://placehold.co/120x60/475569/ffffff?text=Logo+3',
    ],
    columns = 4,
    gap = 24,
    grayscale = true,
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(auto-fill,minmax(${columns > 4 ? 100 : 120}px,1fr))`,
        gap,
        alignItems: 'center',
        justifyItems: 'center',
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      {logos.map((src: string, i: number) => (
        <img
          key={i}
          src={src}
          alt={''}
          style={{
            maxWidth: '100%',
            height: 40,
            opacity: 0.6,
            filter: grayscale ? 'grayscale(1)' : 'none',
            transition: 'opacity 0.2s,filter 0.2s',
          }}
          className="hover:opacity-100 hover:grayscale-0"
        />
      ))}
    </div>
  );
};
LogoGridBlock.craft = {
  displayName: 'Grille Logos',
  props: {
    logos: [
      'https://placehold.co/120x60/94a3b8/ffffff?text=Logo+1',
      'https://placehold.co/120x60/64748b/ffffff?text=Logo+2',
      'https://placehold.co/120x60/475569/ffffff?text=Logo+3',
    ],
    columns: 4,
    gap: 24,
    grayscale: true,
  },
  related: { settings: AutoSettingsPanel },
};

// ── 39. CookieConsentBlock ──
export const CookieConsentBlock = (props: any) => {
  const {
    message = 'Ce site utilise des cookies pour améliorer votre expérience.',
    acceptText = 'Accepter',
    declineText = 'Refuser',
    bgColor = '#1e293b',
    textColor = '#ffffff',
    accentColor = '#2563eb',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        background: bgColor,
        color: textColor,
        padding: '12px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        zIndex: 9998,
        flexWrap: 'wrap',
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      <span style={{ fontSize: 13, lineHeight: 1.5 }}>{message}</span>
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          onClick={() => setVisible(false)}
          style={{
            background: accentColor,
            color: 'white',
            border: 'none',
            padding: '6px 16px',
            borderRadius: 6,
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          {acceptText}
        </button>
        <button
          onClick={() => setVisible(false)}
          style={{
            background: 'transparent',
            color: textColor,
            border: '1px solid rgba(255,255,255,0.3)',
            padding: '6px 16px',
            borderRadius: 6,
            cursor: 'pointer',
            fontSize: 12,
          }}
        >
          {declineText}
        </button>
      </div>
    </div>
  );
};
CookieConsentBlock.craft = {
  displayName: 'Cookies Consent',
  props: {
    message: 'Ce site utilise des cookies.',
    acceptText: 'Accepter',
    declineText: 'Refuser',
    bgColor: '#1e293b',
    textColor: '#ffffff',
    accentColor: '#2563eb',
  },
  related: { settings: AutoSettingsPanel },
};

// ── 40. BackToTopBlock ──
export const BackToTopBlock = (props: any) => {
  const {
    icon = '↑',
    label = '',
    bgColor = '#0f172a',
    iconColor = '#ffffff',
    size = 40,
    bottom = 24,
    right = 24,
    showAfter = 300,
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const h = () => setVisible(window.scrollY > showAfter);
    window.addEventListener('scroll', h);
    return () => window.removeEventListener('scroll', h);
  }, [showAfter]);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      style={{
        position: 'fixed',
        bottom,
        right,
        zIndex: 9997,
        width: size,
        height: size,
        borderRadius: '50%',
        background: bgColor,
        color: iconColor,
        display: visible ? 'flex' : 'none',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        fontSize: size * 0.45,
        fontWeight: 700,
        boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
        lineHeight: 1,
        ...u.style,
      }}
      className={'proquelec-builder-node transition ' + u.className}
    >
      {label || icon}
    </div>
  );
};
BackToTopBlock.craft = {
  displayName: 'Retour Haut',
  props: {
    icon: '↑',
    label: '',
    bgColor: '#0f172a',
    iconColor: '#ffffff',
    size: 40,
    bottom: 24,
    right: 24,
    showAfter: 300,
  },
  related: { settings: AutoSettingsPanel },
};

// ── 41. SearchBlock ──
export const SearchBlock = (props: any) => {
  const {
    placeholder = 'Rechercher…',
    buttonText = '🔍',
    width = 320,
    borderColor = '#e2e8f0',
    accentColor = '#2563eb',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const [query, setQuery] = useState('');
  const handleSearch = (e: any) => {
    e.preventDefault();
    if (query.trim()) toast.info('Recherche : ' + query.trim());
  };
  return (
    <form
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      onSubmit={handleSearch}
      style={{ display: 'flex', maxWidth: width, ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      <input
        value={query}
        onChange={(e: any) => setQuery(e.target.value)}
        placeholder={placeholder}
        style={{
          flex: 1,
          padding: '8px 14px',
          border: '1px solid ' + borderColor,
          borderRight: 'none',
          borderRadius: '6px 0 0 6px',
          fontSize: 13,
          outline: 'none',
        }}
      />
      <button
        type="submit"
        style={{
          background: accentColor,
          color: 'white',
          border: 'none',
          padding: '8px 14px',
          borderRadius: '0 6px 6px 0',
          cursor: 'pointer',
          fontSize: 14,
        }}
      >
        {buttonText}
      </button>
    </form>
  );
};
SearchBlock.craft = {
  displayName: 'Recherche',
  props: {
    placeholder: 'Rechercher…',
    buttonText: '🔍',
    width: 320,
    borderColor: '#e2e8f0',
    accentColor: '#2563eb',
  },
  related: { settings: AutoSettingsPanel },
};

// ── 42. AvatarBlock ──
export const AvatarBlock = (props: any) => {
  const { src = '', name = 'User', size = 48, shape = 'circle', borderColor = '#e2e8f0' } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const borderRadius = shape === 'circle' ? '50%' : shape === 'rounded' ? '8px' : '0';
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ display: 'inline-flex', ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      {src ? (
        <img
          src={src}
          alt={name}
          style={{
            width: size,
            height: size,
            borderRadius,
            objectFit: 'cover',
            border: '2px solid ' + borderColor,
          }}
        />
      ) : (
        <div
          style={{
            width: size,
            height: size,
            borderRadius,
            background: 'linear-gradient(135deg,#2563eb,#1e40af)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: size * 0.4,
            fontWeight: 700,
            border: '2px solid ' + borderColor,
          }}
        >
          {name.charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  );
};
AvatarBlock.craft = {
  displayName: 'Avatar',
  props: { src: '', name: 'User', size: 48, shape: 'circle', borderColor: '#e2e8f0' },
  related: { settings: AutoSettingsPanel },
};

// ── 43. BadgeBlock ──
export const BadgeBlock = (props: any) => {
  const { text = 'Nouveau', bgColor = '#2563eb', textColor = '#ffffff', size = 'md' } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const sizes: any = {
    sm: { fontSize: 10, padding: '2px 8px' },
    md: { fontSize: 12, padding: '3px 10px' },
    lg: { fontSize: 14, padding: '4px 14px' },
  };
  const s = sizes[size] || sizes.md;
  return (
    <span
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        display: 'inline-block',
        background: bgColor,
        color: textColor,
        borderRadius: 20,
        fontWeight: 600,
        lineHeight: 1.4,
        ...s,
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      {resolveDynamicContent(text)}
    </span>
  );
};
BadgeBlock.craft = {
  displayName: 'Badge',
  props: { text: 'Nouveau', bgColor: '#2563eb', textColor: '#ffffff', size: 'md' },
  related: { settings: AutoSettingsPanel },
};
// ─────────────────────────────────────────────
// SPECIALIZED BLOCKS (Elementor Pro parity)
// ─────────────────────────────────────────────

// ── 44. ShapeDividerBlock ──
export const ShapeDividerBlock = (props: any) => {
  const {
    shape = 'wave',
    height = 100,
    color = '#2563eb',
    flip = false,
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const paths: any = {
    wave: 'M0,80 C30,60 70,100 100,80 L100,100 L0,100 Z',
    triangle: 'M0,100 L50,0 L100,100 Z',
    curve: 'M0,90 C30,100 70,40 100,60 L100,100 L0,100 Z',
    arrow: 'M0,100 L25,50 L50,100 L75,50 L100,100 Z',
    cloud: 'M0,60 Q25,30 50,50 T100,40 L100,100 L0,100 Z',
    mountain: 'M0,60 L20,30 L40,50 L60,10 L80,40 L100,20 L100,100 L0,100 Z',
  };
  const d = paths[shape] || paths.wave;
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        position: 'relative',
        width: '100%',
        height,
        overflow: 'hidden',
        lineHeight: 0,
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{ width: '100%', height: '100%', transform: flip ? 'scaleX(-1)' : 'none' }}
      >
        <path d={d} fill={color} />
      </svg>
    </div>
  );
};
const ShapeDividerSettings = () => {
  const {
    actions: { setProp },
    shape,
    height,
    color,
    flip,
  } = useNode((n: any) => ({ ...n.data.props }));
  return (
    <div className="space-y-3">
      <Row>
        <Label label="Forme" />
        <Select
          value={shape}
          onChange={(e: any) => setProp((p: any) => (p.shape = e.target.value))}
          options={[
            { value: 'wave', label: 'Vague' },
            { value: 'triangle', label: 'Triangle' },
            { value: 'curve', label: 'Courbe' },
            { value: 'arrow', label: 'Flèche' },
            { value: 'cloud', label: 'Nuage' },
            { value: 'mountain', label: 'Montagne' },
          ]}
        />
      </Row>
      <Row>
        <Label label="Hauteur (px)" />
        <Input
          type="number"
          value={height}
          onChange={(e: any) => setProp((p: any) => (p.height = parseInt(e.target.value)))}
        />
      </Row>
      <Row>
        <Label label="Couleur" />
        <Color
          value={color}
          onChange={(e: any) => setProp((p: any) => (p.color = e.target.value))}
        />
      </Row>
      <Flex>
        <label className="text-xs text-slate-400">
          <input
            type="checkbox"
            checked={flip}
            onChange={(e: any) => setProp((p: any) => (p.flip = e.target.checked))}
            className="mr-1"
          />
          Inverser
        </label>
      </Flex>
    </div>
  );
};
ShapeDividerBlock.craft = {
  displayName: 'Séparateur Forme',
  props: { shape: 'wave', height: 100, color: '#2563eb', flip: false, position: 'bottom' },
  related: { settings: ShapeDividerSettings },
};

// ── 45. AnimatedHeadlineBlock ──
export const AnimatedHeadlineBlock = (props: any) => {
  const {
    beforeText = 'Nous',
    animatedWords = ['innovons', 'créons', 'transformons'],
    afterText = 'pour vous',
    fontSize = 36,
    color = '#0f172a',
    accentColor = '#2563eb',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const i = setInterval(() => setIndex((c) => (c + 1) % animatedWords.length), 2500);
    return () => clearInterval(i);
  }, [animatedWords.length]);
  return (
    <h2
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ fontSize, color, fontWeight: 700, lineHeight: 1.3, ...u.style }}
      className={'proquelec-builder-node m-0 ' + u.className}
    >
      {resolveDynamicContent(beforeText)}&nbsp;
      <span
        style={{ color: accentColor, position: 'relative', display: 'inline-block', minWidth: 100 }}
      >
        {animatedWords[index]}
        <span
          style={{
            position: 'absolute',
            bottom: -2,
            left: 0,
            right: 0,
            height: 3,
            background: accentColor,
            borderRadius: 2,
            opacity: 0.4,
          }}
        />
      </span>
      &nbsp;{resolveDynamicContent(afterText)}
    </h2>
  );
};
AnimatedHeadlineBlock.craft = {
  displayName: 'Titre animé',
  props: {
    beforeText: 'Nous',
    animatedWords: ['innovons', 'créons', 'transformons'],
    afterText: 'pour vous',
    animation: 'rotate',
    fontSize: 36,
    color: '#0f172a',
    accentColor: '#2563eb',
  },
  related: { settings: AutoSettingsPanel },
};

// ── 46. FeatureListBlock ──
export const FeatureListBlock = (props: any) => {
  const {
    items = [
      { icon: '⚡', text: 'Haute performance' },
      { icon: '🔒', text: 'Sécurisé' },
      { icon: '🚀', text: 'Rapide' },
    ],
    iconColor = '#2563eb',
    gap = 12,
    iconSize = 20,
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <ul
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        listStyle: 'none',
        padding: 0,
        margin: 0,
        display: 'flex',
        flexDirection: 'column',
        gap,
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      {items.map((item: any, i: number) => (
        <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: iconSize, color: iconColor, lineHeight: 1, flexShrink: 0 }}>
            {item.icon}
          </span>
          <span style={{ fontSize: 14, color: '#334155' }}>{resolveDynamicContent(item.text)}</span>
        </li>
      ))}
    </ul>
  );
};
const FeatureListSettings = () => {
  const {
    actions: { setProp },
    items,
  } = useNode((n: any) => ({ ...n.data.props }));
  return (
    <div className="space-y-3">
      <Row>
        <Label label="Éléments (icône|texte par ligne)" />
        <Textarea
          rows={5}
          value={items.map((i: any) => i.icon + '|' + i.text).join('\n')}
          onChange={(e: any) =>
            setProp((p: any) => {
              p.items = parsePipeItems(e.target.value, ([icon, ...textParts], raw) => ({
                icon: icon?.trim() || '⚡',
                text: textParts.join('|').trim() || raw,
              }));
            })
          }
        />
      </Row>
    </div>
  );
};
FeatureListBlock.craft = {
  displayName: 'Liste fonctionnalités',
  props: {
    items: [
      { icon: '⚡', text: 'Haute performance' },
      { icon: '🔒', text: 'Sécurisé' },
      { icon: '🚀', text: 'Rapide' },
    ],
    iconColor: '#2563eb',
    gap: 12,
    iconSize: 20,
  },
  related: { settings: FeatureListSettings },
};

// ── 47. ComplianceChecklistBlock ──
export const ComplianceChecklistBlock = (props: any) => {
  const {
    title = 'Checklist conformité',
    subtitle = 'Les points essentiels à vérifier avant validation du dossier.',
    items = [
      {
        status: 'conforme',
        label: 'Tableau électrique identifié',
        detail: 'Repérage clair des départs et protections.',
      },
      {
        status: 'a verifier',
        label: 'Liaisons équipotentielles',
        detail: 'Contrôle visuel et continuité à confirmer.',
      },
      {
        status: 'critique',
        label: 'Protection différentielle',
        detail: 'Point prioritaire avant mise en service.',
      },
    ],
    accentColor = '#2563eb',
    backgroundColor = '#f8fafc',
    cardColor = '#ffffff',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);

  const statusConfig: Record<string, { label: string; bg: string; color: string; dot: string }> = {
    conforme: { label: 'Conforme', bg: '#dcfce7', color: '#166534', dot: '#22c55e' },
    'a verifier': { label: 'À vérifier', bg: '#fef3c7', color: '#92400e', dot: '#f59e0b' },
    critique: { label: 'Critique', bg: '#fee2e2', color: '#991b1b', dot: '#ef4444' },
  };

  return (
    <section
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ background: backgroundColor, borderRadius: 16, padding: 32, ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      <div style={{ maxWidth: 720, marginBottom: 24 }}>
        <p
          style={{
            margin: '0 0 8px',
            color: accentColor,
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 1.5,
            textTransform: 'uppercase',
          }}
        >
          Contrôle technique
        </p>
        <h3
          style={{ margin: 0, color: '#0f172a', fontSize: 30, lineHeight: 1.15, fontWeight: 900 }}
        >
          {resolveDynamicContent(title)}
        </h3>
        <p style={{ margin: '10px 0 0', color: '#64748b', fontSize: 15, lineHeight: 1.7 }}>
          {resolveDynamicContent(subtitle)}
        </p>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))',
          gap: 14,
        }}
      >
        {items.map((item: any, index: number) => {
          const key = String(item.status || 'conforme').toLowerCase();
          const status = statusConfig[key] || statusConfig.conforme;
          return (
            <article
              key={index}
              style={{
                background: cardColor,
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                padding: 18,
                boxShadow: '0 16px 40px rgba(15,23,42,0.06)',
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  background: status.bg,
                  color: status.color,
                  borderRadius: 999,
                  padding: '5px 9px',
                  fontSize: 11,
                  fontWeight: 800,
                  marginBottom: 12,
                }}
              >
                <span style={{ width: 7, height: 7, borderRadius: 999, background: status.dot }} />
                {status.label}
              </span>
              <h4 style={{ margin: 0, color: '#0f172a', fontSize: 16, fontWeight: 800 }}>
                {resolveDynamicContent(item.label)}
              </h4>
              <p style={{ margin: '8px 0 0', color: '#64748b', fontSize: 13, lineHeight: 1.6 }}>
                {resolveDynamicContent(item.detail)}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
};
const ComplianceChecklistSettings = () => {
  const {
    actions: { setProp },
    title,
    subtitle,
    items,
    accentColor,
    backgroundColor,
    cardColor,
  } = useNode((n: any) => ({ ...n.data.props }));
  return (
    <div className="space-y-3">
      <Row>
        <Label label="Titre" />
        <Input
          value={title}
          onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Sous-titre" />
        <Textarea
          rows={2}
          value={subtitle}
          onChange={(e: any) => setProp((p: any) => (p.subtitle = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Points (statut|titre|détail)" />
        <Textarea
          rows={6}
          value={(items || [])
            .map((item: any) => `${item.status}|${item.label}|${item.detail}`)
            .join('\n')}
          onChange={(e: any) =>
            setProp(
              (p: any) =>
                (p.items = parsePipeItems(e.target.value, ([status, label, ...detail], raw) => ({
                  status: status || 'conforme',
                  label: label || raw,
                  detail: detail.join('|') || '',
                }))),
            )
          }
        />
      </Row>
      <Grid2>
        <Row>
          <Label label="Accent" />
          <Color
            value={accentColor}
            onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Fond" />
          <Color
            value={backgroundColor}
            onChange={(e: any) => setProp((p: any) => (p.backgroundColor = e.target.value))}
          />
        </Row>
      </Grid2>
      <Row>
        <Label label="Fond cartes" />
        <Color
          value={cardColor}
          onChange={(e: any) => setProp((p: any) => (p.cardColor = e.target.value))}
        />
      </Row>
    </div>
  );
};
ComplianceChecklistBlock.craft = {
  displayName: 'Checklist conformité',
  props: {
    title: 'Checklist conformité',
    subtitle: 'Les points essentiels à vérifier avant validation du dossier.',
    items: [
      {
        status: 'conforme',
        label: 'Tableau électrique identifié',
        detail: 'Repérage clair des départs et protections.',
      },
      {
        status: 'a verifier',
        label: 'Liaisons équipotentielles',
        detail: 'Contrôle visuel et continuité à confirmer.',
      },
      {
        status: 'critique',
        label: 'Protection différentielle',
        detail: 'Point prioritaire avant mise en service.',
      },
    ],
    accentColor: '#2563eb',
    backgroundColor: '#f8fafc',
    cardColor: '#ffffff',
  },
  related: { settings: ComplianceChecklistSettings },
};

// ── 48. AuditProcessBlock ──
export const AuditProcessBlock = (props: any) => {
  const {
    title = 'Processus d’audit',
    subtitle = 'Un parcours lisible pour cadrer, contrôler et suivre chaque intervention.',
    steps = [
      {
        phase: '01',
        title: 'Cadrage',
        description: 'Collecte des informations et analyse du besoin.',
        meta: '24 h',
      },
      {
        phase: '02',
        title: 'Contrôle terrain',
        description: 'Inspection technique, relevés et constats.',
        meta: 'Sur site',
      },
      {
        phase: '03',
        title: 'Rapport',
        description: 'Synthèse, réserves et recommandations priorisées.',
        meta: 'Livrable',
      },
      {
        phase: '04',
        title: 'Suivi',
        description: 'Accompagnement jusqu’à la levée des réserves.',
        meta: 'Continu',
      },
    ],
    accentColor = '#f59e0b',
    backgroundColor = '#0f172a',
    textColor = '#ffffff',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);

  return (
    <section
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        background: backgroundColor,
        color: textColor,
        borderRadius: 16,
        padding: 34,
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(220px,0.9fr) minmax(0,1.6fr)',
          gap: 28,
          alignItems: 'start',
        }}
      >
        <div>
          <p
            style={{
              margin: '0 0 10px',
              color: accentColor,
              fontSize: 12,
              fontWeight: 900,
              letterSpacing: 1.6,
              textTransform: 'uppercase',
            }}
          >
            Méthode
          </p>
          <h3 style={{ margin: 0, fontSize: 32, lineHeight: 1.1, fontWeight: 900 }}>
            {resolveDynamicContent(title)}
          </h3>
          <p
            style={{
              margin: '12px 0 0',
              color: 'rgba(255,255,255,0.72)',
              fontSize: 15,
              lineHeight: 1.7,
            }}
          >
            {resolveDynamicContent(subtitle)}
          </p>
        </div>
        <div style={{ display: 'grid', gap: 12 }}>
          {steps.map((step: any, index: number) => (
            <article
              key={index}
              style={{
                display: 'grid',
                gridTemplateColumns: '52px 1fr auto',
                gap: 14,
                alignItems: 'center',
                padding: 16,
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 12,
                background: 'rgba(255,255,255,0.06)',
              }}
            >
              <span
                style={{
                  width: 42,
                  height: 42,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 10,
                  background: accentColor,
                  color: '#111827',
                  fontWeight: 900,
                  fontSize: 14,
                }}
              >
                {resolveDynamicContent(step.phase)}
              </span>
              <div>
                <h4 style={{ margin: 0, fontSize: 16, fontWeight: 850 }}>
                  {resolveDynamicContent(step.title)}
                </h4>
                <p
                  style={{
                    margin: '5px 0 0',
                    color: 'rgba(255,255,255,0.68)',
                    fontSize: 13,
                    lineHeight: 1.55,
                  }}
                >
                  {resolveDynamicContent(step.description)}
                </p>
              </div>
              <span
                style={{ color: accentColor, fontSize: 12, fontWeight: 800, whiteSpace: 'nowrap' }}
              >
                {resolveDynamicContent(step.meta)}
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
const AuditProcessSettings = () => {
  const {
    actions: { setProp },
    title,
    subtitle,
    steps,
    accentColor,
    backgroundColor,
    textColor,
  } = useNode((n: any) => ({ ...n.data.props }));
  return (
    <div className="space-y-3">
      <Row>
        <Label label="Titre" />
        <Input
          value={title}
          onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Sous-titre" />
        <Textarea
          rows={2}
          value={subtitle}
          onChange={(e: any) => setProp((p: any) => (p.subtitle = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Étapes (phase|titre|description|meta)" />
        <Textarea
          rows={7}
          value={(steps || [])
            .map((step: any) => `${step.phase}|${step.title}|${step.description}|${step.meta}`)
            .join('\n')}
          onChange={(e: any) =>
            setProp(
              (p: any) =>
                (p.steps = parsePipeItems(
                  e.target.value,
                  ([phase, title, description, meta], raw) => ({
                    phase: phase || '01',
                    title: title || raw,
                    description: description || '',
                    meta: meta || '',
                  }),
                )),
            )
          }
        />
      </Row>
      <Grid2>
        <Row>
          <Label label="Accent" />
          <Color
            value={accentColor}
            onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Fond" />
          <Color
            value={backgroundColor}
            onChange={(e: any) => setProp((p: any) => (p.backgroundColor = e.target.value))}
          />
        </Row>
      </Grid2>
      <Row>
        <Label label="Texte" />
        <Color
          value={textColor}
          onChange={(e: any) => setProp((p: any) => (p.textColor = e.target.value))}
        />
      </Row>
    </div>
  );
};
AuditProcessBlock.craft = {
  displayName: 'Processus audit',
  props: {
    title: 'Processus d’audit',
    subtitle: 'Un parcours lisible pour cadrer, contrôler et suivre chaque intervention.',
    steps: [
      {
        phase: '01',
        title: 'Cadrage',
        description: 'Collecte des informations et analyse du besoin.',
        meta: '24 h',
      },
      {
        phase: '02',
        title: 'Contrôle terrain',
        description: 'Inspection technique, relevés et constats.',
        meta: 'Sur site',
      },
      {
        phase: '03',
        title: 'Rapport',
        description: 'Synthèse, réserves et recommandations priorisées.',
        meta: 'Livrable',
      },
      {
        phase: '04',
        title: 'Suivi',
        description: 'Accompagnement jusqu’à la levée des réserves.',
        meta: 'Continu',
      },
    ],
    accentColor: '#f59e0b',
    backgroundColor: '#0f172a',
    textColor: '#ffffff',
  },
  related: { settings: AuditProcessSettings },
};

// ── 49. ResourceCardsBlock ──
export const ResourceCardsBlock = (props: any) => {
  const {
    title = 'Ressources utiles',
    subtitle = 'Documents, guides et formulaires pour accélérer vos démarches.',
    resources = [
      {
        type: 'Guide',
        title: 'Préparer un contrôle',
        description: 'Liste des pièces et informations à réunir.',
        href: '/documents',
        label: 'Consulter',
      },
      {
        type: 'Formulaire',
        title: 'Demande d’intervention',
        description: 'Transmettre une demande à l’équipe PROQUELEC.',
        href: '/contact',
        label: 'Démarrer',
      },
      {
        type: 'Norme',
        title: 'Référentiel technique',
        description: 'Accéder aux ressources réglementaires.',
        href: '/normes-ressources',
        label: 'Explorer',
      },
    ],
    accentColor = '#2563eb',
    backgroundColor = '#ffffff',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);

  return (
    <section
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ background: backgroundColor, borderRadius: 16, padding: 32, ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 24,
          alignItems: 'end',
          flexWrap: 'wrap',
          marginBottom: 22,
        }}
      >
        <div style={{ maxWidth: 640 }}>
          <p
            style={{
              margin: '0 0 8px',
              color: accentColor,
              fontSize: 12,
              fontWeight: 900,
              letterSpacing: 1.5,
              textTransform: 'uppercase',
            }}
          >
            Bibliothèque
          </p>
          <h3
            style={{ margin: 0, color: '#0f172a', fontSize: 30, lineHeight: 1.15, fontWeight: 900 }}
          >
            {resolveDynamicContent(title)}
          </h3>
          <p style={{ margin: '10px 0 0', color: '#64748b', fontSize: 15, lineHeight: 1.7 }}>
            {resolveDynamicContent(subtitle)}
          </p>
        </div>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(230px,1fr))',
          gap: 14,
        }}
      >
        {resources.map((resource: any, index: number) => (
          <article
            key={index}
            style={{
              border: '1px solid #e2e8f0',
              borderRadius: 14,
              padding: 18,
              background: '#ffffff',
              boxShadow: '0 18px 45px rgba(15,23,42,0.06)',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                color: accentColor,
                background: '#eff6ff',
                borderRadius: 999,
                padding: '4px 9px',
                fontSize: 11,
                fontWeight: 850,
                marginBottom: 12,
              }}
            >
              {resolveDynamicContent(resource.type)}
            </span>
            <h4 style={{ margin: 0, color: '#0f172a', fontSize: 17, fontWeight: 850 }}>
              {resolveDynamicContent(resource.title)}
            </h4>
            <p style={{ margin: '8px 0 16px', color: '#64748b', fontSize: 13, lineHeight: 1.6 }}>
              {resolveDynamicContent(resource.description)}
            </p>
            <a
              href={resource.href || '#'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                color: accentColor,
                fontSize: 13,
                fontWeight: 850,
                textDecoration: 'none',
              }}
            >
              {resolveDynamicContent(resource.label || 'Ouvrir')} <span aria-hidden="true">→</span>
            </a>
          </article>
        ))}
      </div>
    </section>
  );
};
const ResourceCardsSettings = () => {
  const {
    actions: { setProp },
    title,
    subtitle,
    resources,
    accentColor,
    backgroundColor,
  } = useNode((n: any) => ({ ...n.data.props }));
  return (
    <div className="space-y-3">
      <Row>
        <Label label="Titre" />
        <Input
          value={title}
          onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Sous-titre" />
        <Textarea
          rows={2}
          value={subtitle}
          onChange={(e: any) => setProp((p: any) => (p.subtitle = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Ressources (type|titre|description|lien|label)" />
        <Textarea
          rows={7}
          value={(resources || [])
            .map(
              (resource: any) =>
                `${resource.type}|${resource.title}|${resource.description}|${resource.href}|${resource.label}`,
            )
            .join('\n')}
          onChange={(e: any) =>
            setProp(
              (p: any) =>
                (p.resources = parsePipeItems(
                  e.target.value,
                  ([type, title, description, href, label], raw) => ({
                    type: type || 'Document',
                    title: title || raw,
                    description: description || '',
                    href: href || '#',
                    label: label || 'Ouvrir',
                  }),
                )),
            )
          }
        />
      </Row>
      <Grid2>
        <Row>
          <Label label="Accent" />
          <Color
            value={accentColor}
            onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Fond" />
          <Color
            value={backgroundColor}
            onChange={(e: any) => setProp((p: any) => (p.backgroundColor = e.target.value))}
          />
        </Row>
      </Grid2>
    </div>
  );
};
ResourceCardsBlock.craft = {
  displayName: 'Cartes ressources',
  props: {
    title: 'Ressources utiles',
    subtitle: 'Documents, guides et formulaires pour accélérer vos démarches.',
    resources: [
      {
        type: 'Guide',
        title: 'Préparer un contrôle',
        description: 'Liste des pièces et informations à réunir.',
        href: '/documents',
        label: 'Consulter',
      },
      {
        type: 'Formulaire',
        title: 'Demande d’intervention',
        description: 'Transmettre une demande à l’équipe PROQUELEC.',
        href: '/contact',
        label: 'Démarrer',
      },
      {
        type: 'Norme',
        title: 'Référentiel technique',
        description: 'Accéder aux ressources réglementaires.',
        href: '/normes-ressources',
        label: 'Explorer',
      },
    ],
    accentColor: '#2563eb',
    backgroundColor: '#ffffff',
  },
  related: { settings: ResourceCardsSettings },
};

// ── 50. TrainingHeroPremiumBlock ──
export const TrainingHeroPremiumBlock = (props: any) => {
  const {
    badge = 'Formation certifiante',
    title = 'Maîtriser la conformité des installations électriques',
    subtitle = 'Un parcours professionnel pour renforcer les compétences terrain, sécuriser les interventions et préparer les contrôles PROQUELEC.',
    level = 'Débutant à avancé',
    duration = '3 à 5 jours',
    certification = 'Attestation PROQUELEC',
    audience = 'Installateurs, techniciens, responsables maintenance',
    nextSession = 'Session sur demande',
    imageUrl = '',
    primaryLabel = 'Voir les dates disponibles',
    primaryHref = '/formations',
    secondaryLabel = 'Demander un programme',
    secondaryHref = '/contact',
    accentColor = '#fbbf24',
    backgroundColor = '#06111f',
    textColor = '#ffffff',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const facts = [
    { label: 'Niveau', value: level },
    { label: 'Durée', value: duration },
    { label: 'Certification', value: certification },
    { label: 'Public', value: audience },
  ];

  return (
    <section
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        background: backgroundColor,
        color: textColor,
        borderRadius: 18,
        padding: 40,
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))',
          gap: 34,
          alignItems: 'center',
        }}
      >
        <div>
          <p
            style={{
              margin: '0 0 12px',
              color: accentColor,
              fontSize: 12,
              fontWeight: 900,
              letterSpacing: 1.6,
              textTransform: 'uppercase',
            }}
          >
            {resolveDynamicContent(badge)}
          </p>
          <h1
            style={{ margin: 0, fontSize: 46, lineHeight: 1.05, fontWeight: 900, letterSpacing: 0 }}
          >
            {resolveDynamicContent(title)}
          </h1>
          <p
            style={{
              margin: '18px 0 0',
              color: 'rgba(255,255,255,0.76)',
              fontSize: 17,
              lineHeight: 1.7,
            }}
          >
            {resolveDynamicContent(subtitle)}
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 28 }}>
            <a
              href={primaryHref}
              style={{
                background: accentColor,
                color: '#111827',
                textDecoration: 'none',
                padding: '13px 20px',
                borderRadius: 10,
                fontWeight: 900,
                fontSize: 14,
              }}
            >
              {resolveDynamicContent(primaryLabel)}
            </a>
            <a
              href={secondaryHref}
              style={{
                color: textColor,
                textDecoration: 'none',
                padding: '12px 18px',
                borderRadius: 10,
                fontWeight: 800,
                fontSize: 14,
                border: '1px solid rgba(255,255,255,0.28)',
              }}
            >
              {resolveDynamicContent(secondaryLabel)}
            </a>
          </div>
        </div>
        <div>
          <div
            style={{
              minHeight: 310,
              borderRadius: 18,
              padding: 22,
              background: imageUrl
                ? `linear-gradient(180deg,rgba(6,17,31,0.25),rgba(6,17,31,0.88)),url(${imageUrl}) center/cover`
                : 'linear-gradient(135deg,rgba(37,99,235,0.34),rgba(251,191,36,0.24))',
              border: '1px solid rgba(255,255,255,0.14)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '0 28px 70px rgba(0,0,0,0.28)',
            }}
          >
            <span
              style={{
                alignSelf: 'flex-start',
                background: 'rgba(255,255,255,0.12)',
                color: textColor,
                borderRadius: 999,
                padding: '7px 11px',
                fontSize: 12,
                fontWeight: 850,
              }}
            >
              {resolveDynamicContent(nextSession)}
            </span>
            <div
              style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10 }}
            >
              {facts.map((fact, index) => (
                <div
                  key={index}
                  style={{ background: 'rgba(255,255,255,0.9)', borderRadius: 12, padding: 12 }}
                >
                  <p
                    style={{
                      margin: 0,
                      color: '#64748b',
                      fontSize: 10,
                      fontWeight: 900,
                      textTransform: 'uppercase',
                      letterSpacing: 0.8,
                    }}
                  >
                    {fact.label}
                  </p>
                  <p
                    style={{
                      margin: '5px 0 0',
                      color: '#0f172a',
                      fontSize: 14,
                      fontWeight: 850,
                      lineHeight: 1.35,
                    }}
                  >
                    {resolveDynamicContent(fact.value)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
const TrainingHeroPremiumSettings = () => {
  const {
    actions: { setProp },
    badge,
    title,
    subtitle,
    level,
    duration,
    certification,
    audience,
    nextSession,
    imageUrl,
    primaryLabel,
    primaryHref,
    secondaryLabel,
    secondaryHref,
    accentColor,
    backgroundColor,
    textColor,
  } = useNode((n: any) => ({ ...n.data.props }));
  return (
    <div className="space-y-3">
      <Row>
        <Label label="Badge" />
        <Input
          value={badge}
          onChange={(e: any) => setProp((p: any) => (p.badge = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Titre" />
        <Textarea
          rows={2}
          value={title}
          onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Sous-titre" />
        <Textarea
          rows={3}
          value={subtitle}
          onChange={(e: any) => setProp((p: any) => (p.subtitle = e.target.value))}
        />
      </Row>
      <Grid2>
        <Row>
          <Label label="Niveau" />
          <Input
            value={level}
            onChange={(e: any) => setProp((p: any) => (p.level = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Durée" />
          <Input
            value={duration}
            onChange={(e: any) => setProp((p: any) => (p.duration = e.target.value))}
          />
        </Row>
      </Grid2>
      <Row>
        <Label label="Certification" />
        <Input
          value={certification}
          onChange={(e: any) => setProp((p: any) => (p.certification = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Public cible" />
        <Textarea
          rows={2}
          value={audience}
          onChange={(e: any) => setProp((p: any) => (p.audience = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Prochaine session" />
        <Input
          value={nextSession}
          onChange={(e: any) => setProp((p: any) => (p.nextSession = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Image URL" />
        <Input
          value={imageUrl}
          onChange={(e: any) => setProp((p: any) => (p.imageUrl = e.target.value))}
        />
      </Row>
      <Grid2>
        <Row>
          <Label label="CTA principal" />
          <Input
            value={primaryLabel}
            onChange={(e: any) => setProp((p: any) => (p.primaryLabel = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Lien principal" />
          <Input
            value={primaryHref}
            onChange={(e: any) => setProp((p: any) => (p.primaryHref = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="CTA secondaire" />
          <Input
            value={secondaryLabel}
            onChange={(e: any) => setProp((p: any) => (p.secondaryLabel = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Lien secondaire" />
          <Input
            value={secondaryHref}
            onChange={(e: any) => setProp((p: any) => (p.secondaryHref = e.target.value))}
          />
        </Row>
      </Grid2>
      <Grid2>
        <Row>
          <Label label="Accent" />
          <Color
            value={accentColor}
            onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Fond" />
          <Color
            value={backgroundColor}
            onChange={(e: any) => setProp((p: any) => (p.backgroundColor = e.target.value))}
          />
        </Row>
      </Grid2>
      <Row>
        <Label label="Texte" />
        <Color
          value={textColor}
          onChange={(e: any) => setProp((p: any) => (p.textColor = e.target.value))}
        />
      </Row>
    </div>
  );
};
TrainingHeroPremiumBlock.craft = {
  displayName: 'Hero formation premium',
  props: {
    badge: 'Formation certifiante',
    title: 'Maîtriser la conformité des installations électriques',
    subtitle:
      'Un parcours professionnel pour renforcer les compétences terrain, sécuriser les interventions et préparer les contrôles PROQUELEC.',
    level: 'Débutant à avancé',
    duration: '3 à 5 jours',
    certification: 'Attestation PROQUELEC',
    audience: 'Installateurs, techniciens, responsables maintenance',
    nextSession: 'Session sur demande',
    imageUrl: '',
    primaryLabel: 'Voir les dates disponibles',
    primaryHref: '/formations',
    secondaryLabel: 'Demander un programme',
    secondaryHref: '/contact',
    accentColor: '#fbbf24',
    backgroundColor: '#06111f',
    textColor: '#ffffff',
  },
  related: { settings: TrainingHeroPremiumSettings },
};

// ── 51. TrainingProgramPremiumBlock ──
export const TrainingProgramPremiumBlock = (props: any) => {
  const {
    title = 'Programme pédagogique',
    subtitle = 'Modules, prérequis et livrables structurés pour une session professionnelle.',
    modules = [
      {
        phase: 'Jour 1',
        title: 'Fondamentaux électriques',
        duration: '7 h',
        description: 'Grandeurs, protections et vocabulaire technique.',
        topics: 'Tension, intensité, résistance',
      },
      {
        phase: 'Jour 2',
        title: 'Sécurité & schémas',
        duration: '7 h',
        description: 'Lecture de schémas et repérage des circuits.',
        topics: 'Schémas, tableaux, protections',
      },
      {
        phase: 'Jour 3',
        title: 'Contrôle conformité',
        duration: '7 h',
        description: 'Cas pratiques et préparation au contrôle.',
        topics: 'Checklist, réserves, rapport',
      },
    ],
    prerequisites = [
      'Bases techniques souhaitées',
      'Profil installateur ou technicien',
      'Dossier entreprise si session dédiée',
    ],
    outcomes = [
      'Support de cours',
      'Fiches pratiques',
      'Attestation de participation',
      'Plan d’action post-formation',
    ],
    accentColor = '#2563eb',
    backgroundColor = '#ffffff',
    panelColor = '#f8fafc',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);

  return (
    <section
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ background: backgroundColor, borderRadius: 16, padding: 34, ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      <div style={{ maxWidth: 760, marginBottom: 26 }}>
        <p
          style={{
            margin: '0 0 8px',
            color: accentColor,
            fontSize: 12,
            fontWeight: 900,
            letterSpacing: 1.5,
            textTransform: 'uppercase',
          }}
        >
          Formation
        </p>
        <h3
          style={{ margin: 0, color: '#0f172a', fontSize: 32, lineHeight: 1.15, fontWeight: 900 }}
        >
          {resolveDynamicContent(title)}
        </h3>
        <p style={{ margin: '10px 0 0', color: '#64748b', fontSize: 15, lineHeight: 1.7 }}>
          {resolveDynamicContent(subtitle)}
        </p>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))',
          gap: 22,
        }}
      >
        <div style={{ display: 'grid', gap: 12 }}>
          {(modules || []).map((mod: any, index: number) => (
            <article
              key={index}
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: 14,
                padding: 18,
                background: '#ffffff',
                boxShadow: '0 18px 45px rgba(15,23,42,0.05)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  marginBottom: 10,
                }}
              >
                <span style={{ color: accentColor, fontSize: 12, fontWeight: 900 }}>
                  {resolveDynamicContent(mod.phase)}
                </span>
                <span
                  style={{
                    background: '#eff6ff',
                    color: accentColor,
                    borderRadius: 999,
                    padding: '4px 9px',
                    fontSize: 11,
                    fontWeight: 850,
                  }}
                >
                  {resolveDynamicContent(mod.duration)}
                </span>
              </div>
              <h4 style={{ margin: 0, color: '#0f172a', fontSize: 18, fontWeight: 900 }}>
                {resolveDynamicContent(mod.title)}
              </h4>
              <p style={{ margin: '8px 0 10px', color: '#64748b', fontSize: 13, lineHeight: 1.6 }}>
                {resolveDynamicContent(mod.description)}
              </p>
              <p style={{ margin: 0, color: '#334155', fontSize: 12, fontWeight: 750 }}>
                {resolveDynamicContent(mod.topics)}
              </p>
            </article>
          ))}
        </div>
        <aside
          style={{
            background: panelColor,
            borderRadius: 14,
            padding: 20,
            border: '1px solid #e2e8f0',
          }}
        >
          <h4 style={{ margin: '0 0 12px', color: '#0f172a', fontSize: 17, fontWeight: 900 }}>
            Prérequis
          </h4>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 10 }}>
            {(prerequisites || []).map((item: string, index: number) => (
              <li
                key={index}
                style={{ display: 'flex', gap: 8, color: '#475569', fontSize: 13, lineHeight: 1.5 }}
              >
                <span style={{ color: accentColor, fontWeight: 900 }}>✓</span>
                {resolveDynamicContent(item)}
              </li>
            ))}
          </ul>
          <h4 style={{ margin: '22px 0 12px', color: '#0f172a', fontSize: 17, fontWeight: 900 }}>
            Livrables
          </h4>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 10 }}>
            {(outcomes || []).map((item: string, index: number) => (
              <li
                key={index}
                style={{ display: 'flex', gap: 8, color: '#475569', fontSize: 13, lineHeight: 1.5 }}
              >
                <span style={{ color: accentColor, fontWeight: 900 }}>•</span>
                {resolveDynamicContent(item)}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
};
const TrainingProgramPremiumSettings = () => {
  const {
    actions: { setProp },
    title,
    subtitle,
    modules,
    prerequisites,
    outcomes,
    accentColor,
    backgroundColor,
    panelColor,
  } = useNode((n: any) => ({ ...n.data.props }));
  return (
    <div className="space-y-3">
      <Row>
        <Label label="Titre" />
        <Input
          value={title}
          onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Sous-titre" />
        <Textarea
          rows={2}
          value={subtitle}
          onChange={(e: any) => setProp((p: any) => (p.subtitle = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Modules (phase|titre|durée|description|sujets)" />
        <Textarea
          rows={8}
          value={(modules || [])
            .map((m: any) => `${m.phase}|${m.title}|${m.duration}|${m.description}|${m.topics}`)
            .join('\n')}
          onChange={(e: any) =>
            setProp((p: any) => {
              p.modules = parsePipeItems(
                e.target.value,
                ([phase, title, duration, description, ...topics], raw) => ({
                  phase: phase || 'Module',
                  title: title || raw,
                  duration: duration || '',
                  description: description || '',
                  topics: topics.join('|') || '',
                }),
              );
            })
          }
        />
      </Row>
      <Row>
        <Label label="Prérequis (1 par ligne)" />
        <Textarea
          rows={4}
          value={(prerequisites || []).join('\n')}
          onChange={(e: any) => setProp((p: any) => (p.prerequisites = splitLines(e.target.value)))}
        />
      </Row>
      <Row>
        <Label label="Livrables (1 par ligne)" />
        <Textarea
          rows={4}
          value={(outcomes || []).join('\n')}
          onChange={(e: any) => setProp((p: any) => (p.outcomes = splitLines(e.target.value)))}
        />
      </Row>
      <Grid2>
        <Row>
          <Label label="Accent" />
          <Color
            value={accentColor}
            onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Fond" />
          <Color
            value={backgroundColor}
            onChange={(e: any) => setProp((p: any) => (p.backgroundColor = e.target.value))}
          />
        </Row>
      </Grid2>
      <Row>
        <Label label="Panneau" />
        <Color
          value={panelColor}
          onChange={(e: any) => setProp((p: any) => (p.panelColor = e.target.value))}
        />
      </Row>
    </div>
  );
};
TrainingProgramPremiumBlock.craft = {
  displayName: 'Programme formation premium',
  props: {
    title: 'Programme pédagogique',
    subtitle: 'Modules, prérequis et livrables structurés pour une session professionnelle.',
    modules: [
      {
        phase: 'Jour 1',
        title: 'Fondamentaux électriques',
        duration: '7 h',
        description: 'Grandeurs, protections et vocabulaire technique.',
        topics: 'Tension, intensité, résistance',
      },
      {
        phase: 'Jour 2',
        title: 'Sécurité & schémas',
        duration: '7 h',
        description: 'Lecture de schémas et repérage des circuits.',
        topics: 'Schémas, tableaux, protections',
      },
      {
        phase: 'Jour 3',
        title: 'Contrôle conformité',
        duration: '7 h',
        description: 'Cas pratiques et préparation au contrôle.',
        topics: 'Checklist, réserves, rapport',
      },
    ],
    prerequisites: [
      'Bases techniques souhaitées',
      'Profil installateur ou technicien',
      'Dossier entreprise si session dédiée',
    ],
    outcomes: [
      'Support de cours',
      'Fiches pratiques',
      'Attestation de participation',
      'Plan d’action post-formation',
    ],
    accentColor: '#2563eb',
    backgroundColor: '#ffffff',
    panelColor: '#f8fafc',
  },
  related: { settings: TrainingProgramPremiumSettings },
};

// ── 52. PricingComparisonPremiumBlock ──
export const PricingComparisonPremiumBlock = (props: any) => {
  const {
    title = 'Comparer les offres',
    subtitle = 'Des formules lisibles pour choisir le bon niveau d’accompagnement.',
    plans = [
      {
        name: 'Débutant',
        price: 'Essentiel',
        description: 'Découverte, bases de sécurité et orientation.',
        features: ['Bases électriques', 'Support synthèse', 'Attestation'],
        buttonText: 'Choisir',
        href: '/contact',
        featured: false,
      },
      {
        name: 'Intermédiaire',
        price: 'Standard',
        description: 'Programme structuré avec cas pratiques.',
        features: ['Modules complets', 'Cas pratiques', 'Suivi pédagogique'],
        buttonText: 'Demander un devis',
        href: '/contact',
        featured: true,
      },
      {
        name: 'Entreprise',
        price: 'Sur devis',
        description: 'Session dédiée et adaptation métier.',
        features: ['Groupe dédié', 'Programme adapté', 'Planning flexible'],
        buttonText: 'Planifier',
        href: '/contact',
        featured: false,
      },
    ],
    accentColor = '#2563eb',
    backgroundColor = '#f8fafc',
    cardColor = '#ffffff',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <section
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ background: backgroundColor, borderRadius: 16, padding: 34, ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      <div style={{ maxWidth: 760, margin: '0 auto 26px', textAlign: 'center' }}>
        <p
          style={{
            margin: '0 0 8px',
            color: accentColor,
            fontSize: 12,
            fontWeight: 900,
            letterSpacing: 1.5,
            textTransform: 'uppercase',
          }}
        >
          Offres
        </p>
        <h3
          style={{ margin: 0, color: '#0f172a', fontSize: 32, lineHeight: 1.15, fontWeight: 900 }}
        >
          {resolveDynamicContent(title)}
        </h3>
        <p style={{ margin: '10px 0 0', color: '#64748b', fontSize: 15, lineHeight: 1.7 }}>
          {resolveDynamicContent(subtitle)}
        </p>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(245px,1fr))',
          gap: 16,
        }}
      >
        {(plans || []).map((plan: any, index: number) => (
          <article
            key={index}
            style={{
              position: 'relative',
              background: cardColor,
              border: plan.featured ? `2px solid ${accentColor}` : '1px solid #e2e8f0',
              borderRadius: 16,
              padding: 22,
              boxShadow: plan.featured
                ? '0 24px 70px rgba(37,99,235,0.18)'
                : '0 18px 45px rgba(15,23,42,0.06)',
            }}
          >
            {plan.featured && (
              <span
                style={{
                  position: 'absolute',
                  top: -12,
                  left: 20,
                  background: accentColor,
                  color: '#ffffff',
                  borderRadius: 999,
                  padding: '5px 10px',
                  fontSize: 11,
                  fontWeight: 900,
                }}
              >
                Recommandé
              </span>
            )}
            <h4 style={{ margin: '4px 0 8px', color: '#0f172a', fontSize: 19, fontWeight: 900 }}>
              {resolveDynamicContent(plan.name)}
            </h4>
            <div style={{ color: '#0f172a', fontSize: 30, fontWeight: 900, marginBottom: 8 }}>
              {resolveDynamicContent(plan.price)}
            </div>
            <p style={{ margin: '0 0 16px', color: '#64748b', fontSize: 13, lineHeight: 1.6 }}>
              {resolveDynamicContent(plan.description)}
            </p>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 9 }}>
              {(plan.features || []).map((feature: string, idx: number) => (
                <li key={idx} style={{ display: 'flex', gap: 8, color: '#334155', fontSize: 13 }}>
                  <span style={{ color: accentColor, fontWeight: 900 }}>✓</span>
                  {resolveDynamicContent(feature)}
                </li>
              ))}
            </ul>
            <a
              href={plan.href || '#'}
              style={{
                display: 'block',
                marginTop: 18,
                textAlign: 'center',
                background: plan.featured ? accentColor : '#f1f5f9',
                color: plan.featured ? '#ffffff' : '#0f172a',
                textDecoration: 'none',
                padding: '10px 14px',
                borderRadius: 10,
                fontWeight: 850,
                fontSize: 13,
              }}
            >
              {resolveDynamicContent(plan.buttonText || 'Demander')}
            </a>
          </article>
        ))}
      </div>
    </section>
  );
};
const PricingComparisonPremiumSettings = () => {
  const {
    actions: { setProp },
    title,
    subtitle,
    plans,
    accentColor,
    backgroundColor,
    cardColor,
  } = useNode((n: any) => ({ ...n.data.props }));
  return (
    <div className="space-y-3">
      <Row>
        <Label label="Titre" />
        <Input
          value={title}
          onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Sous-titre" />
        <Textarea
          rows={2}
          value={subtitle}
          onChange={(e: any) => setProp((p: any) => (p.subtitle = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Offres (nom|prix|desc|features ;|bouton|lien|featured)" />
        <Textarea
          rows={8}
          value={(plans || [])
            .map(
              (p: any) =>
                `${p.name}|${p.price}|${p.description}|${(p.features || []).join(';')}|${p.buttonText}|${p.href}|${p.featured ? 'true' : 'false'}`,
            )
            .join('\n')}
          onChange={(e: any) =>
            setProp((p: any) => {
              p.plans = parsePipeItems(
                e.target.value,
                ([name, price, description, features, buttonText, href, featured], raw) => ({
                  name: name || raw,
                  price: price || '',
                  description: description || '',
                  features: String(features || '')
                    .split(';')
                    .map((v) => v.trim())
                    .filter(Boolean),
                  buttonText: buttonText || 'Demander',
                  href: href || '/contact',
                  featured: featured === 'true' || featured === '1' || featured === 'oui',
                }),
              );
            })
          }
        />
      </Row>
      <Grid2>
        <Row>
          <Label label="Accent" />
          <Color
            value={accentColor}
            onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Fond" />
          <Color
            value={backgroundColor}
            onChange={(e: any) => setProp((p: any) => (p.backgroundColor = e.target.value))}
          />
        </Row>
      </Grid2>
      <Row>
        <Label label="Fond cartes" />
        <Color
          value={cardColor}
          onChange={(e: any) => setProp((p: any) => (p.cardColor = e.target.value))}
        />
      </Row>
    </div>
  );
};
PricingComparisonPremiumBlock.craft = {
  displayName: 'Comparatif tarifs premium',
  props: {
    title: 'Comparer les offres',
    subtitle: 'Des formules lisibles pour choisir le bon niveau d’accompagnement.',
    plans: [
      {
        name: 'Débutant',
        price: 'Essentiel',
        description: 'Découverte, bases de sécurité et orientation.',
        features: ['Bases électriques', 'Support synthèse', 'Attestation'],
        buttonText: 'Choisir',
        href: '/contact',
        featured: false,
      },
      {
        name: 'Intermédiaire',
        price: 'Standard',
        description: 'Programme structuré avec cas pratiques.',
        features: ['Modules complets', 'Cas pratiques', 'Suivi pédagogique'],
        buttonText: 'Demander un devis',
        href: '/contact',
        featured: true,
      },
      {
        name: 'Entreprise',
        price: 'Sur devis',
        description: 'Session dédiée et adaptation métier.',
        features: ['Groupe dédié', 'Programme adapté', 'Planning flexible'],
        buttonText: 'Planifier',
        href: '/contact',
        featured: false,
      },
    ],
    accentColor: '#2563eb',
    backgroundColor: '#f8fafc',
    cardColor: '#ffffff',
  },
  related: { settings: PricingComparisonPremiumSettings },
};

const CONTACT_FIELD_NAMES = {
  name: 'Nom complet',
  phone: 'Téléphone',
  email: 'Email',
  subject: 'Objet de la demande',
  message: 'message',
} as const;

const CONTACT_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTACT_PHONE_RE = /^\+?[0-9\s().-]{7,24}$/;

const normalizeContactFieldName = (field: string) =>
  String(field || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const getContactFieldMeta = (field: string) => {
  const normalized = normalizeContactFieldName(field);
  const compact = normalized.replace(/[^a-z0-9]+/g, '');
  const isName = normalized.includes('nom') || normalized.includes('name');
  const isPhone =
    normalized.includes('telephone') ||
    normalized.includes('phone') ||
    normalized === 'tel' ||
    compact.includes('tlphone');
  const isEmail = normalized.includes('email') || normalized.includes('courriel');
  const isSubject = normalized.includes('objet') || normalized.includes('sujet');

  return {
    isName,
    isPhone,
    isEmail,
    isSubject,
    type: isPhone ? 'tel' : isEmail ? 'email' : 'text',
    autoComplete: isPhone ? 'tel' : isEmail ? 'email' : isName ? 'name' : 'off',
    required: !isPhone,
  };
};

type ContactFieldMeta = ReturnType<typeof getContactFieldMeta>;

type ContactFieldConfig = {
  field: string;
  index: number;
  meta: ContactFieldMeta;
};

const contactInputId = (field: string, index: number) =>
  `contact-premium-${index}-${normalizeContactFieldName(field).replace(/[^a-z0-9]+/g, '-') || 'field'}`;

const toContactPhoneHref = (phone: string) => {
  const normalized = String(phone || '').replace(/[^\d+]/g, '');
  return normalized ? `tel:${normalized}` : undefined;
};

const contactDisplayText = (value: any) => {
  let text = String(resolveDynamicContent(value) || '');
  const replacements: Array<[RegExp, string]> = [
    [/\?changeons/g, '\u00C9changeons'],
    [/contr\?le/g, 'contr\u00F4le'],
    [/Contr\?le/g, 'Contr\u00F4le'],
    [/T\?l\?phone/g, 'T\u00E9l\u00E9phone'],
    [/t\?l\?phone/g, 't\u00E9l\u00E9phone'],
    [/R\?ponse/g, 'R\u00E9ponse'],
    [/r\?ponse/g, 'r\u00E9ponse'],
    [/ouvr\?es/g, 'ouvr\u00E9es'],
    [/r\?ception/g, 'r\u00E9ception'],
    [/lev\?e/g, 'lev\u00E9e'],
    [/r\?serves/g, 'r\u00E9serves'],
    [/pi\?ces/g, 'pi\u00E8ces'],
    [/conformit\?/g, 'conformit\u00E9'],
  ];

  replacements.forEach(([pattern, replacement]) => {
    text = text.replace(pattern, replacement);
  });

  return text;
};

const contactFieldLabel = (field: string, meta: ReturnType<typeof getContactFieldMeta>) => {
  if (meta.isPhone) return 'T\u00E9l\u00E9phone';
  if (meta.isEmail) return 'Email';
  if (meta.isSubject) return 'Objet de la demande';
  if (meta.isName) return 'Nom complet';
  return contactDisplayText(field);
};

const contactFieldPlaceholder = (field: string, meta: ReturnType<typeof getContactFieldMeta>) => {
  if (meta.isPhone) return '+221 77 000 00 00';
  if (meta.isEmail) return 'nom@organisation.sn';
  if (meta.isName) return 'Votre nom complet';
  return contactDisplayText(field);
};

// ── 53. ContactPremiumBlock (with form submission) ──
export const ContactPremiumBlock = (props: any) => {
  const {
    title = '\u00C9changeons sur votre besoin',
    subtitle = 'Centralisez les demandes de contr\u00F4le, formation, audit, certification ou assistance technique.',
    phone = '+221 33 848 68 55',
    email = 'proquelec@proquelec.sn',
    address = 'Immeuble Coumba Castel, 12 rue Saint-Michel, 4e étage, Dakar',
    hours = 'Lun - Ven · 8h30 - 17h30',
    responseTime = 'R\u00E9ponse sous 24 h ouvr\u00E9es',
    fields = ['Nom complet', 'T\u00E9l\u00E9phone', 'Email', 'Objet de la demande'],
    subjectOptions = ['Audit de conformit\u00E9', 'Certification professionnelle', 'Formation technique', 'Autre demande'],
    departments = [
      { icon: '⚡', title: 'Contr\u00F4le', description: 'Visite, r\u00E9ception ou lev\u00E9e de r\u00E9serves.' },
      {
        icon: '🎓',
        title: 'Formation',
        description: 'Inscription individuelle, groupe ou session sur site.',
      },
      {
        icon: '🏅',
        title: 'Certification',
        description: 'Dossier, pi\u00E8ces et parcours de validation.',
      },
    ],
    buttonText = 'Envoyer',
    accentColor = '#2563eb',
    backgroundColor = '#f8fafc',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const defaultSubject = String(subjectOptions?.[0] || 'Demande depuis le site');
  const contactFields: ContactFieldConfig[] = (Array.isArray(fields) ? fields : []).map(
    (field: string, index: number) => ({
      field,
      index,
      meta: getContactFieldMeta(field),
    }),
  );
  const subjectField =
    contactFields.find((item: ContactFieldConfig) => item.meta.isSubject)?.field ||
    CONTACT_FIELD_NAMES.subject;
  const initialContactFormData = () => ({ [subjectField]: defaultSubject });
  const [formData, setFormData] = React.useState<Record<string, string>>(initialContactFormData);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [error, setError] = React.useState('');

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleReset = () => {
    setSubmitted(false);
    setFormData(initialContactFormData());
    setFieldErrors({});
    setError('');
  };

  const resolveField = (matcher: (meta: ContactFieldMeta) => boolean, fallback: string) =>
    contactFields.find((item: ContactFieldConfig) => matcher(item.meta))?.field || fallback;

  const buildPayload = () => {
    const nameField = resolveField((meta) => meta.isName, CONTACT_FIELD_NAMES.name);
    const emailField = resolveField((meta) => meta.isEmail, CONTACT_FIELD_NAMES.email);
    const phoneField = resolveField((meta) => meta.isPhone, CONTACT_FIELD_NAMES.phone);

    return {
      nom: String(formData[nameField] || '').trim(),
      email: String(formData[emailField] || '').trim(),
      telephone: String(formData[phoneField] || '').trim(),
      sujet: String(formData[subjectField] || defaultSubject).trim() || defaultSubject,
      message: String(formData[CONTACT_FIELD_NAMES.message] || '').trim(),
      fields: { nameField, emailField, phoneField, subjectField },
    };
  };

  const validatePayload = (payload: ReturnType<typeof buildPayload>) => {
    const nextErrors: Record<string, string> = {};

    if (!payload.nom) nextErrors[payload.fields.nameField] = 'Le nom est requis.';
    if (!CONTACT_EMAIL_RE.test(payload.email)) nextErrors[payload.fields.emailField] = 'Adresse email invalide.';
    if (payload.telephone && !CONTACT_PHONE_RE.test(payload.telephone)) {
      nextErrors[payload.fields.phoneField] = 'Numéro de téléphone invalide.';
    }
    if (!payload.message) nextErrors[CONTACT_FIELD_NAMES.message] = 'Le message est requis.';

    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const payload = buildPayload();
    const nextErrors = validatePayload(payload);
    setFieldErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nom: payload.nom,
          email: payload.email,
          telephone: payload.telephone,
          sujet: payload.sujet,
          message: payload.message,
        }),
      });

      const responseText = await res.text();
      let responsePayload: any = {};
      try {
        responsePayload = responseText ? JSON.parse(responseText) : {};
      } catch {
        responsePayload = { message: responseText };
      }

      const savedDespiteNotificationIssue = Boolean(
        responsePayload?.saved || responsePayload?.contact_request || responsePayload?.error === 'EMAIL_SEND_FAILED',
      );

      if (!res.ok && !savedDespiteNotificationIssue) {
        throw new Error(responsePayload?.message || responsePayload?.error || responseText);
      }

      setSubmitted(true);
      if (responsePayload?.warning || responsePayload?.error === 'EMAIL_SEND_FAILED') {
        toast.warning('Demande enregistrée. La notification email doit être vérifiée côté admin.');
      } else {
        toast.success('Message envoyé avec succès !');
      }
    } catch (err) {
      setError("Erreur lors de l'envoi. Veuillez réessayer ou nous contacter par téléphone.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      className={`proquelec-builder-node py-24 bg-gradient-to-b from-slate-50 to-white border-y border-slate-100 font-sans ${u.className || ''}`}
      style={{
        ...u.style,
      }}
    >
      {submitted ? (
        <div className="max-w-xl mx-auto text-center px-8 py-16 bg-white border border-slate-100 rounded-[2rem] shadow-2xl space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-500">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner animate-bounce">
            <Check className="w-10 h-10 stroke-[3]" />
          </div>
          <h3 className="text-3xl font-black text-slate-900 uppercase tracking-tight">
            Message envoyé !
          </h3>
          <p className="text-slate-500 leading-relaxed text-sm max-w-md mx-auto">
            Merci pour votre demande. Nos experts et inspecteurs qualifiés traiteront votre message sous 24 heures ouvrées.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center px-10 py-5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 transition-all hover:scale-102"
          >
            Envoyer un autre message
          </button>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
            
            {/* Colonne Gauche - Informations */}
            <div className="lg:col-span-5 space-y-10">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-wider">
                  <Sparkles className="w-3 h-3 text-blue-500" /> Service de mise en relation
                </div>
                <h3 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-none uppercase">
                  {contactDisplayText(title)}
                </h3>
                <p className="text-lg text-slate-500 font-medium leading-relaxed">
                  {contactDisplayText(subtitle)}
                </p>
              </div>

              {/* Grille d'Informations */}
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { label: 'Téléphone', value: phone, href: toContactPhoneHref(phone), icon: Phone, colorClass: 'bg-blue-50 text-blue-600 group-hover:bg-blue-600' },
                  { label: 'Email', value: email, href: 'mailto:' + email, icon: Mail, colorClass: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600' },
                  { label: 'Adresse', value: address, icon: MapPin, colorClass: 'bg-amber-50 text-amber-600 group-hover:bg-amber-600' },
                  { label: 'Horaires', value: hours, icon: Clock, colorClass: 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600' },
                ].map((item: any, index: number) => {
                  const IconComponent = item.icon;
                  return (
                    <div
                      key={index}
                      className="bg-white border border-slate-100 hover:border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 group flex flex-col items-start gap-4"
                    >
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 group-hover:text-white ${item.colorClass}`}>
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                          {contactDisplayText(item.label)}
                        </p>
                        {item.href ? (
                          <a
                            href={item.href}
                            className="font-bold text-slate-800 hover:text-blue-600 transition-colors text-sm break-all leading-normal"
                          >
                            {contactDisplayText(item.value)}
                          </a>
                        ) : (
                          <p className="font-bold text-slate-800 text-sm leading-normal">
                            {contactDisplayText(item.value)}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Temps de réponse */}
              <div className="flex items-center gap-3 bg-emerald-50 text-emerald-800 p-5 rounded-2xl border border-emerald-100/30">
                <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <p className="text-xs font-black uppercase tracking-wide">
                  {contactDisplayText(responseTime)}
                </p>
              </div>
            </div>

            {/* Colonne Droite - Formulaire */}
            <div className="lg:col-span-7 relative">
              <div className="absolute -inset-2 bg-blue-600 rounded-[2rem] rotate-1 opacity-5 blur-sm"></div>
              <form
                onSubmit={handleSubmit}
                className="relative bg-white border border-slate-100 shadow-2xl rounded-3xl overflow-hidden"
              >
                {/* Form Header */}
                <div className="bg-slate-900 p-8 text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full blur-2xl"></div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-blue-400 mb-1">
                    Formulaire sécurisé
                  </p>
                  <h4 className="text-2xl font-black uppercase tracking-tight">
                    Envoyer une demande
                  </h4>
                </div>

                <div className="p-8 md:p-10 space-y-6">
                  {contactFields.map(({ field, index, meta }: ContactFieldConfig) => {
                    const fieldId = contactInputId(field, index);
                    const errorId = `${fieldId}-error`;
                    const fieldError = fieldErrors[field];
                    const errorAriaProps = fieldError
                      ? { 'aria-invalid': true, 'aria-describedby': errorId }
                      : {};
                    const cleanLabel = contactFieldLabel(field, meta);
                    const labelText = meta.required ? cleanLabel : `${cleanLabel} (optionnel)`;

                    return (
                      <div key={fieldId} className="space-y-1.5">
                        <label
                          htmlFor={fieldId}
                          className="text-[11px] font-black text-slate-500 uppercase tracking-wider block"
                        >
                          {contactDisplayText(labelText)}
                        </label>
                        {meta.isSubject ? (
                          <div className="relative">
                            <select
                              id={fieldId}
                              {...errorAriaProps}
                              title={field}
                              value={formData[field] || defaultSubject}
                              onChange={(e) => handleChange(field, e.target.value)}
                              className="w-full h-12 px-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none text-slate-900 text-sm cursor-pointer appearance-none"
                            >
                              {(subjectOptions || []).map((opt: string, i: number) => (
                                <option key={i} value={opt}>{contactDisplayText(opt)}</option>
                              ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                              </svg>
                            </div>
                          </div>
                        ) : (
                          <input
                            id={fieldId}
                            type={meta.type}
                            autoComplete={meta.autoComplete}
                            {...errorAriaProps}
                            placeholder={contactFieldPlaceholder(field, meta)}
                            value={formData[field] || ''}
                            onChange={(e) => handleChange(field, e.target.value)}
                            required={meta.required}
                            className={`w-full h-12 px-4 bg-slate-50 border rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none text-slate-900 text-sm ${fieldError ? 'border-red-500' : 'border-slate-200'}`}
                          />
                        )}
                        {fieldError && (
                          <p id={errorId} className="text-red-600 text-xs font-bold mt-1">
                            {fieldError}
                          </p>
                        )}
                      </div>
                    );
                  })}

                  {/* Champ Message */}
                  <div className="space-y-1.5">
                    {(() => {
                      const messageError = fieldErrors[CONTACT_FIELD_NAMES.message];
                      const messageAriaProps = messageError
                        ? {
                            'aria-invalid': true,
                            'aria-describedby': 'contact-premium-message-error',
                          }
                        : {};

                      return (
                        <>
                    <label
                      htmlFor="contact-premium-message"
                      className="text-[11px] font-black text-slate-500 uppercase tracking-wider block"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-premium-message"
                      {...messageAriaProps}
                      placeholder="Décrivez votre projet ou votre demande d'intervention..."
                      rows={4}
                      value={formData[CONTACT_FIELD_NAMES.message] || ''}
                      onChange={(e) => handleChange(CONTACT_FIELD_NAMES.message, e.target.value)}
                      required
                      className={`w-full min-h-[120px] p-4 bg-slate-50 border rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none text-slate-900 text-sm resize-none ${fieldErrors[CONTACT_FIELD_NAMES.message] ? 'border-red-500' : 'border-slate-200'}`}
                    />
                    {messageError && (
                      <p id="contact-premium-message-error" className="text-red-600 text-xs font-bold mt-1">
                        {messageError}
                      </p>
                    )}
                        </>
                      );
                    })()}
                  </div>

                  {error && (
                    <p className="text-red-600 text-xs font-bold bg-red-50 border border-red-100 p-3.5 rounded-xl">
                      {error}
                    </p>
                  )}

                  {/* Bouton de soumission */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-14 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-blue-600/10 hover:shadow-blue-600/20 transition-all flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-101 duration-300"
                  >
                    {submitting ? 'Envoi en cours...' : contactDisplayText(buttonText)}
                    <Send className="w-4 h-4 text-blue-200" />
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Grille des services en bas */}
          <div className="mt-20 pt-16 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-6">
            {(departments || []).map((item: any, index: number) => (
              <article
                key={index}
                className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-start gap-4 hover:-translate-y-1 duration-300"
              >
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-2xl shrink-0">
                  {item.icon}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">
                    {contactDisplayText(item.title)}
                  </h4>
                  <p className="text-slate-500 text-xs leading-relaxed">
                    {contactDisplayText(item.description)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
const ContactPremiumSettings = () => {
  const {
    actions: { setProp },
    title,
    subtitle,
    phone,
    email,
    address,
    hours,
    responseTime,
    fields,
    subjectOptions,
    departments,
    buttonText,
    buttonHref,
    accentColor,
    backgroundColor,
  } = useNode((n: any) => ({ ...n.data.props }));
  return (
    <div className="space-y-3">
      <Row>
        <Label label="Titre" />
        <Input
          value={title}
          onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Sous-titre" />
        <Textarea
          rows={2}
          value={subtitle}
          onChange={(e: any) => setProp((p: any) => (p.subtitle = e.target.value))}
        />
      </Row>
      <Grid2>
        <Row>
          <Label label="Téléphone" />
          <Input
            value={phone}
            onChange={(e: any) => setProp((p: any) => (p.phone = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Email" />
          <Input
            value={email}
            onChange={(e: any) => setProp((p: any) => (p.email = e.target.value))}
          />
        </Row>
      </Grid2>
      <Row>
        <Label label="Adresse" />
        <Textarea
          rows={2}
          value={address}
          onChange={(e: any) => setProp((p: any) => (p.address = e.target.value))}
        />
      </Row>
      <Grid2>
        <Row>
          <Label label="Horaires" />
          <Input
            value={hours}
            onChange={(e: any) => setProp((p: any) => (p.hours = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Délai réponse" />
          <Input
            value={responseTime}
            onChange={(e: any) => setProp((p: any) => (p.responseTime = e.target.value))}
          />
        </Row>
      </Grid2>
      <Row>
        <Label label="Champs formulaire" />
        <Textarea
          rows={4}
          value={(fields || []).join('\n')}
          onChange={(e: any) => setProp((p: any) => (p.fields = splitLines(e.target.value)))}
        />
      </Row>
      <Row>
        <Label label="Options sujet" />
        <Textarea
          rows={4}
          value={(subjectOptions || []).join('\n')}
          onChange={(e: any) =>
            setProp((p: any) => (p.subjectOptions = splitLines(e.target.value)))
          }
        />
      </Row>
      <Row>
        <Label label="Services (icône|titre|description)" />
        <Textarea
          rows={5}
          value={(departments || [])
            .map((d: any) => `${d.icon}|${d.title}|${d.description}`)
            .join('\n')}
          onChange={(e: any) =>
            setProp((p: any) => {
              p.departments = parsePipeItems(
                e.target.value,
                ([icon, title, ...description], raw) => ({
                  icon: icon || '•',
                  title: title || raw,
                  description: description.join('|') || '',
                }),
              );
            })
          }
        />
      </Row>
      <Grid2>
        <Row>
          <Label label="Bouton" />
          <Input
            value={buttonText}
            onChange={(e: any) => setProp((p: any) => (p.buttonText = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Lien bouton" />
          <Input
            value={buttonHref}
            onChange={(e: any) => setProp((p: any) => (p.buttonHref = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Accent" />
          <Color
            value={accentColor}
            onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Fond" />
          <Color
            value={backgroundColor}
            onChange={(e: any) => setProp((p: any) => (p.backgroundColor = e.target.value))}
          />
        </Row>
      </Grid2>
    </div>
  );
};
ContactPremiumBlock.craft = {
  displayName: 'Contact premium',
  props: {
    title: '\u00C9changeons sur votre besoin',
    subtitle:
      'Centralisez les demandes de contr\u00F4le, formation, audit, certification ou assistance technique.',
    phone: '+221 33 848 68 55',
    email: 'proquelec@proquelec.sn',
    address: 'Immeuble Coumba Castel, 12 rue Saint-Michel, 4e étage, Dakar',
    hours: 'Lun - Ven · 8h30 - 17h30',
    responseTime: 'R\u00E9ponse sous 24 h ouvr\u00E9es',
    fields: ['Nom complet', 'T\u00E9l\u00E9phone', 'Email', 'Objet de la demande'],
    subjectOptions: ['Audit de conformit\u00E9', 'Certification professionnelle', 'Formation technique', 'Autre demande'],
    departments: [
      { icon: '⚡', title: 'Contr\u00F4le', description: 'Visite, r\u00E9ception ou lev\u00E9e de r\u00E9serves.' },
      {
        icon: '🎓',
        title: 'Formation',
        description: 'Inscription individuelle, groupe ou session sur site.',
      },
      {
        icon: '🏅',
        title: 'Certification',
        description: 'Dossier, pi\u00E8ces et parcours de validation.',
      },
    ],
    buttonText: 'Envoyer la demande',
    buttonHref: '/contact',
    accentColor: '#2563eb',
    backgroundColor: '#f8fafc',
  },
  rules: {
    canDrag: () => false,
    canMoveIn: () => false,
    canMoveOut: () => false,
  },
  related: { settings: ContactPremiumSettings },
};

// ── 54. CertificationRequirementsPremiumBlock ──
export const CertificationRequirementsPremiumBlock = (props: any) => {
  const {
    title = 'Dossier certification / agrément',
    subtitle = 'Présentez les pièces, critères et délais nécessaires pour constituer un dossier recevable.',
    requirements = [
      {
        label: 'Formulaire renseigné',
        detail: 'Demande officielle complétée et signée.',
        required: true,
      },
      {
        label: 'Pièces administratives',
        detail: 'Identification de la structure et responsables.',
        required: true,
      },
      {
        label: 'Références techniques',
        detail: 'Expériences, qualifications ou projets réalisés.',
        required: true,
      },
      {
        label: 'Engagement qualité',
        detail: 'Respect des exigences de sécurité et conformité.',
        required: false,
      },
    ],
    process = [
      { phase: '01', title: 'Dépôt', detail: 'Réception et contrôle de complétude.', delay: 'J0' },
      {
        phase: '02',
        title: 'Instruction',
        detail: 'Analyse technique et demande de compléments si besoin.',
        delay: '5-10 j',
      },
      {
        phase: '03',
        title: 'Décision',
        detail: 'Notification, recommandations et suivi.',
        delay: 'Final',
      },
    ],
    documents = [
      'Formulaire de demande',
      'Guide des critères',
      'Liste des pièces',
      'Contact assistance dossier',
    ],
    ctaLabel = 'Demander un accompagnement',
    ctaHref = '/contact',
    accentColor = '#f59e0b',
    backgroundColor = '#fffbeb',
    cardColor = '#ffffff',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <section
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ background: backgroundColor, borderRadius: 16, padding: 34, ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      <div style={{ maxWidth: 780, marginBottom: 26 }}>
        <p
          style={{
            margin: '0 0 8px',
            color: '#92400e',
            fontSize: 12,
            fontWeight: 900,
            letterSpacing: 1.5,
            textTransform: 'uppercase',
          }}
        >
          Certification
        </p>
        <h3
          style={{ margin: 0, color: '#0f172a', fontSize: 32, lineHeight: 1.15, fontWeight: 900 }}
        >
          {resolveDynamicContent(title)}
        </h3>
        <p style={{ margin: '10px 0 0', color: '#64748b', fontSize: 15, lineHeight: 1.7 }}>
          {resolveDynamicContent(subtitle)}
        </p>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))',
          gap: 20,
        }}
      >
        <div style={{ display: 'grid', gap: 12 }}>
          {(requirements || []).map((item: any, index: number) => (
            <article
              key={index}
              style={{
                background: cardColor,
                border: '1px solid #fde68a',
                borderRadius: 14,
                padding: 16,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 10,
                  alignItems: 'start',
                }}
              >
                <h4 style={{ margin: 0, color: '#0f172a', fontSize: 16, fontWeight: 900 }}>
                  {resolveDynamicContent(item.label)}
                </h4>
                <span
                  style={{
                    background: item.required ? '#fef3c7' : '#f1f5f9',
                    color: item.required ? '#92400e' : '#475569',
                    borderRadius: 999,
                    padding: '4px 8px',
                    fontSize: 10,
                    fontWeight: 900,
                  }}
                >
                  {item.required ? 'Requis' : 'Optionnel'}
                </span>
              </div>
              <p style={{ margin: '8px 0 0', color: '#64748b', fontSize: 13, lineHeight: 1.55 }}>
                {resolveDynamicContent(item.detail)}
              </p>
            </article>
          ))}
        </div>
        <div
          style={{
            background: cardColor,
            border: '1px solid #fde68a',
            borderRadius: 14,
            padding: 20,
          }}
        >
          <h4 style={{ margin: '0 0 14px', color: '#0f172a', fontSize: 18, fontWeight: 900 }}>
            Parcours de validation
          </h4>
          <div style={{ display: 'grid', gap: 12 }}>
            {(process || []).map((step: any, index: number) => (
              <div
                key={index}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '42px 1fr auto',
                  gap: 12,
                  alignItems: 'start',
                }}
              >
                <span
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    background: accentColor,
                    color: '#111827',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: 12,
                    fontWeight: 900,
                  }}
                >
                  {resolveDynamicContent(step.phase)}
                </span>
                <div>
                  <p style={{ margin: 0, color: '#0f172a', fontSize: 14, fontWeight: 900 }}>
                    {resolveDynamicContent(step.title)}
                  </p>
                  <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 12, lineHeight: 1.5 }}>
                    {resolveDynamicContent(step.detail)}
                  </p>
                </div>
                <span style={{ color: '#92400e', fontSize: 11, fontWeight: 900 }}>
                  {resolveDynamicContent(step.delay)}
                </span>
              </div>
            ))}
          </div>
          <h4 style={{ margin: '22px 0 12px', color: '#0f172a', fontSize: 16, fontWeight: 900 }}>
            Documents utiles
          </h4>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 8 }}>
            {(documents || []).map((doc: string, index: number) => (
              <li key={index} style={{ color: '#475569', fontSize: 13 }}>
                <span style={{ color: accentColor, fontWeight: 900 }}>□</span>{' '}
                {resolveDynamicContent(doc)}
              </li>
            ))}
          </ul>
          <a
            href={ctaHref}
            style={{
              display: 'inline-flex',
              marginTop: 18,
              background: '#1e3a5f',
              color: '#ffffff',
              textDecoration: 'none',
              padding: '10px 14px',
              borderRadius: 10,
              fontWeight: 850,
            }}
          >
            {resolveDynamicContent(ctaLabel)}
          </a>
        </div>
      </div>
    </section>
  );
};
const CertificationRequirementsPremiumSettings = () => {
  const {
    actions: { setProp },
    title,
    subtitle,
    requirements,
    process,
    documents,
    ctaLabel,
    ctaHref,
    accentColor,
    backgroundColor,
    cardColor,
  } = useNode((n: any) => ({ ...n.data.props }));
  return (
    <div className="space-y-3">
      <Row>
        <Label label="Titre" />
        <Input
          value={title}
          onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Sous-titre" />
        <Textarea
          rows={2}
          value={subtitle}
          onChange={(e: any) => setProp((p: any) => (p.subtitle = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Exigences (titre|détail|required)" />
        <Textarea
          rows={6}
          value={(requirements || [])
            .map((r: any) => `${r.label}|${r.detail}|${r.required ? 'true' : 'false'}`)
            .join('\n')}
          onChange={(e: any) =>
            setProp((p: any) => {
              p.requirements = parsePipeItems(e.target.value, ([label, detail, required], raw) => ({
                label: label || raw,
                detail: detail || '',
                required: required !== 'false' && required !== 'non' && required !== '0',
              }));
            })
          }
        />
      </Row>
      <Row>
        <Label label="Processus (phase|titre|détail|délai)" />
        <Textarea
          rows={5}
          value={(process || [])
            .map((s: any) => `${s.phase}|${s.title}|${s.detail}|${s.delay}`)
            .join('\n')}
          onChange={(e: any) =>
            setProp((p: any) => {
              p.process = parsePipeItems(e.target.value, ([phase, title, detail, delay], raw) => ({
                phase: phase || '01',
                title: title || raw,
                detail: detail || '',
                delay: delay || '',
              }));
            })
          }
        />
      </Row>
      <Row>
        <Label label="Documents" />
        <Textarea
          rows={4}
          value={(documents || []).join('\n')}
          onChange={(e: any) => setProp((p: any) => (p.documents = splitLines(e.target.value)))}
        />
      </Row>
      <Grid2>
        <Row>
          <Label label="CTA" />
          <Input
            value={ctaLabel}
            onChange={(e: any) => setProp((p: any) => (p.ctaLabel = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Lien CTA" />
          <Input
            value={ctaHref}
            onChange={(e: any) => setProp((p: any) => (p.ctaHref = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Accent" />
          <Color
            value={accentColor}
            onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Fond" />
          <Color
            value={backgroundColor}
            onChange={(e: any) => setProp((p: any) => (p.backgroundColor = e.target.value))}
          />
        </Row>
      </Grid2>
      <Row>
        <Label label="Fond cartes" />
        <Color
          value={cardColor}
          onChange={(e: any) => setProp((p: any) => (p.cardColor = e.target.value))}
        />
      </Row>
    </div>
  );
};
CertificationRequirementsPremiumBlock.craft = {
  displayName: 'Certification premium',
  props: {
    title: 'Dossier certification / agrément',
    subtitle:
      'Présentez les pièces, critères et délais nécessaires pour constituer un dossier recevable.',
    requirements: [
      {
        label: 'Formulaire renseigné',
        detail: 'Demande officielle complétée et signée.',
        required: true,
      },
      {
        label: 'Pièces administratives',
        detail: 'Identification de la structure et responsables.',
        required: true,
      },
      {
        label: 'Références techniques',
        detail: 'Expériences, qualifications ou projets réalisés.',
        required: true,
      },
      {
        label: 'Engagement qualité',
        detail: 'Respect des exigences de sécurité et conformité.',
        required: false,
      },
    ],
    process: [
      { phase: '01', title: 'Dépôt', detail: 'Réception et contrôle de complétude.', delay: 'J0' },
      {
        phase: '02',
        title: 'Instruction',
        detail: 'Analyse technique et demande de compléments si besoin.',
        delay: '5-10 j',
      },
      {
        phase: '03',
        title: 'Décision',
        detail: 'Notification, recommandations et suivi.',
        delay: 'Final',
      },
    ],
    documents: [
      'Formulaire de demande',
      'Guide des critères',
      'Liste des pièces',
      'Contact assistance dossier',
    ],
    ctaLabel: 'Demander un accompagnement',
    ctaHref: '/contact',
    accentColor: '#f59e0b',
    backgroundColor: '#fffbeb',
    cardColor: '#ffffff',
  },
  related: { settings: CertificationRequirementsPremiumSettings },
};

// ── 55. FAQPremiumBlock ──
export const FAQPremiumBlock = (props: any) => {
  const {
    title = 'Questions fréquentes',
    subtitle = 'Réponses claires pour réduire les frictions avant contact ou inscription.',
    categories = ['Contrôle', 'Formation', 'Documents', 'Délais'],
    items = [
      {
        category: 'Contrôle',
        question: 'Comment préparer une demande de contrôle ?',
        answer:
          'Rassemblez les informations sur l’installation, les plans disponibles et les coordonnées du responsable technique.',
      },
      {
        category: 'Formation',
        question: 'Les formations sont-elles adaptées aux entreprises ?',
        answer:
          'Oui, les parcours peuvent être proposés en session dédiée ou adaptés au niveau des équipes.',
      },
      {
        category: 'Documents',
        question: 'Puis-je demander une assistance avant dépôt ?',
        answer:
          'Oui, PROQUELEC peut orienter vers les documents utiles et les points de vigilance.',
      },
    ],
    accentColor = '#2563eb',
    backgroundColor = '#ffffff',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const [activeCategory, setActiveCategory] = useState((categories || [])[0] || 'Toutes');
  const [open, setOpen] = useState<number | null>(0);
  const filtered = (items || []).filter(
    (item: any) =>
      !activeCategory || activeCategory === 'Toutes' || item.category === activeCategory,
  );
  return (
    <section
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ background: backgroundColor, borderRadius: 16, padding: 34, ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      <div style={{ maxWidth: 760, marginBottom: 22 }}>
        <p
          style={{
            margin: '0 0 8px',
            color: accentColor,
            fontSize: 12,
            fontWeight: 900,
            letterSpacing: 1.5,
            textTransform: 'uppercase',
          }}
        >
          FAQ
        </p>
        <h3
          style={{ margin: 0, color: '#0f172a', fontSize: 32, lineHeight: 1.15, fontWeight: 900 }}
        >
          {resolveDynamicContent(title)}
        </h3>
        <p style={{ margin: '10px 0 0', color: '#64748b', fontSize: 15, lineHeight: 1.7 }}>
          {resolveDynamicContent(subtitle)}
        </p>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {['Toutes', ...(categories || [])].map((cat, index) => (
          <button
            key={index}
            type="button"
            onClick={() => {
              setActiveCategory(cat);
              setOpen(0);
            }}
            style={{
              border: 'none',
              borderRadius: 999,
              padding: '8px 12px',
              cursor: 'pointer',
              fontWeight: 850,
              fontSize: 12,
              background: activeCategory === cat ? accentColor : '#f1f5f9',
              color: activeCategory === cat ? '#ffffff' : '#334155',
            }}
          >
            {resolveDynamicContent(cat)}
          </button>
        ))}
      </div>
      <div style={{ border: '1px solid #e2e8f0', borderRadius: 14, overflow: 'hidden' }}>
        {filtered.map((item: any, index: number) => (
          <div
            key={index}
            style={{ borderTop: index ? '1px solid #e2e8f0' : 'none', background: '#ffffff' }}
          >
            <button
              type="button"
              onClick={() => setOpen(open === index ? null : index)}
              style={{
                width: '100%',
                border: 'none',
                background: open === index ? '#f8fafc' : '#ffffff',
                color: open === index ? accentColor : '#0f172a',
                padding: '16px 18px',
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                gap: 12,
                fontWeight: 900,
              }}
            >
              <span>{resolveDynamicContent(item.question)}</span>
              <span>{open === index ? '−' : '+'}</span>
            </button>
            {open === index && (
              <div
                style={{ padding: '0 18px 16px', color: '#64748b', fontSize: 14, lineHeight: 1.7 }}
              >
                {resolveDynamicContent(item.answer)}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};
const FAQPremiumSettings = () => {
  const {
    actions: { setProp },
    title,
    subtitle,
    categories,
    items,
    accentColor,
    backgroundColor,
  } = useNode((n: any) => ({ ...n.data.props }));
  return (
    <div className="space-y-3">
      <Row>
        <Label label="Titre" />
        <Input
          value={title}
          onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Sous-titre" />
        <Textarea
          rows={2}
          value={subtitle}
          onChange={(e: any) => setProp((p: any) => (p.subtitle = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Catégories" />
        <Textarea
          rows={3}
          value={(categories || []).join('\n')}
          onChange={(e: any) => setProp((p: any) => (p.categories = splitLines(e.target.value)))}
        />
      </Row>
      <Row>
        <Label label="Questions (catégorie|question|réponse)" />
        <Textarea
          rows={7}
          value={(items || [])
            .map((i: any) => `${i.category}|${i.question}|${i.answer}`)
            .join('\n')}
          onChange={(e: any) =>
            setProp((p: any) => {
              p.items = parsePipeItems(e.target.value, ([category, question, ...answer], raw) => ({
                category: category || 'Général',
                question: question || raw,
                answer: answer.join('|') || '',
              }));
            })
          }
        />
      </Row>
      <Grid2>
        <Row>
          <Label label="Accent" />
          <Color
            value={accentColor}
            onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Fond" />
          <Color
            value={backgroundColor}
            onChange={(e: any) => setProp((p: any) => (p.backgroundColor = e.target.value))}
          />
        </Row>
      </Grid2>
    </div>
  );
};
FAQPremiumBlock.craft = {
  displayName: 'FAQ premium',
  props: {
    title: 'Questions fréquentes',
    subtitle: 'Réponses claires pour réduire les frictions avant contact ou inscription.',
    categories: ['Contrôle', 'Formation', 'Documents', 'Délais'],
    items: [
      {
        category: 'Contrôle',
        question: 'Comment préparer une demande de contrôle ?',
        answer:
          'Rassemblez les informations sur l’installation, les plans disponibles et les coordonnées du responsable technique.',
      },
      {
        category: 'Formation',
        question: 'Les formations sont-elles adaptées aux entreprises ?',
        answer:
          'Oui, les parcours peuvent être proposés en session dédiée ou adaptés au niveau des équipes.',
      },
      {
        category: 'Documents',
        question: 'Puis-je demander une assistance avant dépôt ?',
        answer:
          'Oui, PROQUELEC peut orienter vers les documents utiles et les points de vigilance.',
      },
    ],
    accentColor: '#2563eb',
    backgroundColor: '#ffffff',
  },
  related: { settings: FAQPremiumSettings },
};

// ── 56. TestimonialsPremiumBlock ──
export const TestimonialsPremiumBlock = (props: any) => {
  const {
    title = 'Ils nous font confiance',
    subtitle = 'Des retours d’expérience pour valoriser la qualité de l’accompagnement PROQUELEC.',
    rating = 4.8,
    testimonials = [
      {
        quote: 'PROQUELEC nous a aidés à clarifier les priorités avant réception du chantier.',
        author: 'Responsable technique',
        role: 'Entreprise partenaire',
      },
      {
        quote: 'La formation a rendu les exigences de conformité plus concrètes pour notre équipe.',
        author: 'Chef d’équipe',
        role: 'Installateur électricien',
      },
      {
        quote: 'Le suivi documentaire a facilité la préparation du dossier.',
        author: 'Gestionnaire projet',
        role: 'Collectivité',
      },
    ],
    metrics = [
      { value: '1995', label: 'Année d’établissement' },
      { value: '10 000+', label: 'Formations 2005–2024' },
      { value: '8', label: 'Administrateurs' },
    ],
    accentColor = '#fbbf24',
    backgroundColor = '#0f172a',
    textColor = '#ffffff',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const [current, setCurrent] = useState(0);
  const testimonialItems = testimonials || [];
  const active = testimonialItems[current] || testimonialItems[0] || {};
  const visibleStars = Math.min(5, Math.max(0, Math.round(Number(rating) || 0)));
  return (
    <section
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        background: backgroundColor,
        color: textColor,
        borderRadius: 16,
        padding: 34,
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))',
          gap: 28,
          alignItems: 'center',
        }}
      >
        <div>
          <p
            style={{
              margin: '0 0 8px',
              color: accentColor,
              fontSize: 12,
              fontWeight: 900,
              letterSpacing: 1.5,
              textTransform: 'uppercase',
            }}
          >
            Confiance
          </p>
          <h3 style={{ margin: 0, fontSize: 34, lineHeight: 1.12, fontWeight: 900 }}>
            {resolveDynamicContent(title)}
          </h3>
          <p
            style={{
              margin: '12px 0 20px',
              color: 'rgba(255,255,255,0.72)',
              fontSize: 15,
              lineHeight: 1.7,
            }}
          >
            {resolveDynamicContent(subtitle)}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <span style={{ color: accentColor, fontSize: 24 }}>{'★'.repeat(visibleStars)}</span>
            <span style={{ color: 'rgba(255,255,255,0.7)', fontWeight: 850 }}>
              {Number(rating).toFixed(1)}/5
            </span>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))',
              gap: 10,
            }}
          >
            {(metrics || []).map((metric: any, index: number) => (
              <div
                key={index}
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: 12,
                  padding: 12,
                }}
              >
                <p style={{ margin: 0, color: accentColor, fontSize: 22, fontWeight: 900 }}>
                  {resolveDynamicContent(metric.value)}
                </p>
                <p style={{ margin: '4px 0 0', color: 'rgba(255,255,255,0.68)', fontSize: 12 }}>
                  {resolveDynamicContent(metric.label)}
                </p>
              </div>
            ))}
          </div>
        </div>
        <article
          style={{
            background: '#ffffff',
            color: '#0f172a',
            borderRadius: 16,
            padding: 28,
            boxShadow: '0 30px 80px rgba(0,0,0,0.25)',
          }}
        >
          <div style={{ color: accentColor, fontSize: 44, lineHeight: 0.8, marginBottom: 10 }}>
            “
          </div>
          <p style={{ margin: 0, color: '#334155', fontSize: 17, lineHeight: 1.7 }}>
            {resolveDynamicContent(active.quote)}
          </p>
          <div style={{ marginTop: 22 }}>
            <p style={{ margin: 0, color: '#0f172a', fontSize: 15, fontWeight: 900 }}>
              {resolveDynamicContent(active.author)}
            </p>
            <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 13 }}>
              {resolveDynamicContent(active.role)}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
            {testimonialItems.map((_: any, index: number) => (
              <button
                key={index}
                type="button"
                aria-label={`Témoignage ${index + 1}`}
                onClick={() => setCurrent(index)}
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: 999,
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                  background: current === index ? accentColor : '#cbd5e1',
                }}
              />
            ))}
          </div>
        </article>
      </div>
    </section>
  );
};
const TestimonialsPremiumSettings = () => {
  const {
    actions: { setProp },
    title,
    subtitle,
    rating,
    testimonials,
    metrics,
    accentColor,
    backgroundColor,
    textColor,
  } = useNode((n: any) => ({ ...n.data.props }));
  return (
    <div className="space-y-3">
      <Row>
        <Label label="Titre" />
        <Input
          value={title}
          onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Sous-titre" />
        <Textarea
          rows={2}
          value={subtitle}
          onChange={(e: any) => setProp((p: any) => (p.subtitle = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Note" />
        <Input
          type="number"
          step="0.1"
          min="0"
          max="5"
          value={rating}
          onChange={(e: any) => setProp((p: any) => (p.rating = Number(e.target.value)))}
        />
      </Row>
      <Row>
        <Label label="Témoignages (citation|auteur|rôle)" />
        <Textarea
          rows={6}
          value={(testimonials || [])
            .map((t: any) => `${t.quote}|${t.author}|${t.role}`)
            .join('\n')}
          onChange={(e: any) =>
            setProp((p: any) => {
              p.testimonials = parsePipeItems(e.target.value, ([quote, author, ...role], raw) => ({
                quote: quote || raw,
                author: author || '',
                role: role.join('|') || '',
              }));
            })
          }
        />
      </Row>
      <Row>
        <Label label="Stats (valeur|label)" />
        <Textarea
          rows={4}
          value={(metrics || []).map((m: any) => `${m.value}|${m.label}`).join('\n')}
          onChange={(e: any) =>
            setProp((p: any) => {
              p.metrics = parsePipeItems(e.target.value, ([value, ...label], raw) => ({
                value: value || raw,
                label: label.join('|') || '',
              }));
            })
          }
        />
      </Row>
      <Grid2>
        <Row>
          <Label label="Accent" />
          <Color
            value={accentColor}
            onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Fond" />
          <Color
            value={backgroundColor}
            onChange={(e: any) => setProp((p: any) => (p.backgroundColor = e.target.value))}
          />
        </Row>
      </Grid2>
      <Row>
        <Label label="Texte" />
        <Color
          value={textColor}
          onChange={(e: any) => setProp((p: any) => (p.textColor = e.target.value))}
        />
      </Row>
    </div>
  );
};
TestimonialsPremiumBlock.craft = {
  displayName: 'Témoignages premium',
  props: {
    title: 'Ils nous font confiance',
    subtitle: 'Des retours d’expérience pour valoriser la qualité de l’accompagnement PROQUELEC.',
    rating: 4.8,
    testimonials: [
      {
        quote: 'PROQUELEC nous a aidés à clarifier les priorités avant réception du chantier.',
        author: 'Responsable technique',
        role: 'Entreprise partenaire',
      },
      {
        quote: 'La formation a rendu les exigences de conformité plus concrètes pour notre équipe.',
        author: 'Chef d’équipe',
        role: 'Installateur électricien',
      },
      {
        quote: 'Le suivi documentaire a facilité la préparation du dossier.',
        author: 'Gestionnaire projet',
        role: 'Collectivité',
      },
    ],
    metrics: [
      { value: '1995', label: 'Année d’établissement' },
      { value: '10 000+', label: 'Formations 2005–2024' },
      { value: '8', label: 'Administrateurs' },
    ],
    accentColor: '#fbbf24',
    backgroundColor: '#0f172a',
    textColor: '#ffffff',
  },
  related: { settings: TestimonialsPremiumSettings },
};

// ── 57. WhyProquelecPremiumBlock ──
export const WhyProquelecPremiumBlock = (props: any) => {
  const {
    title = 'Un tiers de confiance pour la qualité électrique',
    subtitle = 'Expliquez clairement la valeur institutionnelle de PROQUELEC.',
    promise = 'Faire progresser la qualité des installations électriques au Sénégal.',
    pillars = [
      {
        icon: '🛡️',
        title: 'Sécurité',
        description: 'Approche centrée sur la prévention des risques.',
      },
      { icon: '📐', title: 'Méthode', description: 'Contrôle documenté, lisible et exploitable.' },
      {
        icon: '🤝',
        title: 'Accompagnement',
        description: 'Orientation des professionnels et collectivités.',
      },
      {
        icon: '✅',
        title: 'Conformité',
        description: 'Lecture technique alignée sur les exigences applicables.',
      },
    ],
    stats = [
      { value: '1995', label: 'Établissement' },
      { value: '10 000+', label: 'Formations 2005–2024' },
      { value: '8', label: 'Administrateurs' },
    ],
    ctaLabel = 'Découvrir nos missions',
    ctaHref = '/about',
    accentColor = '#2563eb',
    backgroundColor = '#ffffff',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <section
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ background: backgroundColor, borderRadius: 16, padding: 34, ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))',
          gap: 28,
        }}
      >
        <div style={{ background: '#1e3a5f', color: '#ffffff', borderRadius: 16, padding: 28 }}>
          <p
            style={{
              margin: '0 0 8px',
              color: '#fbbf24',
              fontSize: 12,
              fontWeight: 900,
              letterSpacing: 1.5,
              textTransform: 'uppercase',
            }}
          >
            Pourquoi PROQUELEC
          </p>
          <h3 style={{ margin: 0, fontSize: 34, lineHeight: 1.12, fontWeight: 900 }}>
            {resolveDynamicContent(title)}
          </h3>
          <p style={{ margin: '12px 0 20px', color: '#dbeafe', fontSize: 15, lineHeight: 1.7 }}>
            {resolveDynamicContent(subtitle)}
          </p>
          <p style={{ margin: 0, fontSize: 22, lineHeight: 1.35, fontWeight: 900 }}>
            {resolveDynamicContent(promise)}
          </p>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(92px,1fr))',
              gap: 10,
              marginTop: 24,
            }}
          >
            {(stats || []).map((stat: any, index: number) => (
              <div
                key={index}
                style={{ background: 'rgba(255,255,255,0.09)', borderRadius: 12, padding: 12 }}
              >
                <p style={{ margin: 0, color: '#fbbf24', fontSize: 22, fontWeight: 900 }}>
                  {resolveDynamicContent(stat.value)}
                </p>
                <p style={{ margin: '4px 0 0', color: '#dbeafe', fontSize: 11 }}>
                  {resolveDynamicContent(stat.label)}
                </p>
              </div>
            ))}
          </div>
          <a
            href={ctaHref}
            style={{
              display: 'inline-flex',
              marginTop: 22,
              background: '#fbbf24',
              color: '#111827',
              textDecoration: 'none',
              padding: '11px 15px',
              borderRadius: 10,
              fontWeight: 900,
            }}
          >
            {resolveDynamicContent(ctaLabel)}
          </a>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))',
            gap: 14,
          }}
        >
          {(pillars || []).map((pillar: any, index: number) => (
            <article
              key={index}
              style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 14,
                padding: 18,
              }}
            >
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 12,
                  display: 'grid',
                  placeItems: 'center',
                  background: '#eff6ff',
                  color: accentColor,
                  fontSize: 22,
                  marginBottom: 12,
                }}
              >
                {pillar.icon}
              </div>
              <h4 style={{ margin: 0, color: '#0f172a', fontSize: 17, fontWeight: 900 }}>
                {resolveDynamicContent(pillar.title)}
              </h4>
              <p style={{ margin: '8px 0 0', color: '#64748b', fontSize: 13, lineHeight: 1.6 }}>
                {resolveDynamicContent(pillar.description)}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
const WhyProquelecPremiumSettings = () => {
  const {
    actions: { setProp },
    title,
    subtitle,
    promise,
    pillars,
    stats,
    ctaLabel,
    ctaHref,
    accentColor,
    backgroundColor,
  } = useNode((n: any) => ({ ...n.data.props }));
  return (
    <div className="space-y-3">
      <Row>
        <Label label="Titre" />
        <Textarea
          rows={2}
          value={title}
          onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Sous-titre" />
        <Textarea
          rows={2}
          value={subtitle}
          onChange={(e: any) => setProp((p: any) => (p.subtitle = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Promesse" />
        <Textarea
          rows={2}
          value={promise}
          onChange={(e: any) => setProp((p: any) => (p.promise = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Piliers (icône|titre|description)" />
        <Textarea
          rows={6}
          value={(pillars || [])
            .map((p: any) => `${p.icon}|${p.title}|${p.description}`)
            .join('\n')}
          onChange={(e: any) =>
            setProp((p: any) => {
              p.pillars = parsePipeItems(e.target.value, ([icon, title, ...description], raw) => ({
                icon: icon || '•',
                title: title || raw,
                description: description.join('|') || '',
              }));
            })
          }
        />
      </Row>
      <Row>
        <Label label="Stats (valeur|label)" />
        <Textarea
          rows={4}
          value={(stats || []).map((s: any) => `${s.value}|${s.label}`).join('\n')}
          onChange={(e: any) =>
            setProp((p: any) => {
              p.stats = parsePipeItems(e.target.value, ([value, ...label], raw) => ({
                value: value || raw,
                label: label.join('|') || '',
              }));
            })
          }
        />
      </Row>
      <Grid2>
        <Row>
          <Label label="CTA" />
          <Input
            value={ctaLabel}
            onChange={(e: any) => setProp((p: any) => (p.ctaLabel = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Lien CTA" />
          <Input
            value={ctaHref}
            onChange={(e: any) => setProp((p: any) => (p.ctaHref = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Accent" />
          <Color
            value={accentColor}
            onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))}
          />
        </Row>
        <Row>
          <Label label="Fond" />
          <Color
            value={backgroundColor}
            onChange={(e: any) => setProp((p: any) => (p.backgroundColor = e.target.value))}
          />
        </Row>
      </Grid2>
    </div>
  );
};
WhyProquelecPremiumBlock.craft = {
  displayName: 'Pourquoi PROQUELEC premium',
  props: {
    title: 'Un tiers de confiance pour la qualité électrique',
    subtitle: 'Expliquez clairement la valeur institutionnelle de PROQUELEC.',
    promise: 'Faire progresser la qualité des installations électriques au Sénégal.',
    pillars: [
      {
        icon: '🛡️',
        title: 'Sécurité',
        description: 'Approche centrée sur la prévention des risques.',
      },
      { icon: '📐', title: 'Méthode', description: 'Contrôle documenté, lisible et exploitable.' },
      {
        icon: '🤝',
        title: 'Accompagnement',
        description: 'Orientation des professionnels et collectivités.',
      },
      {
        icon: '✅',
        title: 'Conformité',
        description: 'Lecture technique alignée sur les exigences applicables.',
      },
    ],
    stats: [
      { value: '1995', label: 'Établissement' },
      { value: '10 000+', label: 'Formations 2005–2024' },
      { value: '8', label: 'Administrateurs' },
    ],
    ctaLabel: 'Découvrir nos missions',
    ctaHref: '/about',
    accentColor: '#2563eb',
    backgroundColor: '#ffffff',
  },
  related: { settings: WhyProquelecPremiumSettings },
};

// ── 47. ParallaxContainerBlock ──
export const ParallaxContainerBlock = (props: any) => {
  const {
    children,
    backgroundImage = '',
    overlayColor = 'rgba(0,0,0,0.5)',
    speed = 0.5,
    minHeight = 400,
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const [offset, setOffset] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const craftRef = useCallback(
    (ref: HTMLDivElement | null) => {
      containerRef.current = ref;
      if (ref) connect(drag(ref));
    },
    [connect, drag],
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const h = () => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) setOffset(rect.top * speed);
    };
    h();
    window.addEventListener('scroll', h);
    return () => window.removeEventListener('scroll', h);
  }, [speed]);
  return (
    <div
      ref={craftRef}
      style={{ position: 'relative', overflow: 'hidden', minHeight, ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      {backgroundImage && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'url(' + backgroundImage + ')',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            transform: 'translateY(' + offset + 'px)',
            willChange: 'transform',
          }}
        />
      )}
      {overlayColor && <div style={{ position: 'absolute', inset: 0, background: overlayColor }} />}
      <div style={{ position: 'relative', zIndex: 1 }}>{children}</div>
    </div>
  );
};
ParallaxContainerBlock.craft = {
  displayName: 'Conteneur Parallaxe',
  props: { backgroundImage: '', overlayColor: 'rgba(0,0,0,0.5)', speed: 0.5, minHeight: 400 },
  related: { settings: AutoSettingsPanel },
};

// ── 48. ScrollProgressBlock ──
export const ScrollProgressBlock = (props: any) => {
  const {
    position = 'top',
    height = 4,
    bgColor = '#2563eb',
    trackColor = '#e2e8f0',
    zIndex = 9999,
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return undefined;

    const h = () => {
      const s = window.scrollY,
        d = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(d > 0 ? (s / d) * 100 : 0);
    };
    h();
    window.addEventListener('scroll', h, { passive: true });
    return () => window.removeEventListener('scroll', h);
  }, []);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        position: 'fixed',
        [position]: 0,
        left: 0,
        right: 0,
        height: trackColor ? 'auto' : height,
        background: trackColor || 'transparent',
        zIndex,
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      <div
        style={{
          width: progress + '%',
          height,
          background: bgColor,
          transition: 'width 0.1s linear',
          borderRadius: height > 3 ? '0 3px 3px 0' : 0,
        }}
      />
    </div>
  );
};
ScrollProgressBlock.craft = {
  displayName: 'Barre progression',
  props: { position: 'top', height: 4, bgColor: '#2563eb', trackColor: '#e2e8f0', zIndex: 9999 },
  related: { settings: AutoSettingsPanel },
};

// ── 49. ImageAccordionBlock ──
export const ImageAccordionBlock = (props: any) => {
  const {
    images = [
      'https://placehold.co/300x400/2563eb/ffffff?text=1',
      'https://placehold.co/300x400/1e293b/ffffff?text=2',
      'https://placehold.co/300x400/475569/ffffff?text=3',
    ],
    height = 400,
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const [active, setActive] = useState(0);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ display: 'flex', height, overflow: 'hidden', borderRadius: 8, ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      {images.map((src: string, i: number) => (
        <div
          key={i}
          onClick={() => setActive(i)}
          style={{
            flex: active === i ? 3 : 1,
            cursor: 'pointer',
            overflow: 'hidden',
            transition: 'flex 0.3s ease',
            position: 'relative',
          }}
        >
          <img
            src={src}
            alt=""
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'transform 0.3s',
              transform: active === i ? 'scale(1.05)' : 'scale(1)',
            }}
          />
        </div>
      ))}
    </div>
  );
};
ImageAccordionBlock.craft = {
  displayName: 'Accordéon Images',
  props: {
    images: [
      'https://placehold.co/300x400/2563eb/ffffff?text=1',
      'https://placehold.co/300x400/1e293b/ffffff?text=2',
      'https://placehold.co/300x400/475569/ffffff?text=3',
    ],
    height: 400,
  },
  related: { settings: AutoSettingsPanel },
};

// ── 50. PaginationBlock ──
export const PaginationBlock = (props: any) => {
  const { totalPages = 5, currentPage = 1, color = '#2563eb', size = 'md' } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const sizes: any = { sm: 30, md: 36, lg: 44 };
  const s = sizes[size] || sizes.md;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  return (
    <nav
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        display: 'flex',
        gap: 4,
        justifyContent: 'center',
        alignItems: 'center',
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      {pages.map((p) => (
        <button
          key={p}
          style={{
            width: s,
            height: s,
            borderRadius: s / 2,
            border: p === currentPage ? '2px solid ' + color : '1px solid #e2e8f0',
            background: p === currentPage ? color : 'white',
            color: p === currentPage ? 'white' : '#0f172a',
            fontSize: s * 0.4,
            fontWeight: 600,
            cursor: 'pointer',
            padding: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {p}
        </button>
      ))}
    </nav>
  );
};
PaginationBlock.craft = {
  displayName: 'Pagination',
  props: { totalPages: 5, currentPage: 1, color: '#2563eb', size: 'md' },
  related: { settings: AutoSettingsPanel },
};

// ── 51. StickyContainerBlock ──
export const StickyContainerBlock = (props: any) => {
  const { children, top = 0, zIndex = 100, backgroundColor = '#ffffff', shadow = true } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        position: 'sticky',
        top,
        zIndex,
        background: backgroundColor,
        boxShadow: shadow ? '0 2px 12px rgba(0,0,0,0.08)' : 'none',
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      {children}
    </div>
  );
};
StickyContainerBlock.craft = {
  displayName: 'Conteneur Sticky',
  props: { top: 0, zIndex: 100, backgroundColor: '#ffffff', shadow: true },
  related: { settings: AutoSettingsPanel },
};

// ── 52. ParticlesBlock ──
export const ParticlesBlock = (props: any) => {
  const { count = 30, color = '#2563eb', speed = 1, sizeRange = 3, connectLines = false } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * speed,
      vy: (Math.random() - 0.5) * speed,
      r: Math.random() * sizeRange + 1,
    }));
    let id: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (connectLines) {
        for (let i = 0; i < particles.length; i += 1) {
          for (let j = i + 1; j < particles.length; j += 1) {
            const a = particles[i];
            const b = particles[j];
            const distance = Math.hypot(a.x - b.x, a.y - b.y);

            if (distance < 120) {
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.strokeStyle = color;
              ctx.globalAlpha = Math.max(0, 0.22 - distance / 600);
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        }
      }
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.6;
        ctx.fill();
      });
      id = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(id);
  }, [connectLines, count, color, speed, sizeRange]);
  return (
    <div
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{ position: 'relative', width: '100%', height: 200, overflow: 'hidden', ...u.style }}
      className={'proquelec-builder-node ' + u.className}
    >
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
};
ParticlesBlock.craft = {
  displayName: 'Particules',
  props: { count: 30, color: '#2563eb', speed: 1, sizeRange: 3, connectLines: false },
  related: { settings: AutoSettingsPanel },
};

// ── TableOfContentsBlock ──
export const TableOfContentsBlock = (props: any) => {
  const {
    title = 'Table des matières',
    maxLevel = 3,
    numbered = true,
    sticky = false,
    containerBg = '#f8fafc',
    titleColor = '#0f172a',
    linkColor = '#2563eb',
  } = props;
  const {
    connectors: { connect, drag },
  } = useNode();
  const u = getUniversalStyles(props);
  const [headings, setHeadings] = useState<{ level: number; text: string; id: string }[]>([]);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;

    // Scan the canvas for heading elements (h1-h6)
    const timeout = setTimeout(() => {
      const allHeadings: { level: number; text: string; id: string }[] = [];
      const usedIds = new Set<string>();
      // In builder mode, scan inside the frame
      const frame = document.querySelector('.craftjs-renderer');
      const root = frame || document;
      root.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach((el, index) => {
        const level = parseInt(el.tagName[1]);
        if (level <= maxLevel) {
          const text = el.textContent || '';
          const generatedId = text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/\s+/g, '-')
            .replace(/[^a-z0-9-]/g, '');
          const baseId =
            el.id || (generatedId ? `heading-${generatedId}` : `heading-${index + 1}`);
          let id = baseId;
          let suffix = 2;
          while (usedIds.has(id)) {
            id = `${baseId}-${suffix}`;
            suffix += 1;
          }
          usedIds.add(id);
          if (!el.id) el.id = id;
          if (text) allHeadings.push({ level, text, id });
        }
      });
      setHeadings(allHeadings);
    }, 500);
    return () => clearTimeout(timeout);
  }, [maxLevel]);

  return (
    <nav
      ref={(r: any) => {
        if (r) connect(drag(r));
      }}
      style={{
        backgroundColor: containerBg,
        borderRadius: 8,
        padding: 16,
        position: sticky ? ('sticky' as any) : 'relative',
        top: sticky ? 20 : undefined,
        ...u.style,
      }}
      className={'proquelec-builder-node ' + u.className}
    >
      {title && (
        <h4
          style={{
            color: titleColor,
            fontSize: 14,
            fontWeight: 700,
            marginBottom: 12,
            marginTop: 0,
          }}
        >
          {title}
        </h4>
      )}
      {headings.length === 0 && (
        <p className="text-xs text-slate-400 italic">
          Ajoutez des titres (H1-H6) sur la page pour générer la table des matières.
        </p>
      )}
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {headings.map((h, i) => (
          <li key={h.id} style={{ paddingLeft: (h.level - 1) * 16, marginBottom: 4 }}>
            <a
              href={'#' + h.id}
              style={{
                color: linkColor,
                fontSize: 13,
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
              className="hover:underline"
            >
              {numbered && (
                <span style={{ fontSize: 10, color: '#94a3b8', fontWeight: 600, minWidth: 20 }}>
                  {i + 1}.
                </span>
              )}
              <span>{h.text}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};
const TableOfContentsSettings = () => {
  const {
    actions: { setProp },
    title,
    maxLevel,
    numbered,
    sticky,
    containerBg,
    titleColor,
    linkColor,
  } = useNode((n: any) => ({ ...n.data.props }));
  return (
    <div className="space-y-3">
      <Row>
        <Label label="Titre" />
        <Input
          value={title}
          onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Niveau max." />
        <Select
          value={maxLevel}
          onChange={(e: any) => setProp((p: any) => (p.maxLevel = parseInt(e.target.value)))}
          options={[
            { value: 2, label: 'H2' },
            { value: 3, label: 'H3' },
            { value: 4, label: 'H4' },
            { value: 6, label: 'Tous (H1-H6)' },
          ]}
        />
      </Row>
      <Row>
        <Label label="Numérotation" />
        <input
          type="checkbox"
          aria-label="Activer la numérotation"
          title="Numérotation"
          checked={numbered}
          onChange={(e: any) => setProp((p: any) => (p.numbered = e.target.checked))}
          className="rounded"
        />
      </Row>
      <Row>
        <Label label="Sticky" />
        <input
          type="checkbox"
          aria-label="Activer le mode sticky"
          title="Sticky"
          checked={sticky}
          onChange={(e: any) => setProp((p: any) => (p.sticky = e.target.checked))}
          className="rounded"
        />
      </Row>
      <Row>
        <Label label="Fond" />
        <Color
          value={containerBg}
          onChange={(e: any) => setProp((p: any) => (p.containerBg = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Couleur titre" />
        <Color
          value={titleColor}
          onChange={(e: any) => setProp((p: any) => (p.titleColor = e.target.value))}
        />
      </Row>
      <Row>
        <Label label="Couleur liens" />
        <Color
          value={linkColor}
          onChange={(e: any) => setProp((p: any) => (p.linkColor = e.target.value))}
        />
      </Row>
    </div>
  );
};
TableOfContentsBlock.craft = {
  displayName: 'Table des matières',
  props: {
    title: 'Table des matières',
    maxLevel: 3,
    numbered: true,
    sticky: false,
    containerBg: '#f8fafc',
    titleColor: '#0f172a',
    linkColor: '#2563eb',
  },
  related: { settings: TableOfContentsSettings },
};
