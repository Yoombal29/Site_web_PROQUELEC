/**
 * SectorBlocks.tsx
 * Blocs sectoriels PROQUELEC (électricité / conformité / formation) pour Craft.js.
 * Chaque bloc expose ses réglages via le panneau Inspecteur, comme les blocs existants.
 */
import { useNode, useEditor } from '@craftjs/core';
import { getUniversalStyles } from './universalStyles';
import { useBuilderUiStore } from '@/stores/builder-ui.store';
import {
  SettingsLabel,
  SettingsInput,
  SettingsTextarea,
  SettingsColor,
  SettingsRow,
} from './ProquelecBlocks';

// ─────────────────────────────────────────────
// 1. HERO ÉLECTRIQUE
// ─────────────────────────────────────────────
export const ElectricHeroBlock = (props: any) => {
  const {
    badge = 'Électricité certifiée NF C 15-100',
    headline = 'Votre électricien de confiance au Sénégal',
    subheadline = 'Installation, maintenance et dépannage électrique. Intervention rapide, travail soigné, garantie incluse.',
    ctaLabel = 'Demander un devis gratuit',
    ctaHref = '/contact',
    secondaryCtaLabel = 'Nos services',
    secondaryCtaHref = '#services',
    accentColor = '#2563eb',
    backgroundColor = '#ffffff',
    textColor = '#0f172a',
    stat1Value = '150+',
    stat1Label = 'installations réalisées',
    stat2Value = '15+',
    stat2Label = "ans d'expérience",
    stat3Value = '24/7',
    stat3Label = 'assistance urgence',
  } = props;

  const { id, connectors: { connect, drag } } = useNode();
  const isEnabled = useEditor((state) => state.options.enabled);
  const isLocked = useBuilderUiStore((state) => state.lockedNodes[id]);
  const isHidden = useBuilderUiStore((state) => state.hiddenNodes[id]);
  const universal = getUniversalStyles(props);

  if (isHidden && !isEnabled) return null;

  const stats = [
    { value: stat1Value, label: stat1Label },
    { value: stat2Value, label: stat2Label },
    { value: stat3Value, label: stat3Label },
  ];

  return (
    <section
      ref={(ref) => {
        if (ref) connect(isLocked ? ref : drag(ref));
      }}
      style={{ backgroundColor, color: textColor, ...universal.style }}
      className={`w-full py-20 px-6 proquelec-builder-node ${universal.className}`}
    >
      <div className="max-w-5xl mx-auto text-center">
        {badge && (
          <span
            className="inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-6"
            style={{ backgroundColor: `${accentColor}1a`, color: accentColor }}
          >
            {badge}
          </span>
        )}
        {headline && (
          <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight mb-5">
            {headline}
          </h1>
        )}
        {subheadline && (
          <p className="text-base md:text-xl opacity-75 max-w-2xl mx-auto mb-8 leading-relaxed">
            {subheadline}
          </p>
        )}
        <div className="flex flex-wrap gap-3 justify-center">
          {ctaLabel && (
            <a
              href={ctaHref || '#'}
              style={{ backgroundColor: accentColor }}
              className="inline-block px-7 py-3.5 text-white font-bold rounded-full shadow-lg transition-transform hover:scale-105"
            >
              {ctaLabel}
            </a>
          )}
          {secondaryCtaLabel && (
            <a
              href={secondaryCtaHref || '#'}
              className="inline-block px-7 py-3.5 font-bold rounded-full border-2 transition-colors"
              style={{ borderColor: accentColor, color: accentColor }}
            >
              {secondaryCtaLabel}
            </a>
          )}
        </div>

        <div className="mt-14 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
          {stats.map((s, i) => (
            <div key={i} className="rounded-xl bg-slate-50 border border-slate-100 p-5 text-center">
              <div className="text-3xl font-black mb-1" style={{ color: accentColor }}>
                {s.value}
              </div>
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const ElectricHeroSettings = () => {
  const {
    actions: { setProp },
    badge,
    headline,
    subheadline,
    ctaLabel,
    ctaHref,
    secondaryCtaLabel,
    secondaryCtaHref,
    accentColor,
    backgroundColor,
    textColor,
    stat1Value,
    stat1Label,
    stat2Value,
    stat2Label,
    stat3Value,
    stat3Label,
  } = useNode((n) => ({ ...n.data.props }));

  return (
    <div className="space-y-3">
      <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mt-2">
        Contenu
      </div>
      <SettingsRow>
        <SettingsLabel label="Badge" />
        <SettingsInput value={badge} onChange={(e: any) => setProp((p: any) => (p.badge = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Titre principal" />
        <SettingsInput value={headline} onChange={(e: any) => setProp((p: any) => (p.headline = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Sous-titre" />
        <SettingsTextarea rows={3} value={subheadline} onChange={(e: any) => setProp((p: any) => (p.subheadline = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Bouton principal — texte" />
        <SettingsInput value={ctaLabel} onChange={(e: any) => setProp((p: any) => (p.ctaLabel = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Bouton principal — lien" />
        <SettingsInput value={ctaHref} onChange={(e: any) => setProp((p: any) => (p.ctaHref = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Bouton secondaire — texte" />
        <SettingsInput value={secondaryCtaLabel} onChange={(e: any) => setProp((p: any) => (p.secondaryCtaLabel = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Bouton secondaire — lien" />
        <SettingsInput value={secondaryCtaHref} onChange={(e: any) => setProp((p: any) => (p.secondaryCtaHref = e.target.value))} />
      </SettingsRow>

      <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mt-3">
        Statistiques
      </div>
      {[
        ['stat1Value', stat1Value, 'stat1Label', stat1Label, 'Stat 1'],
        ['stat2Value', stat2Value, 'stat2Label', stat2Label, 'Stat 2'],
        ['stat3Value', stat3Value, 'stat3Label', stat3Label, 'Stat 3'],
      ].map(([vk, vval, lk, lval, label]) => (
        <div key={String(vk)} className="space-y-1">
          <SettingsLabel label={`${label} — valeur`} />
          <SettingsInput value={vval} onChange={(e: any) => setProp((p: any) => (p[vk as string] = e.target.value))} />
          <SettingsLabel label={`${label} — libellé`} />
          <SettingsInput value={lval} onChange={(e: any) => setProp((p: any) => (p[lk as string] = e.target.value))} />
        </div>
      ))}

      <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mt-3">
        Apparence
      </div>
      <SettingsRow>
        <SettingsLabel label="Couleur accent" />
        <SettingsColor value={accentColor} onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Fond" />
        <SettingsColor value={backgroundColor} onChange={(e: any) => setProp((p: any) => (p.backgroundColor = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Couleur texte" />
        <SettingsColor value={textColor} onChange={(e: any) => setProp((p: any) => (p.textColor = e.target.value))} />
      </SettingsRow>
    </div>
  );
};

ElectricHeroBlock.craft = {
  displayName: 'Hero Électrique',
  props: {
    badge: 'Électricité certifiée NF C 15-100',
    headline: 'Votre électricien de confiance au Sénégal',
    subheadline:
      'Installation, maintenance et dépannage électrique. Intervention rapide, travail soigné, garantie incluse.',
    ctaLabel: 'Demander un devis gratuit',
    ctaHref: '/contact',
    secondaryCtaLabel: 'Nos services',
    secondaryCtaHref: '#services',
    accentColor: '#2563eb',
    backgroundColor: '#ffffff',
    textColor: '#0f172a',
    stat1Value: '150+',
    stat1Label: 'installations réalisées',
    stat2Value: '15+',
    stat2Label: "ans d'expérience",
    stat3Value: '24/7',
    stat3Label: 'assistance urgence',
  },
  related: { settings: ElectricHeroSettings },
};

// ─────────────────────────────────────────────
// 2. SERVICES ÉLECTRIQUES (grille)
// ─────────────────────────────────────────────
export const ElectricServicesBlock = (props: any) => {
  const {
    title = 'Nos services électriques',
    subtitle = 'Une expertise complète pour vos installations, de l’étude à la mise en service.',
    service1Icon = '⚡',
    service1Title = 'Installation électrique',
    service1Text = 'Tableaux, câblage et mise aux normes NF C 15-100 pour logements et locaux professionnels.',
    service2Icon = '🔧',
    service2Title = 'Maintenance préventive',
    service2Text = 'Contrôles réguliers, thermographie et entretien pour garantir la sécurité de vos installations.',
    service3Icon = '🚨',
    service3Title = 'Dépannage urgent',
    service3Text = 'Intervention rapide 24/7 pour pannes, court-circuits et urgences électriques.',
    accentColor = '#2563eb',
    backgroundColor = '#f8fafc',
    cardBackground = '#ffffff',
  } = props;

  const { id, connectors: { connect, drag } } = useNode();
  const isEnabled = useEditor((state) => state.options.enabled);
  const isLocked = useBuilderUiStore((state) => state.lockedNodes[id]);
  const isHidden = useBuilderUiStore((state) => state.hiddenNodes[id]);
  const universal = getUniversalStyles(props);

  if (isHidden && !isEnabled) return null;

  const services = [
    { icon: service1Icon, title: service1Title, text: service1Text },
    { icon: service2Icon, title: service2Title, text: service2Text },
    { icon: service3Icon, title: service3Title, text: service3Text },
  ];

  return (
    <section
      ref={(ref) => {
        if (ref) connect(isLocked ? ref : drag(ref));
      }}
      style={{ backgroundColor, ...universal.style }}
      className={`w-full py-16 px-6 proquelec-builder-node ${universal.className}`}
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          {title && <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-3">{title}</h2>}
          {subtitle && <p className="text-slate-500 max-w-2xl mx-auto">{subtitle}</p>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {services.map((s, i) => (
            <div
              key={i}
              style={{ backgroundColor: cardBackground }}
              className="rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4"
                style={{ backgroundColor: `${accentColor}1a` }}
              >
                {s.icon}
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">{s.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const ElectricServicesSettings = () => {
  const {
    actions: { setProp },
    title,
    subtitle,
    service1Icon,
    service1Title,
    service1Text,
    service2Icon,
    service2Title,
    service2Text,
    service3Icon,
    service3Title,
    service3Text,
    accentColor,
    backgroundColor,
    cardBackground,
  } = useNode((n) => ({ ...n.data.props }));

  const services = [
    ['service1Icon', 'service1Title', 'service1Text', 'Service 1', service1Icon, service1Title, service1Text],
    ['service2Icon', 'service2Title', 'service2Text', 'Service 2', service2Icon, service2Title, service2Text],
    ['service3Icon', 'service3Title', 'service3Text', 'Service 3', service3Icon, service3Title, service3Text],
  ] as const;

  return (
    <div className="space-y-3">
      <SettingsRow>
        <SettingsLabel label="Titre" />
        <SettingsInput value={title} onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Sous-titre" />
        <SettingsTextarea rows={2} value={subtitle} onChange={(e: any) => setProp((p: any) => (p.subtitle = e.target.value))} />
      </SettingsRow>

      {services.map(([ik, tk, xk, label, iv, tv, xv]) => (
        <div key={ik} className="space-y-1 border-t border-slate-700/40 pt-2 mt-2">
          <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">{label}</div>
          <SettingsLabel label="Icône (emoji)" />
          <SettingsInput value={iv} onChange={(e: any) => setProp((p: any) => (p[ik] = e.target.value))} />
          <SettingsLabel label="Titre" />
          <SettingsInput value={tv} onChange={(e: any) => setProp((p: any) => (p[tk] = e.target.value))} />
          <SettingsLabel label="Description" />
          <SettingsTextarea value={xv} onChange={(e: any) => setProp((p: any) => (p[xk] = e.target.value))} />
        </div>
      ))}

      <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mt-3">Apparence</div>
      <SettingsRow>
        <SettingsLabel label="Couleur accent" />
        <SettingsColor value={accentColor} onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Fond section" />
        <SettingsColor value={backgroundColor} onChange={(e: any) => setProp((p: any) => (p.backgroundColor = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Fond cartes" />
        <SettingsColor value={cardBackground} onChange={(e: any) => setProp((p: any) => (p.cardBackground = e.target.value))} />
      </SettingsRow>
    </div>
  );
};

ElectricServicesBlock.craft = {
  displayName: 'Services Électriques',
  props: {
    title: 'Nos services électriques',
    subtitle:
      'Une expertise complète pour vos installations, de l’étude à la mise en service.',
    service1Icon: '⚡',
    service1Title: 'Installation électrique',
    service1Text:
      'Tableaux, câblage et mise aux normes NF C 15-100 pour logements et locaux professionnels.',
    service2Icon: '🔧',
    service2Title: 'Maintenance préventive',
    service2Text:
      'Contrôles réguliers, thermographie et entretien pour garantir la sécurité de vos installations.',
    service3Icon: '🚨',
    service3Title: 'Dépannage urgent',
    service3Text: 'Intervention rapide 24/7 pour pannes, court-circuits et urgences électriques.',
    accentColor: '#2563eb',
    backgroundColor: '#f8fafc',
    cardBackground: '#ffffff',
  },
  related: { settings: ElectricServicesSettings },
};

// ─────────────────────────────────────────────
// 3. BANDEAU CONTACT / DEVIS
// ─────────────────────────────────────────────
export const ElectricContactBlock = (props: any) => {
  const {
    title = 'Un projet électrique ? Parlons-en.',
    subtitle = 'Devis gratuit sous 24h. Nos techniciens interviennent à Dakar et dans tout le Sénégal.',
    phone = '+221 33 000 00 00',
    email = 'contact@proquelec.sn',
    address = 'Dakar, Sénégal',
    ctaLabel = 'Nous contacter',
    ctaHref = '/contact',
    accentColor = '#f59e0b',
    backgroundColor = '#0f172a',
    textColor = '#ffffff',
  } = props;

  const { id, connectors: { connect, drag } } = useNode();
  const isEnabled = useEditor((state) => state.options.enabled);
  const isLocked = useBuilderUiStore((state) => state.lockedNodes[id]);
  const isHidden = useBuilderUiStore((state) => state.hiddenNodes[id]);
  const universal = getUniversalStyles(props);

  if (isHidden && !isEnabled) return null;

  return (
    <section
      ref={(ref) => {
        if (ref) connect(isLocked ? ref : drag(ref));
      }}
      style={{ backgroundColor, color: textColor, ...universal.style }}
      className={`w-full py-14 px-6 proquelec-builder-node ${universal.className}`}
    >
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="text-center md:text-left">
          {title && <h2 className="text-2xl md:text-3xl font-black mb-2">{title}</h2>}
          {subtitle && <p className="opacity-75 max-w-xl">{subtitle}</p>}
          <div className="flex flex-wrap justify-center md:justify-start gap-5 mt-5 text-sm opacity-90">
            {phone && <span>📞 {phone}</span>}
            {email && <span>✉️ {email}</span>}
            {address && <span>📍 {address}</span>}
          </div>
        </div>
        {ctaLabel && (
          <a
            href={ctaHref || '#'}
            style={{ backgroundColor: accentColor }}
            className="shrink-0 inline-block px-8 py-4 text-white font-bold rounded-full shadow-lg transition-transform hover:scale-105"
          >
            {ctaLabel}
          </a>
        )}
      </div>
    </section>
  );
};

const ElectricContactSettings = () => {
  const {
    actions: { setProp },
    title,
    subtitle,
    phone,
    email,
    address,
    ctaLabel,
    ctaHref,
    accentColor,
    backgroundColor,
    textColor,
  } = useNode((n) => ({ ...n.data.props }));

  return (
    <div className="space-y-3">
      <SettingsRow>
        <SettingsLabel label="Titre" />
        <SettingsInput value={title} onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Sous-titre" />
        <SettingsTextarea rows={2} value={subtitle} onChange={(e: any) => setProp((p: any) => (p.subtitle = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Téléphone" />
        <SettingsInput value={phone} onChange={(e: any) => setProp((p: any) => (p.phone = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Email" />
        <SettingsInput value={email} onChange={(e: any) => setProp((p: any) => (p.email = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Adresse" />
        <SettingsInput value={address} onChange={(e: any) => setProp((p: any) => (p.address = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Bouton — texte" />
        <SettingsInput value={ctaLabel} onChange={(e: any) => setProp((p: any) => (p.ctaLabel = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Bouton — lien" />
        <SettingsInput value={ctaHref} onChange={(e: any) => setProp((p: any) => (p.ctaHref = e.target.value))} />
      </SettingsRow>

      <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mt-3">Apparence</div>
      <SettingsRow>
        <SettingsLabel label="Couleur accent" />
        <SettingsColor value={accentColor} onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Fond" />
        <SettingsColor value={backgroundColor} onChange={(e: any) => setProp((p: any) => (p.backgroundColor = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Couleur texte" />
        <SettingsColor value={textColor} onChange={(e: any) => setProp((p: any) => (p.textColor = e.target.value))} />
      </SettingsRow>
    </div>
  );
};

ElectricContactBlock.craft = {
  displayName: 'Contact / Devis',
  props: {
    title: 'Un projet électrique ? Parlons-en.',
    subtitle:
      'Devis gratuit sous 24h. Nos techniciens interviennent à Dakar et dans tout le Sénégal.',
    phone: '+221 33 000 00 00',
    email: 'contact@proquelec.sn',
    address: 'Dakar, Sénégal',
    ctaLabel: 'Nous contacter',
    ctaHref: '/contact',
    accentColor: '#f59e0b',
    backgroundColor: '#0f172a',
    textColor: '#ffffff',
  },
  related: { settings: ElectricContactSettings },
};

// ─────────────────────────────────────────────
// 4. CONFORMITÉ NF C 15-100
// ─────────────────────────────────────────────
export const ElectricComplianceBlock = (props: any) => {
  const {
    title = 'Conformité & certifications',
    subtitle = 'Des installations contrôlées et conformes à la norme NF C 15-100.',
    item1Title = 'Norme NF C 15-100',
    item1Text = 'Installations vérifiées et mises en conformité par nos techniciens habilités.',
    item2Title = 'Attestation de conformité',
    item2Text = 'Document officiel remis après contrôle, exigible par votre assurance.',
    item3Title = 'Habilitations électriques',
    item3Text = 'Personnel qualifié B1V, BR, BC et travaux sous tension selon les chantiers.',
    item4Title = 'Rapport de contrôle',
    item4Text = 'Rapport détaillé avec mesures, schémas et recommandations personnalisées.',
    accentColor = '#059669',
    backgroundColor = '#ffffff',
    cardBackground = '#f0fdf4',
  } = props;

  const { id, connectors: { connect, drag } } = useNode();
  const isEnabled = useEditor((state) => state.options.enabled);
  const isLocked = useBuilderUiStore((state) => state.lockedNodes[id]);
  const isHidden = useBuilderUiStore((state) => state.hiddenNodes[id]);
  const universal = getUniversalStyles(props);

  if (isHidden && !isEnabled) return null;

  const items = [
    { title: item1Title, text: item1Text },
    { title: item2Title, text: item2Text },
    { title: item3Title, text: item3Text },
    { title: item4Title, text: item4Text },
  ];

  return (
    <section
      ref={(ref) => {
        if (ref) connect(isLocked ? ref : drag(ref));
      }}
      style={{ backgroundColor, ...universal.style }}
      className={`w-full py-16 px-6 proquelec-builder-node ${universal.className}`}
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          {title && <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-3">{title}</h2>}
          {subtitle && <p className="text-slate-500 max-w-2xl mx-auto">{subtitle}</p>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((item, i) => (
            <div
              key={i}
              style={{ backgroundColor: cardBackground }}
              className="flex gap-4 rounded-2xl border border-slate-200 p-6"
            >
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white font-black"
                style={{ backgroundColor: accentColor }}
              >
                ✓
              </div>
              <div>
                <h3 className="font-bold text-slate-900 mb-1">{item.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const ElectricComplianceSettings = () => {
  const {
    actions: { setProp },
    title,
    subtitle,
    item1Title,
    item1Text,
    item2Title,
    item2Text,
    item3Title,
    item3Text,
    item4Title,
    item4Text,
    accentColor,
    backgroundColor,
    cardBackground,
  } = useNode((n) => ({ ...n.data.props }));

  return (
    <div className="space-y-3">
      <SettingsRow>
        <SettingsLabel label="Titre" />
        <SettingsInput value={title} onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Sous-titre" />
        <SettingsTextarea rows={2} value={subtitle} onChange={(e: any) => setProp((p: any) => (p.subtitle = e.target.value))} />
      </SettingsRow>

      {[
        ['item1Title', 'item1Text', item1Title, item1Text, 'Élément 1'],
        ['item2Title', 'item2Text', item2Title, item2Text, 'Élément 2'],
        ['item3Title', 'item3Text', item3Title, item3Text, 'Élément 3'],
        ['item4Title', 'item4Text', item4Title, item4Text, 'Élément 4'],
      ].map(([tk, xk, tv, xv, label]) => (
        <div key={String(tk)} className="space-y-1 border-t border-slate-700/40 pt-2 mt-2">
          <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">{label}</div>
          <SettingsLabel label="Titre" />
          <SettingsInput value={tv} onChange={(e: any) => setProp((p: any) => (p[tk as string] = e.target.value))} />
          <SettingsLabel label="Description" />
          <SettingsTextarea value={xv} onChange={(e: any) => setProp((p: any) => (p[xk as string] = e.target.value))} />
        </div>
      ))}

      <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mt-3">Apparence</div>
      <SettingsRow>
        <SettingsLabel label="Couleur accent" />
        <SettingsColor value={accentColor} onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Fond section" />
        <SettingsColor value={backgroundColor} onChange={(e: any) => setProp((p: any) => (p.backgroundColor = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Fond cartes" />
        <SettingsColor value={cardBackground} onChange={(e: any) => setProp((p: any) => (p.cardBackground = e.target.value))} />
      </SettingsRow>
    </div>
  );
};

ElectricComplianceBlock.craft = {
  displayName: 'Conformité NF C 15-100',
  props: {
    title: 'Conformité & certifications',
    subtitle: 'Des installations contrôlées et conformes à la norme NF C 15-100.',
    item1Title: 'Norme NF C 15-100',
    item1Text: 'Installations vérifiées et mises en conformité par nos techniciens habilités.',
    item2Title: 'Attestation de conformité',
    item2Text: 'Document officiel remis après contrôle, exigible par votre assurance.',
    item3Title: 'Habilitations électriques',
    item3Text: 'Personnel qualifié B1V, BR, BC et travaux sous tension selon les chantiers.',
    item4Title: 'Rapport de contrôle',
    item4Text: 'Rapport détaillé avec mesures, schémas et recommandations personnalisées.',
    accentColor: '#059669',
    backgroundColor: '#ffffff',
    cardBackground: '#f0fdf4',
  },
  related: { settings: ElectricComplianceSettings },
};

// ─────────────────────────────────────────────
// 5. RÉALISATIONS / PROJETS
// ─────────────────────────────────────────────
export const ElectricProjectsBlock = (props: any) => {
  const {
    title = 'Nos réalisations',
    subtitle = 'Quelques chantiers récents réalisés par nos équipes.',
    project1Image = '',
    project1Title = 'Rénovation électrique complète',
    project1Category = 'Logement',
    project1Text = 'Mise aux normes et remplacement du tableau dans une villa de 250 m².',
    project2Image = '',
    project2Title = 'Tableau industriel',
    project2Category = 'Industrie',
    project2Text = 'Installation et raccordement d’un tableau de distribution pour un atelier.',
    project3Image = '',
    project3Title = 'Éclairage LED bureau',
    project3Category = 'Tertiaire',
    project3Text = 'Remplacement de l’éclairage par des luminaires LED basse consommation.',
    ctaLabel = 'Voir tous les projets',
    ctaHref = '/realisations',
    accentColor = '#2563eb',
    backgroundColor = '#ffffff',
  } = props;

  const { id, connectors: { connect, drag } } = useNode();
  const isEnabled = useEditor((state) => state.options.enabled);
  const isLocked = useBuilderUiStore((state) => state.lockedNodes[id]);
  const isHidden = useBuilderUiStore((state) => state.hiddenNodes[id]);
  const universal = getUniversalStyles(props);

  if (isHidden && !isEnabled) return null;

  const projects = [
    { image: project1Image, title: project1Title, category: project1Category, text: project1Text },
    { image: project2Image, title: project2Title, category: project2Category, text: project2Text },
    { image: project3Image, title: project3Title, category: project3Category, text: project3Text },
  ];

  return (
    <section
      ref={(ref) => {
        if (ref) connect(isLocked ? ref : drag(ref));
      }}
      style={{ backgroundColor, ...universal.style }}
      className={`w-full py-16 px-6 proquelec-builder-node ${universal.className}`}
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          {title && <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-3">{title}</h2>}
          {subtitle && <p className="text-slate-500 max-w-2xl mx-auto">{subtitle}</p>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {projects.map((project, i) => (
            <article
              key={i}
              className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow"
            >
              {project.image ? (
                <img
                  src={project.image}
                  alt={project.title}
                  className="h-44 w-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div
                  className="h-44 w-full flex items-center justify-center text-5xl"
                  style={{ background: `linear-gradient(135deg, ${accentColor}, #0f172a)` }}
                >
                  ⚡
                </div>
              )}
              <div className="p-5">
                <span
                  className="inline-block text-[10px] font-bold uppercase tracking-wider mb-2"
                  style={{ color: accentColor }}
                >
                  {project.category}
                </span>
                <h3 className="font-bold text-slate-900 mb-2">{project.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{project.text}</p>
              </div>
            </article>
          ))}
        </div>
        {ctaLabel && (
          <div className="text-center mt-10">
            <a
              href={ctaHref || '#'}
              className="inline-block px-7 py-3 font-bold rounded-full text-white shadow-md transition-transform hover:scale-105"
              style={{ backgroundColor: accentColor }}
            >
              {ctaLabel}
            </a>
          </div>
        )}
      </div>
    </section>
  );
};

const ElectricProjectsSettings = () => {
  const {
    actions: { setProp },
    title,
    subtitle,
    project1Image,
    project1Title,
    project1Category,
    project1Text,
    project2Image,
    project2Title,
    project2Category,
    project2Text,
    project3Image,
    project3Title,
    project3Category,
    project3Text,
    ctaLabel,
    ctaHref,
    accentColor,
    backgroundColor,
  } = useNode((n) => ({ ...n.data.props }));

  return (
    <div className="space-y-3">
      <SettingsRow>
        <SettingsLabel label="Titre" />
        <SettingsInput value={title} onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Sous-titre" />
        <SettingsTextarea rows={2} value={subtitle} onChange={(e: any) => setProp((p: any) => (p.subtitle = e.target.value))} />
      </SettingsRow>

      {[
        ['project1Image', 'project1Title', 'project1Category', 'project1Text', project1Image, project1Title, project1Category, project1Text, 'Projet 1'],
        ['project2Image', 'project2Title', 'project2Category', 'project2Text', project2Image, project2Title, project2Category, project2Text, 'Projet 2'],
        ['project3Image', 'project3Title', 'project3Category', 'project3Text', project3Image, project3Title, project3Category, project3Text, 'Projet 3'],
      ].map(([ik, tk, ck, xk, iv, tv, cv, xv, label]) => (
        <div key={String(ik)} className="space-y-1 border-t border-slate-700/40 pt-2 mt-2">
          <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">{label}</div>
          <SettingsLabel label="Image (URL)" />
          <SettingsInput value={iv} onChange={(e: any) => setProp((p: any) => (p[ik as string] = e.target.value))} />
          <SettingsLabel label="Titre" />
          <SettingsInput value={tv} onChange={(e: any) => setProp((p: any) => (p[tk as string] = e.target.value))} />
          <SettingsLabel label="Catégorie" />
          <SettingsInput value={cv} onChange={(e: any) => setProp((p: any) => (p[ck as string] = e.target.value))} />
          <SettingsLabel label="Description" />
          <SettingsTextarea value={xv} onChange={(e: any) => setProp((p: any) => (p[xk as string] = e.target.value))} />
        </div>
      ))}

      <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mt-3">Bouton</div>
      <SettingsRow>
        <SettingsLabel label="Texte" />
        <SettingsInput value={ctaLabel} onChange={(e: any) => setProp((p: any) => (p.ctaLabel = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Lien" />
        <SettingsInput value={ctaHref} onChange={(e: any) => setProp((p: any) => (p.ctaHref = e.target.value))} />
      </SettingsRow>

      <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mt-3">Apparence</div>
      <SettingsRow>
        <SettingsLabel label="Couleur accent" />
        <SettingsColor value={accentColor} onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Fond" />
        <SettingsColor value={backgroundColor} onChange={(e: any) => setProp((p: any) => (p.backgroundColor = e.target.value))} />
      </SettingsRow>
    </div>
  );
};

ElectricProjectsBlock.craft = {
  displayName: 'Réalisations / Projets',
  props: {
    title: 'Nos réalisations',
    subtitle: 'Quelques chantiers récents réalisés par nos équipes.',
    project1Image: '',
    project1Title: 'Rénovation électrique complète',
    project1Category: 'Logement',
    project1Text: 'Mise aux normes et remplacement du tableau dans une villa de 250 m².',
    project2Image: '',
    project2Title: 'Tableau industriel',
    project2Category: 'Industrie',
    project2Text: 'Installation et raccordement d’un tableau de distribution pour un atelier.',
    project3Image: '',
    project3Title: 'Éclairage LED bureau',
    project3Category: 'Tertiaire',
    project3Text: 'Remplacement de l’éclairage par des luminaires LED basse consommation.',
    ctaLabel: 'Voir tous les projets',
    ctaHref: '/realisations',
    accentColor: '#2563eb',
    backgroundColor: '#ffffff',
  },
  related: { settings: ElectricProjectsSettings },
};

// ─────────────────────────────────────────────
// 6. TARIFS / FORFAITS
// ─────────────────────────────────────────────
export const ElectricPricingBlock = (props: any) => {
  const {
    title = 'Nos forfaits',
    subtitle = 'Des offres claires pour chaque besoin, sans surprise.',
    plan1Name = 'Intervention',
    plan1Price = '15 000',
    plan1Period = 'FCFA / intervention',
    plan1Features = 'Diagnostic sur place\nMain-d’œuvre incluse\nGarantie 3 mois',
    plan1CtaLabel = 'Demander',
    plan2Name = 'Maintenance annuelle',
    plan2Price = '120 000',
    plan2Period = 'FCFA / an',
    plan2Features = '2 visites de contrôle\nThermographie incluse\nPriorité d’intervention\nRapport annuel',
    plan2CtaLabel = 'Choisir ce forfait',
    plan3Name = 'Contrat entreprise',
    plan3Price = 'Sur devis',
    plan3Period = 'selon le site',
    plan3Features = 'Audit complet\nAstreinte 24/7\nInterventions illimitées\nInterlocuteur dédié',
    plan3CtaLabel = 'Nous contacter',
    ctaHref = '/contact',
    accentColor = '#2563eb',
    backgroundColor = '#f8fafc',
  } = props;

  const { id, connectors: { connect, drag } } = useNode();
  const isEnabled = useEditor((state) => state.options.enabled);
  const isLocked = useBuilderUiStore((state) => state.lockedNodes[id]);
  const isHidden = useBuilderUiStore((state) => state.hiddenNodes[id]);
  const universal = getUniversalStyles(props);

  if (isHidden && !isEnabled) return null;

  const plans = [
    { name: plan1Name, price: plan1Price, period: plan1Period, features: plan1Features, cta: plan1CtaLabel, highlighted: false },
    { name: plan2Name, price: plan2Price, period: plan2Period, features: plan2Features, cta: plan2CtaLabel, highlighted: true },
    { name: plan3Name, price: plan3Price, period: plan3Period, features: plan3Features, cta: plan3CtaLabel, highlighted: false },
  ];

  return (
    <section
      ref={(ref) => {
        if (ref) connect(isLocked ? ref : drag(ref));
      }}
      style={{ backgroundColor, ...universal.style }}
      className={`w-full py-16 px-6 proquelec-builder-node ${universal.className}`}
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          {title && <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-3">{title}</h2>}
          {subtitle && <p className="text-slate-500 max-w-2xl mx-auto">{subtitle}</p>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {plans.map((plan, i) => (
            <div
              key={i}
              className={`rounded-2xl border p-7 bg-white flex flex-col ${
                plan.highlighted ? 'border-transparent shadow-2xl md:-translate-y-2' : 'border-slate-200 shadow-sm'
              }`}
              style={plan.highlighted ? { borderColor: accentColor } : undefined}
            >
              {plan.highlighted && (
                <span
                  className="self-start mb-3 text-[10px] font-bold uppercase tracking-wider text-white px-2.5 py-1 rounded-full"
                  style={{ backgroundColor: accentColor }}
                >
                  Recommandé
                </span>
              )}
              <h3 className="text-lg font-bold text-slate-900 mb-1">{plan.name}</h3>
              <div className="mb-4">
                <span className="text-3xl font-black" style={{ color: accentColor }}>
                  {plan.price}
                </span>
                <span className="text-xs text-slate-500 ml-1">{plan.period}</span>
              </div>
              <ul className="space-y-2 mb-6 flex-1">
                {String(plan.features)
                  .split('\n')
                  .filter((f) => f.trim())
                  .map((feature, fi) => (
                    <li key={fi} className="flex items-start gap-2 text-sm text-slate-600">
                      <span style={{ color: accentColor }}>✓</span>
                      <span>{feature.trim()}</span>
                    </li>
                  ))}
              </ul>
              <a
                href={ctaHref || '#'}
                className="block text-center px-5 py-2.5 rounded-full font-bold transition-transform hover:scale-105"
                style={
                  plan.highlighted
                    ? { backgroundColor: accentColor, color: '#fff' }
                    : { border: `2px solid ${accentColor}`, color: accentColor }
                }
              >
                {plan.cta}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const ElectricPricingSettings = () => {
  const {
    actions: { setProp },
    title,
    subtitle,
    plan1Name,
    plan1Price,
    plan1Period,
    plan1Features,
    plan1CtaLabel,
    plan2Name,
    plan2Price,
    plan2Period,
    plan2Features,
    plan2CtaLabel,
    plan3Name,
    plan3Price,
    plan3Period,
    plan3Features,
    plan3CtaLabel,
    ctaHref,
    accentColor,
    backgroundColor,
  } = useNode((n) => ({ ...n.data.props }));

  return (
    <div className="space-y-3">
      <SettingsRow>
        <SettingsLabel label="Titre" />
        <SettingsInput value={title} onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Sous-titre" />
        <SettingsTextarea rows={2} value={subtitle} onChange={(e: any) => setProp((p: any) => (p.subtitle = e.target.value))} />
      </SettingsRow>

      {[
        ['plan1Name', 'plan1Price', 'plan1Period', 'plan1Features', 'plan1CtaLabel', plan1Name, plan1Price, plan1Period, plan1Features, plan1CtaLabel, 'Forfait 1'],
        ['plan2Name', 'plan2Price', 'plan2Period', 'plan2Features', 'plan2CtaLabel', plan2Name, plan2Price, plan2Period, plan2Features, plan2CtaLabel, 'Forfait 2 (mis en avant)'],
        ['plan3Name', 'plan3Price', 'plan3Period', 'plan3Features', 'plan3CtaLabel', plan3Name, plan3Price, plan3Period, plan3Features, plan3CtaLabel, 'Forfait 3'],
      ].map(([nk, pk, rk, fk, ck, nv, pv, rv, fv, cv, label]) => (
        <div key={String(nk)} className="space-y-1 border-t border-slate-700/40 pt-2 mt-2">
          <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">{label}</div>
          <SettingsLabel label="Nom" />
          <SettingsInput value={nv} onChange={(e: any) => setProp((p: any) => (p[nk as string] = e.target.value))} />
          <SettingsLabel label="Prix" />
          <SettingsInput value={pv} onChange={(e: any) => setProp((p: any) => (p[pk as string] = e.target.value))} />
          <SettingsLabel label="Période" />
          <SettingsInput value={rv} onChange={(e: any) => setProp((p: any) => (p[rk as string] = e.target.value))} />
          <SettingsLabel label="Prestations (une par ligne)" />
          <SettingsTextarea value={fv} onChange={(e: any) => setProp((p: any) => (p[fk as string] = e.target.value))} />
          <SettingsLabel label="Texte du bouton" />
          <SettingsInput value={cv} onChange={(e: any) => setProp((p: any) => (p[ck as string] = e.target.value))} />
        </div>
      ))}

      <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mt-3">Commun</div>
      <SettingsRow>
        <SettingsLabel label="Lien des boutons" />
        <SettingsInput value={ctaHref} onChange={(e: any) => setProp((p: any) => (p.ctaHref = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Couleur accent" />
        <SettingsColor value={accentColor} onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Fond" />
        <SettingsColor value={backgroundColor} onChange={(e: any) => setProp((p: any) => (p.backgroundColor = e.target.value))} />
      </SettingsRow>
    </div>
  );
};

ElectricPricingBlock.craft = {
  displayName: 'Tarifs / Forfaits',
  props: {
    title: 'Nos forfaits',
    subtitle: 'Des offres claires pour chaque besoin, sans surprise.',
    plan1Name: 'Intervention',
    plan1Price: '15 000',
    plan1Period: 'FCFA / intervention',
    plan1Features: 'Diagnostic sur place\nMain-d’œuvre incluse\nGarantie 3 mois',
    plan1CtaLabel: 'Demander',
    plan2Name: 'Maintenance annuelle',
    plan2Price: '120 000',
    plan2Period: 'FCFA / an',
    plan2Features:
      '2 visites de contrôle\nThermographie incluse\nPriorité d’intervention\nRapport annuel',
    plan2CtaLabel: 'Choisir ce forfait',
    plan3Name: 'Contrat entreprise',
    plan3Price: 'Sur devis',
    plan3Period: 'selon le site',
    plan3Features:
      'Audit complet\nAstreinte 24/7\nInterventions illimitées\nInterlocuteur dédié',
    plan3CtaLabel: 'Nous contacter',
    ctaHref: '/contact',
    accentColor: '#2563eb',
    backgroundColor: '#f8fafc',
  },
  related: { settings: ElectricPricingSettings },
};

// ─────────────────────────────────────────────
// 7. TÉMOIGNAGES CLIENTS
// ─────────────────────────────────────────────
export const ElectricTestimonialsBlock = (props: any) => {
  const {
    title = 'Ils nous font confiance',
    subtitle = 'La satisfaction de nos clients est notre meilleure référence.',
    testimonial1Name = 'Aminata Diallo',
    testimonial1Role = 'Particulier — Dakar',
    testimonial1Text = 'Intervention rapide et travail très propre. Le tableau est nickel et tout est aux normes.',
    testimonial1Rating = 5,
    testimonial2Name = 'Moussa Ndiaye',
    testimonial2Role = 'Gérant d’entreprise',
    testimonial2Text = 'Une équipe réactive et sérieuse. Notre atelier a pu reprendre l’activité le jour même.',
    testimonial2Rating = 5,
    testimonial3Name = 'Fatou Sow',
    testimonial3Role = 'Syndic de copropriété',
    testimonial3Text = 'Le rapport de contrôle était clair et complet. Nous avons enfin un suivi fiable.',
    testimonial3Rating = 4,
    accentColor = '#f59e0b',
    backgroundColor = '#ffffff',
    cardBackground = '#f8fafc',
  } = props;

  const { id, connectors: { connect, drag } } = useNode();
  const isEnabled = useEditor((state) => state.options.enabled);
  const isLocked = useBuilderUiStore((state) => state.lockedNodes[id]);
  const isHidden = useBuilderUiStore((state) => state.hiddenNodes[id]);
  const universal = getUniversalStyles(props);

  if (isHidden && !isEnabled) return null;

  const testimonials = [
    { name: testimonial1Name, role: testimonial1Role, text: testimonial1Text, rating: Number(testimonial1Rating) || 5 },
    { name: testimonial2Name, role: testimonial2Role, text: testimonial2Text, rating: Number(testimonial2Rating) || 5 },
    { name: testimonial3Name, role: testimonial3Role, text: testimonial3Text, rating: Number(testimonial3Rating) || 5 },
  ];

  return (
    <section
      ref={(ref) => {
        if (ref) connect(isLocked ? ref : drag(ref));
      }}
      style={{ backgroundColor, ...universal.style }}
      className={`w-full py-16 px-6 proquelec-builder-node ${universal.className}`}
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          {title && <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-3">{title}</h2>}
          {subtitle && <p className="text-slate-500 max-w-2xl mx-auto">{subtitle}</p>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <figure
              key={i}
              style={{ backgroundColor: cardBackground }}
              className="rounded-2xl border border-slate-200 p-6 flex flex-col"
            >
              <div className="flex gap-0.5 mb-3">
                {Array.from({ length: 5 }).map((_, si) => (
                  <span key={si} style={{ color: si < t.rating ? accentColor : '#cbd5e1' }} className="text-lg">
                    ★
                  </span>
                ))}
              </div>
              <blockquote className="text-sm text-slate-600 leading-relaxed italic flex-1 mb-5">
                « {t.text} »
              </blockquote>
              <figcaption className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                  style={{ backgroundColor: accentColor }}
                >
                  {t.name.charAt(0)}
                </div>
                <div>
                  <div className="font-semibold text-sm text-slate-900">{t.name}</div>
                  <div className="text-xs text-slate-500">{t.role}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};

const ElectricTestimonialsSettings = () => {
  const {
    actions: { setProp },
    title,
    subtitle,
    testimonial1Name,
    testimonial1Role,
    testimonial1Text,
    testimonial1Rating,
    testimonial2Name,
    testimonial2Role,
    testimonial2Text,
    testimonial2Rating,
    testimonial3Name,
    testimonial3Role,
    testimonial3Text,
    testimonial3Rating,
    accentColor,
    backgroundColor,
    cardBackground,
  } = useNode((n) => ({ ...n.data.props }));

  return (
    <div className="space-y-3">
      <SettingsRow>
        <SettingsLabel label="Titre" />
        <SettingsInput value={title} onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Sous-titre" />
        <SettingsTextarea rows={2} value={subtitle} onChange={(e: any) => setProp((p: any) => (p.subtitle = e.target.value))} />
      </SettingsRow>

      {[
        ['testimonial1Name', 'testimonial1Role', 'testimonial1Text', 'testimonial1Rating', testimonial1Name, testimonial1Role, testimonial1Text, testimonial1Rating, 'Témoignage 1'],
        ['testimonial2Name', 'testimonial2Role', 'testimonial2Text', 'testimonial2Rating', testimonial2Name, testimonial2Role, testimonial2Text, testimonial2Rating, 'Témoignage 2'],
        ['testimonial3Name', 'testimonial3Role', 'testimonial3Text', 'testimonial3Rating', testimonial3Name, testimonial3Role, testimonial3Text, testimonial3Rating, 'Témoignage 3'],
      ].map(([nk, rk, tk, gk, nv, rv, tv, gv, label]) => (
        <div key={String(nk)} className="space-y-1 border-t border-slate-700/40 pt-2 mt-2">
          <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">{label}</div>
          <SettingsLabel label="Nom" />
          <SettingsInput value={nv} onChange={(e: any) => setProp((p: any) => (p[nk as string] = e.target.value))} />
          <SettingsLabel label="Rôle / ville" />
          <SettingsInput value={rv} onChange={(e: any) => setProp((p: any) => (p[rk as string] = e.target.value))} />
          <SettingsLabel label="Témoignage" />
          <SettingsTextarea value={tv} onChange={(e: any) => setProp((p: any) => (p[tk as string] = e.target.value))} />
          <SettingsLabel label="Note (1 à 5)" />
          <SettingsInput
            type="number"
            min={1}
            max={5}
            value={gv}
            onChange={(e: any) => setProp((p: any) => (p[gk as string] = Number(e.target.value)))}
          />
        </div>
      ))}

      <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mt-3">Apparence</div>
      <SettingsRow>
        <SettingsLabel label="Couleur accent (étoiles)" />
        <SettingsColor value={accentColor} onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Fond section" />
        <SettingsColor value={backgroundColor} onChange={(e: any) => setProp((p: any) => (p.backgroundColor = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Fond cartes" />
        <SettingsColor value={cardBackground} onChange={(e: any) => setProp((p: any) => (p.cardBackground = e.target.value))} />
      </SettingsRow>
    </div>
  );
};

ElectricTestimonialsBlock.craft = {
  displayName: 'Témoignages Clients',
  props: {
    title: 'Ils nous font confiance',
    subtitle: 'La satisfaction de nos clients est notre meilleure référence.',
    testimonial1Name: 'Aminata Diallo',
    testimonial1Role: 'Particulier — Dakar',
    testimonial1Text:
      'Intervention rapide et travail très propre. Le tableau est nickel et tout est aux normes.',
    testimonial1Rating: 5,
    testimonial2Name: 'Moussa Ndiaye',
    testimonial2Role: 'Gérant d’entreprise',
    testimonial2Text:
      'Une équipe réactive et sérieuse. Notre atelier a pu reprendre l’activité le jour même.',
    testimonial2Rating: 5,
    testimonial3Name: 'Fatou Sow',
    testimonial3Role: 'Syndic de copropriété',
    testimonial3Text:
      'Le rapport de contrôle était clair et complet. Nous avons enfin un suivi fiable.',
    testimonial3Rating: 4,
    accentColor: '#f59e0b',
    backgroundColor: '#ffffff',
    cardBackground: '#f8fafc',
  },
  related: { settings: ElectricTestimonialsSettings },
};
