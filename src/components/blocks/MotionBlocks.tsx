/**
 * MotionBlocks.tsx
 * Blocs animés avec Framer Motion : révélation au scroll, transitions douces
 * et respect de `prefers-reduced-motion`.
 */
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { useNode, useEditor } from '@craftjs/core';
import { getUniversalStyles } from './universalStyles';
import { SettingsLabel, SettingsInput, SettingsRow } from './ProquelecBlocks';

type MotionPreset =
  | 'fadeUp'
  | 'fadeDown'
  | 'fadeIn'
  | 'slideLeft'
  | 'slideRight'
  | 'zoom'
  | 'flip';

const VARIANTS: Record<MotionPreset, Variants> = {
  fadeUp: {
    hidden: { opacity: 0, y: 32 },
    visible: { opacity: 1, y: 0 },
  },
  fadeDown: {
    hidden: { opacity: 0, y: -32 },
    visible: { opacity: 1, y: 0 },
  },
  fadeIn: {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  },
  slideLeft: {
    hidden: { opacity: 0, x: 40 },
    visible: { opacity: 1, x: 0 },
  },
  slideRight: {
    hidden: { opacity: 0, x: -40 },
    visible: { opacity: 1, x: 0 },
  },
  zoom: {
    hidden: { opacity: 0, scale: 0.92 },
    visible: { opacity: 1, scale: 1 },
  },
  flip: {
    hidden: { opacity: 0, rotateX: 45 },
    visible: { opacity: 1, rotateX: 0 },
  },
};

export const MOTION_PRESET_OPTIONS: Array<{ value: MotionPreset; label: string }> = [
  { value: 'fadeUp', label: 'Apparition vers le haut' },
  { value: 'fadeDown', label: 'Apparition vers le bas' },
  { value: 'fadeIn', label: 'Fondu simple' },
  { value: 'slideLeft', label: 'Glisse depuis la droite' },
  { value: 'slideRight', label: 'Glisse depuis la gauche' },
  { value: 'zoom', label: 'Zoom doux' },
  { value: 'flip', label: 'Bascule 3D' },
];

export const MotionRevealBlock = (props: any) => {
  const {
    animation = 'fadeUp',
    delay = 0,
    duration = 0.6,
    once = true,
    amount = 0.2,
    backgroundColor = 'transparent',
    textColor = 'inherit',
    children,
  } = props;

  const {
    id,
    connectors: { connect, drag },
  } = useNode();
  const isEnabled = useEditor((state) => state.options.enabled);
  const reduceMotion = useReducedMotion();
  const universal = getUniversalStyles(props);

  const preset: MotionPreset = VARIANTS[animation as MotionPreset] ? animation : 'fadeUp';

  return (
    <motion.section
      ref={(ref) => {
        if (ref) connect(drag(ref as HTMLElement));
      }}
      data-motion-preset={preset}
      initial={reduceMotion ? false : 'hidden'}
      whileInView={reduceMotion ? undefined : 'visible'}
      animate={reduceMotion ? 'visible' : undefined}
      viewport={{ once: Boolean(once), amount: Math.min(Math.max(Number(amount) || 0.2, 0.05), 1) }}
      variants={VARIANTS[preset]}
      transition={{ duration: Math.max(0.1, Number(duration) || 0.6), delay: Number(delay) || 0 }}
      style={{ backgroundColor, color: textColor, ...universal.style }}
      className={`w-full proquelec-builder-node ${universal.className}`}
    >
      {children ?? (
        <div className="mx-auto max-w-3xl px-6 py-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider opacity-50">
            Conteneur animé
          </p>
          <p className="mt-1 text-sm opacity-70">
            {isEnabled
              ? 'Glissez des blocs ici : ils apparaîtront avec une animation au scroll.'
              : 'Contenu animé au défilement.'}
          </p>
        </div>
      )}
    </motion.section>
  );
};

const MotionRevealSettings = () => {
  const {
    actions: { setProp },
    animation,
    delay,
    duration,
    once,
    amount,
    backgroundColor,
  } = useNode((node) => ({
    animation: node.data.props.animation,
    delay: node.data.props.delay,
    duration: node.data.props.duration,
    once: node.data.props.once,
    amount: node.data.props.amount,
    backgroundColor: node.data.props.backgroundColor,
  }));

  return (
    <div className="space-y-3">
      <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">
        Animation au scroll
      </div>
      <SettingsRow>
        <SettingsLabel label="Preset" />
        <select
          value={animation}
          onChange={(e) => setProp((p: any) => (p.animation = e.target.value))}
          className="w-full bg-[#151521] border border-[#252538] rounded px-2 py-1.5 text-xs text-white"
        >
          {MOTION_PRESET_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </SettingsRow>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <SettingsLabel label="Durée (s)" />
          <SettingsInput
            type="number"
            step="0.1"
            min="0.1"
            value={duration}
            onChange={(e: any) => setProp((p: any) => (p.duration = Number(e.target.value) || 0.6))}
          />
        </div>
        <div className="space-y-1">
          <SettingsLabel label="Délai (s)" />
          <SettingsInput
            type="number"
            step="0.1"
            min="0"
            value={delay}
            onChange={(e: any) => setProp((p: any) => (p.delay = Number(e.target.value) || 0))}
          />
        </div>
      </div>
      <SettingsRow>
        <SettingsLabel label="Déclenchement (%)" />
        <SettingsInput
          type="number"
          step="0.05"
          min="0.05"
          max="1"
          value={amount}
          onChange={(e: any) =>
            setProp((p: any) => (p.amount = Math.min(1, Math.max(0.05, Number(e.target.value) || 0.2))))
          }
        />
      </SettingsRow>
      <label className="flex items-center gap-2 text-xs text-slate-300">
        <input
          type="checkbox"
          checked={Boolean(once)}
          onChange={(e) => setProp((p: any) => (p.once = e.target.checked))}
          className="accent-indigo-500"
        />
        Animer une seule fois
      </label>
      <SettingsRow>
        <SettingsLabel label="Fond" />
        <SettingsInput
          value={backgroundColor}
          onChange={(e: any) => setProp((p: any) => (p.backgroundColor = e.target.value))}
          placeholder="transparent"
        />
      </SettingsRow>
    </div>
  );
};

MotionRevealBlock.craft = {
  displayName: 'Révélation animée',
  props: {
    animation: 'fadeUp',
    delay: 0,
    duration: 0.6,
    once: true,
    amount: 0.2,
    backgroundColor: 'transparent',
    textColor: 'inherit',
  },
  related: { settings: MotionRevealSettings },
};
