import { useMemo, useState } from 'react';
import { ArrowLeftRight, Copy, RotateCcw } from 'lucide-react';

type Unit = { label: string; symbol: string; factor: number };
type UnitGroup = { name: string; icon: string; baseUnit: string; units: Unit[] };

const UNIT_GROUPS: Record<string, UnitGroup> = {
  tension: {
    name: 'Tension', icon: '⚡', baseUnit: 'V',
    units: [
      { label: 'Millivolt', symbol: 'mV', factor: 0.001 },
      { label: 'Volt', symbol: 'V', factor: 1 },
      { label: 'Kilovolt', symbol: 'kV', factor: 1000 },
    ],
  },
  courant: {
    name: 'Courant', icon: '🔌', baseUnit: 'A',
    units: [
      { label: 'Microampère', symbol: 'µA', factor: 0.000001 },
      { label: 'Milliampère', symbol: 'mA', factor: 0.001 },
      { label: 'Ampère', symbol: 'A', factor: 1 },
      { label: 'Kiloampère', symbol: 'kA', factor: 1000 },
    ],
  },
  puissance: {
    name: 'Puissance', icon: '📈', baseUnit: 'W',
    units: [
      { label: 'Watt', symbol: 'W', factor: 1 },
      { label: 'Kilowatt', symbol: 'kW', factor: 1000 },
      { label: 'Mégawatt', symbol: 'MW', factor: 1000000 },
    ],
  },
  energie: {
    name: 'Énergie', icon: '🔋', baseUnit: 'Wh',
    units: [
      { label: 'Watt-heure', symbol: 'Wh', factor: 1 },
      { label: 'Kilowatt-heure', symbol: 'kWh', factor: 1000 },
      { label: 'Mégawatt-heure', symbol: 'MWh', factor: 1000000 },
    ],
  },
  impedance: {
    name: 'Impédance', icon: '〰️', baseUnit: 'Ω',
    units: [
      { label: 'Ohm', symbol: 'Ω', factor: 1 },
      { label: 'Kilo-ohm', symbol: 'kΩ', factor: 1000 },
      { label: 'Méga-ohm', symbol: 'MΩ', factor: 1000000 },
    ],
  },
  capacite: {
    name: 'Capacité', icon: '🧰', baseUnit: 'F',
    units: [
      { label: 'Picofarad', symbol: 'pF', factor: 1e-12 },
      { label: 'Nanofarad', symbol: 'nF', factor: 1e-9 },
      { label: 'Microfarad', symbol: 'µF', factor: 1e-6 },
      { label: 'Millifarad', symbol: 'mF', factor: 1e-3 },
      { label: 'Farad', symbol: 'F', factor: 1 },
    ],
  },
  frequence: {
    name: 'Fréquence', icon: '〽️', baseUnit: 'Hz',
    units: [
      { label: 'Hertz', symbol: 'Hz', factor: 1 },
      { label: 'Kilohertz', symbol: 'kHz', factor: 1000 },
      { label: 'Mégahertz', symbol: 'MHz', factor: 1000000 },
      { label: 'Gigahertz', symbol: 'GHz', factor: 1000000000 },
    ],
  },
};

const formatValue = (value: number) => {
  if (!Number.isFinite(value)) return '—';
  if (value !== 0 && (Math.abs(value) < 0.0001 || Math.abs(value) >= 1e9)) {
    return value.toExponential(5);
  }
  return new Intl.NumberFormat('fr-FR', { maximumSignificantDigits: 8 }).format(value);
};

