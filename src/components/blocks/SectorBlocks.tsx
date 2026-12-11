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
