/**
 * IntegrationBlocks.tsx
 * Blocs d'intégration tierce pour le builder Craft.js :
 * Google Maps, Calendly, Stripe et réseaux sociaux.
 *
 * Chaque bloc reste éditable dans l'inspecteur et respecte le mode aperçu.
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

const isSafeUrl = (value: string): boolean =>
  !value || /^(https?:|mailto:|tel:|\/|#)/i.test(value.trim());

// ─────────────────────────────────────────────
// 1. GOOGLE MAPS
// ─────────────────────────────────────────────
export const GoogleMapBlock = (props: any) => {
  const {
    address = 'Dakar, Sénégal',
    title = 'Nous trouver',
    height = 380,
    zoom = 14,
    accentColor = '#2563eb',
    backgroundColor = '#ffffff',
    textColor = '#0f172a',
  } = props;

  const {
    id,
    connectors: { connect, drag },
  } = useNode();
  const isEnabled = useEditor((state) => state.options.enabled);
  const isLocked = useBuilderUiStore((state) => state.lockedNodes[id]);
  const isHidden = useBuilderUiStore((state) => state.hiddenNodes[id]);
  const universal = getUniversalStyles(props);

  if (isHidden && !isEnabled) return null;

  const src = `https://www.google.com/maps?q=${encodeURIComponent(address)}&z=${zoom}&output=embed`;

  return (
    <section
      ref={(ref) => {
        if (ref) connect(isLocked ? ref : drag(ref));
      }}
      style={{ backgroundColor, color: textColor, ...universal.style }}
      className={`w-full py-10 px-6 proquelec-builder-node ${universal.className}`}
    >
      <div className="max-w-5xl mx-auto">
        {title && (
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <span style={{ color: accentColor }}>📍</span>
            {title}
          </h2>
        )}
        <iframe
          title={`Carte — ${address}`}
          src={src}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          style={{
            width: '100%',
            height: `${Math.max(180, Number(height) || 380)}px`,
            border: 0,
            borderRadius: 16,
            pointerEvents: isEnabled ? 'none' : 'auto',
          }}
        />
        {address && (
          <p className="mt-3 text-sm opacity-70 flex items-center gap-1.5">
            <span style={{ color: accentColor }}>●</span>
            {address}
          </p>
        )}
      </div>
    </section>
  );
};

const GoogleMapSettings = () => {
  const {
    actions: { setProp },
    address,
    title,
    height,
    zoom,
    accentColor,
    backgroundColor,
  } = useNode((node) => ({
    address: node.data.props.address,
    title: node.data.props.title,
    height: node.data.props.height,
    zoom: node.data.props.zoom,
    accentColor: node.data.props.accentColor,
    backgroundColor: node.data.props.backgroundColor,
  }));

  return (
    <div className="space-y-3">
      <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">Contenu</div>
      <SettingsRow>
        <SettingsLabel label="Titre" />
        <SettingsInput value={title} onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Adresse / lieu" />
        <SettingsInput value={address} onChange={(e: any) => setProp((p: any) => (p.address = e.target.value))} />
      </SettingsRow>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <SettingsLabel label="Hauteur (px)" />
          <SettingsInput
            type="number"
            value={height}
            onChange={(e: any) => setProp((p: any) => (p.height = Number(e.target.value) || 380))}
          />
        </div>
        <div className="space-y-1">
          <SettingsLabel label="Zoom" />
          <SettingsInput
            type="number"
            value={zoom}
            onChange={(e: any) => setProp((p: any) => (p.zoom = Math.min(21, Math.max(1, Number(e.target.value) || 14))))}
          />
        </div>
      </div>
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

GoogleMapBlock.craft = {
  displayName: 'Google Maps',
  props: {
    address: 'Dakar, Sénégal',
    title: 'Nous trouver',
    height: 380,
    zoom: 14,
    accentColor: '#2563eb',
    backgroundColor: '#ffffff',
    textColor: '#0f172a',
  },
  related: { settings: GoogleMapSettings },
};

// ─────────────────────────────────────────────
// 2. CALENDLY
// ─────────────────────────────────────────────
export const CalendlyBlock = (props: any) => {
  const {
    url = 'https://calendly.com/votre-equipe/30min',
    title = 'Prendre rendez-vous',
    subtitle = 'Choisissez un créneau qui vous convient.',
    height = 640,
    accentColor = '#2563eb',
    backgroundColor = '#ffffff',
    textColor = '#0f172a',
  } = props;

  const {
    id,
    connectors: { connect, drag },
  } = useNode();
  const isEnabled = useEditor((state) => state.options.enabled);
  const isLocked = useBuilderUiStore((state) => state.lockedNodes[id]);
  const isHidden = useBuilderUiStore((state) => state.hiddenNodes[id]);
  const universal = getUniversalStyles(props);

  if (isHidden && !isEnabled) return null;

  const safe = isSafeUrl(url);

  return (
    <section
      ref={(ref) => {
        if (ref) connect(isLocked ? ref : drag(ref));
      }}
      style={{ backgroundColor, color: textColor, ...universal.style }}
      className={`w-full py-12 px-6 proquelec-builder-node ${universal.className}`}
    >
      <div className="max-w-3xl mx-auto text-center">
        {title && <h2 className="text-2xl font-bold mb-2">{title}</h2>}
        {subtitle && <p className="text-sm opacity-70 mb-6">{subtitle}</p>}
        {safe ? (
          <iframe
            title={title || 'Calendly'}
            src={url}
            loading="lazy"
            style={{
              width: '100%',
              height: `${Math.max(320, Number(height) || 640)}px`,
              border: 0,
              borderRadius: 16,
              backgroundColor: '#fff',
              pointerEvents: isEnabled ? 'none' : 'auto',
            }}
          />
        ) : (
          <div
            className="rounded-2xl border-2 border-dashed p-10 text-sm"
            style={{ borderColor: accentColor }}
          >
            Lien Calendly invalide. Utilisez une URL https://…
          </div>
        )}
      </div>
    </section>
  );
};

const CalendlySettings = () => {
  const {
    actions: { setProp },
    url,
    title,
    subtitle,
    height,
    accentColor,
  } = useNode((node) => ({
    url: node.data.props.url,
    title: node.data.props.title,
    subtitle: node.data.props.subtitle,
    height: node.data.props.height,
    accentColor: node.data.props.accentColor,
  }));

  return (
    <div className="space-y-3">
      <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">Contenu</div>
      <SettingsRow>
        <SettingsLabel label="Titre" />
        <SettingsInput value={title} onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Sous-titre" />
        <SettingsTextarea rows={2} value={subtitle} onChange={(e: any) => setProp((p: any) => (p.subtitle = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="URL Calendly" />
        <SettingsInput value={url} onChange={(e: any) => setProp((p: any) => (p.url = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Hauteur (px)" />
        <SettingsInput
          type="number"
          value={height}
          onChange={(e: any) => setProp((p: any) => (p.height = Number(e.target.value) || 640))}
        />
      </SettingsRow>
      <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mt-3">Apparence</div>
      <SettingsRow>
        <SettingsLabel label="Couleur accent" />
        <SettingsColor value={accentColor} onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))} />
      </SettingsRow>
    </div>
  );
};

CalendlyBlock.craft = {
  displayName: 'Calendly',
  props: {
    url: 'https://calendly.com/votre-equipe/30min',
    title: 'Prendre rendez-vous',
    subtitle: 'Choisissez un créneau qui vous convient.',
    height: 640,
    accentColor: '#2563eb',
    backgroundColor: '#ffffff',
    textColor: '#0f172a',
  },
  related: { settings: CalendlySettings },
};

// ─────────────────────────────────────────────
// 3. STRIPE / PAIEMENT
// ─────────────────────────────────────────────
export const StripePaymentBlock = (props: any) => {
  const {
    title = 'Paiement sécurisé',
    description = 'Réglez en toute sécurité par carte bancaire.',
    price = '15 000 FCFA',
    buttonLabel = 'Payer maintenant',
    checkoutUrl = 'https://buy.stripe.com/votre-lien',
    accentColor = '#635bff',
    backgroundColor = '#ffffff',
    textColor = '#0f172a',
  } = props;

  const {
    id,
    connectors: { connect, drag },
  } = useNode();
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
      <div className="max-w-md mx-auto rounded-2xl border border-slate-200 shadow-xl p-8 text-center">
        <div
          className="w-14 h-14 mx-auto rounded-full flex items-center justify-center text-white text-2xl mb-4"
          style={{ backgroundColor: accentColor }}
        >
          🔒
        </div>
        {title && <h2 className="text-2xl font-bold mb-2">{title}</h2>}
        {description && <p className="text-sm opacity-70 mb-5">{description}</p>}
        {price && (
          <div className="text-4xl font-black mb-6" style={{ color: accentColor }}>
            {price}
          </div>
        )}
        <a
          href={isEnabled ? '#' : isSafeUrl(checkoutUrl) ? checkoutUrl : '#'}
          onClick={(event) => {
            if (isEnabled) event.preventDefault();
          }}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block w-full px-6 py-3.5 rounded-xl text-white font-bold transition-transform hover:scale-[1.02]"
          style={{ backgroundColor: accentColor }}
        >
          {buttonLabel}
        </a>
        <p className="mt-3 text-[11px] opacity-50">Paiement chiffré · Propulsé par Stripe</p>
      </div>
    </section>
  );
};

const StripePaymentSettings = () => {
  const {
    actions: { setProp },
    title,
    description,
    price,
    buttonLabel,
    checkoutUrl,
    accentColor,
  } = useNode((node) => ({
    title: node.data.props.title,
    description: node.data.props.description,
    price: node.data.props.price,
    buttonLabel: node.data.props.buttonLabel,
    checkoutUrl: node.data.props.checkoutUrl,
    accentColor: node.data.props.accentColor,
  }));

  return (
    <div className="space-y-3">
      <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">Contenu</div>
      <SettingsRow>
        <SettingsLabel label="Titre" />
        <SettingsInput value={title} onChange={(e: any) => setProp((p: any) => (p.title = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Description" />
        <SettingsTextarea rows={2} value={description} onChange={(e: any) => setProp((p: any) => (p.description = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Prix affiché" />
        <SettingsInput value={price} onChange={(e: any) => setProp((p: any) => (p.price = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Libellé du bouton" />
        <SettingsInput value={buttonLabel} onChange={(e: any) => setProp((p: any) => (p.buttonLabel = e.target.value))} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Lien Stripe Checkout" />
        <SettingsInput value={checkoutUrl} onChange={(e: any) => setProp((p: any) => (p.checkoutUrl = e.target.value))} />
      </SettingsRow>
      <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mt-3">Apparence</div>
      <SettingsRow>
        <SettingsLabel label="Couleur accent" />
        <SettingsColor value={accentColor} onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))} />
      </SettingsRow>
    </div>
  );
};

StripePaymentBlock.craft = {
  displayName: 'Paiement Stripe',
  props: {
    title: 'Paiement sécurisé',
    description: 'Réglez en toute sécurité par carte bancaire.',
    price: '15 000 FCFA',
    buttonLabel: 'Payer maintenant',
    checkoutUrl: 'https://buy.stripe.com/votre-lien',
    accentColor: '#635bff',
    backgroundColor: '#ffffff',
    textColor: '#0f172a',
  },
  related: { settings: StripePaymentSettings },
};

// ─────────────────────────────────────────────
// 4. RÉSEAUX SOCIAUX
// ─────────────────────────────────────────────
const SOCIAL_NETWORKS = [
  { key: 'facebook', label: 'Facebook', icon: 'f', color: '#1877f2' },
  { key: 'instagram', label: 'Instagram', icon: '◎', color: '#e4405f' },
  { key: 'linkedin', label: 'LinkedIn', icon: 'in', color: '#0a66c2' },
  { key: 'youtube', label: 'YouTube', icon: '▶', color: '#ff0000' },
  { key: 'whatsapp', label: 'WhatsApp', icon: '✆', color: '#25d366' },
  { key: 'tiktok', label: 'TikTok', icon: '♪', color: '#111827' },
] as const;

export const SocialLinksBlock = (props: any) => {
  const {
    title = 'Suivez-nous',
    subtitle = '',
    facebook = '',
    instagram = '',
    linkedin = '',
    youtube = '',
    whatsapp = '',
    tiktok = '',
    layout = 'row',
    accentColor = '#2563eb',
    backgroundColor = '#ffffff',
    textColor = '#0f172a',
  } = props;

  const {
    id,
    connectors: { connect, drag },
  } = useNode();
  const isEnabled = useEditor((state) => state.options.enabled);
  const isLocked = useBuilderUiStore((state) => state.lockedNodes[id]);
  const isHidden = useBuilderUiStore((state) => state.hiddenNodes[id]);
  const universal = getUniversalStyles(props);

  if (isHidden && !isEnabled) return null;

  const links = SOCIAL_NETWORKS.map((network) => ({
    ...network,
    url: String(props[network.key] || ''),
  })).filter((network) => network.url.trim().length > 0);

  return (
    <section
      ref={(ref) => {
        if (ref) connect(isLocked ? ref : drag(ref));
      }}
      style={{ backgroundColor, color: textColor, ...universal.style }}
      className={`w-full py-10 px-6 proquelec-builder-node ${universal.className}`}
    >
      <div className="max-w-3xl mx-auto text-center">
        {title && <h2 className="text-xl font-bold mb-2">{title}</h2>}
        {subtitle && <p className="text-sm opacity-70 mb-5">{subtitle}</p>}
        {links.length === 0 ? (
          <p className="text-sm opacity-50 italic">
            Ajoutez vos liens sociaux dans le panneau de réglages.
          </p>
        ) : (
          <div
            className={`flex flex-wrap gap-3 ${layout === 'column' ? 'flex-col items-stretch' : 'justify-center'}`}
          >
            {links.map((network) => (
              <a
                key={network.key}
                href={isEnabled ? '#' : isSafeUrl(network.url) ? network.url : '#'}
                onClick={(event) => {
                  if (isEnabled) event.preventDefault();
                }}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-full font-semibold text-white transition-transform hover:scale-105 ${
                  layout === 'column' ? 'w-full' : ''
                }`}
                style={{ backgroundColor: network.color || accentColor }}
              >
                <span className="text-sm font-black">{network.icon}</span>
                <span>{network.label}</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

const SocialLinksSettings = () => {
  const {
    actions: { setProp },
    title,
    subtitle,
    facebook,
    instagram,
    linkedin,
    youtube,
    whatsapp,
    tiktok,
    layout,
    accentColor,
  } = useNode((node) => ({
    title: node.data.props.title,
    subtitle: node.data.props.subtitle,
    facebook: node.data.props.facebook,
    instagram: node.data.props.instagram,
    linkedin: node.data.props.linkedin,
    youtube: node.data.props.youtube,
    whatsapp: node.data.props.whatsapp,
    tiktok: node.data.props.tiktok,
    layout: node.data.props.layout,
    accentColor: node.data.props.accentColor,
  }));

  const setKey = (key: string) => (e: any) => setProp((p: any) => (p[key] = e.target.value));

  return (
    <div className="space-y-3">
      <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">Contenu</div>
      <SettingsRow>
        <SettingsLabel label="Titre" />
        <SettingsInput value={title} onChange={setKey('title')} />
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Sous-titre" />
        <SettingsInput value={subtitle} onChange={setKey('subtitle')} />
      </SettingsRow>
      <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider mt-2">Liens</div>
      {SOCIAL_NETWORKS.map((network) => (
        <SettingsRow key={network.key}>
          <SettingsLabel label={network.label} />
          <SettingsInput value={String(propsValue(network.key))} onChange={setKey(network.key)} placeholder="https://…" />
        </SettingsRow>
      ))}

      <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mt-3">Apparence</div>
      <SettingsRow>
        <SettingsLabel label="Disposition" />
        <select
          className="w-full bg-[#151521] border border-[#252538] rounded px-2 py-1.5 text-xs text-white"
          value={layout}
          onChange={(e) => setProp((p: any) => (p.layout = e.target.value))}
        >
          <option value="row">Horizontal</option>
          <option value="column">Vertical</option>
        </select>
      </SettingsRow>
      <SettingsRow>
        <SettingsLabel label="Couleur accent" />
        <SettingsColor value={accentColor} onChange={(e: any) => setProp((p: any) => (p.accentColor = e.target.value))} />
      </SettingsRow>
    </div>
  );

  function propsValue(key: string) {
    const map: Record<string, string> = { facebook, instagram, linkedin, youtube, whatsapp, tiktok };
    return map[key] || '';
  }
};

SocialLinksBlock.craft = {
  displayName: 'Réseaux sociaux',
  props: {
    title: 'Suivez-nous',
    subtitle: '',
    facebook: '',
    instagram: '',
    linkedin: '',
    youtube: '',
    whatsapp: '',
    tiktok: '',
    layout: 'row',
    accentColor: '#2563eb',
    backgroundColor: '#ffffff',
    textColor: '#0f172a',
  },
  related: { settings: SocialLinksSettings },
};