export default function ElectricalUnitConverter() {
  const [activeGroup, setActiveGroup] = useState('tension');
  const [inputValue, setInputValue] = useState('');
  const [fromUnit, setFromUnit] = useState('V');
  const [copiedUnit, setCopiedUnit] = useState<string | null>(null);
  const group = UNIT_GROUPS[activeGroup];
  const numericValue = inputValue.trim() === '' ? null : Number(inputValue.replace(',', '.'));
  const results = useMemo(() => {
    if (numericValue === null || !Number.isFinite(numericValue)) return null;
    const source = group.units.find((unit) => unit.symbol === fromUnit) ?? group.units[0];
    const baseValue = numericValue * source.factor;
    return Object.fromEntries(group.units.map((unit) => [unit.symbol, baseValue / unit.factor]));
  }, [fromUnit, group, numericValue]);

  const selectGroup = (key: string) => {
    setActiveGroup(key);
    setInputValue('');
    setFromUnit(UNIT_GROUPS[key].units[0].symbol);
  };

  const copyValue = async (unit: string) => {
    if (!results) return;
    try {
      await navigator.clipboard.writeText(formatValue(results[unit]) + ' ' + unit);
      setCopiedUnit(unit);
      window.setTimeout(() => setCopiedUnit(null), 1400);
    } catch {
      setCopiedUnit(null);
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 border shadow-lg">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center text-xl">⇄</div>
        <div>
          <h3 className="text-xl font-semibold text-yellow-700">Convertisseur d’unités électriques</h3>
          <p className="text-sm text-gray-500">Saisissez une valeur : toutes les unités compatibles se mettent à jour.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6 pb-4 border-b">
        {Object.entries(UNIT_GROUPS).map(([key, item]) => (
          <button
            key={key}
            type="button"
            onClick={() => selectGroup(key)}
            className={activeGroup === key
              ? 'flex items-center gap-2 px-3 py-2 rounded-lg font-medium transition bg-yellow-600 text-white'
              : 'flex items-center gap-2 px-3 py-2 rounded-lg font-medium transition bg-gray-100 text-gray-700 hover:bg-gray-200'}
            aria-pressed={activeGroup === key}
          >
            <span aria-hidden="true">{item.icon}</span><span className="text-sm">{item.name}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end mb-6">
        <label className="block text-sm font-semibold text-gray-700">
          Valeur à convertir
          <input
            type="number"
            inputMode="decimal"
            step="any"
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            placeholder="Ex. 230"
            className="mt-2 w-full p-3 border border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:outline-none"
          />
        </label>
        <label className="block text-sm font-semibold text-gray-700">
          Unité d’entrée
          <select
            value={fromUnit}
            onChange={(event) => setFromUnit(event.target.value)}
            className="mt-2 block w-full md:min-w-44 p-3 border border-yellow-300 rounded-lg bg-white focus:ring-2 focus:ring-yellow-500 focus:outline-none"
          >
            {group.units.map((unit) => <option key={unit.symbol} value={unit.symbol}>{unit.label} ({unit.symbol})</option>)}
          </select>
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {group.units.map((unit) => (
          <div
            key={unit.symbol}
            className={unit.symbol === fromUnit
              ? 'rounded-lg border p-4 border-yellow-400 bg-yellow-50'
              : 'rounded-lg border p-4 border-gray-200 bg-gray-50'}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500">{unit.label}</p>
                <p className="font-semibold text-gray-800">{unit.symbol}</p>
              </div>
              <button
                type="button"
                onClick={() => copyValue(unit.symbol)}
                disabled={!results}
                className="p-2 rounded-md text-gray-500 hover:bg-white hover:text-yellow-700 disabled:opacity-40"
                aria-label={'Copier la conversion en ' + unit.symbol}
                title={copiedUnit === unit.symbol ? 'Copié' : 'Copier'}
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
            <output className="block break-all text-xl font-bold text-gray-900" aria-live="polite">
              {results ? formatValue(results[unit.symbol]) : '—'} <span className="text-sm font-medium">{unit.symbol}</span>
            </output>
            {unit.symbol === fromUnit && <p className="mt-1 text-xs text-yellow-700">Valeur saisie</p>}
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border-l-4 border-blue-400 bg-blue-50 p-4 text-sm text-blue-900">
        <p><ArrowLeftRight className="inline w-4 h-4 mr-2" />Base de conversion : {group.baseUnit}. Les résultats sont calculés en direct.</p>
        <button
          type="button"
          onClick={() => setInputValue('')}
          className="inline-flex items-center gap-2 rounded-md px-3 py-2 font-semibold hover:bg-blue-100"
        >
          <RotateCcw className="w-4 h-4" /> Réinitialiser
        </button>
      </div>
    </div>
  );
}
