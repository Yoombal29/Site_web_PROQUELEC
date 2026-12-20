import { describe, expect, it } from 'vitest';
import {
  getResistivity,
  getVoltageDropFactor,
  checkThermalCompliance,
  checkProtectionCoordination,
  getTrippingCurrent,
  isNormalizedSection,
  getVoltageDropLimit,
  LINEAR_REACTANCE,
  VOLTAGE_DROP_LIMITS
} from '../normativeConstants';

describe('constantes normatives NS 01-001', () => {
  it('utilise la résistivité de service de l’art. 525 (1,25 × ρ20)', () => {
    expect(getResistivity('copper', 30)).toBeCloseTo(0.023, 4);
    expect(getResistivity('aluminum', 40)).toBeCloseTo(0.037, 4);
    expect(getResistivity('copper', 20)).toBeCloseTo(0.023, 4);
  });

  it('applique le coefficient b de l’article 525', () => {
    expect(getVoltageDropFactor('single')).toBe(2);
    expect(getVoltageDropFactor('three')).toBe(1);
  });

  it('reproduit l’exemple normatif monophasé (10 mm², 50 m, 30 A, cosφ 0,8)', () => {
    const rho = getResistivity('copper');
    const sinPhi = 0.6;
    const u = 2 * (rho * 50 / 10 * 0.8 + LINEAR_REACTANCE * 50 * sinPhi) * 30;
    expect(u).toBeCloseTo(5.66, 1);
    expect(100 * u / 230).toBeCloseTo(2.46, 1);
  });

  it('vérifie la coordination de l’article 433', () => {
    expect(getTrippingCurrent(16, 'breakerB')).toBeCloseTo(23.2, 1);
    expect(checkProtectionCoordination(16, 16, 48.45, 'breakerB')).toBe(true);
    expect(checkProtectionCoordination(16, 16, 15, 'breakerB')).toBe(false);
    expect(checkProtectionCoordination(20, 16, 48.45, 'breakerB')).toBe(false);
  });

  it('applique les facteurs harmoniques des articles 523.5.2 et 524.2.2', () => {
    const base = checkThermalCompliance(16, 16, 'copper', 'B1', 30, 'PVC', 1);
    const harmoniques = checkThermalCompliance(16, 16, 'copper', 'B1', 30, 'PVC', 1, 20);
    const forte = checkThermalCompliance(16, 16, 'copper', 'B1', 30, 'PVC', 1, 40);
    expect(harmoniques.izCorrected).toBeCloseTo(base.izCorrected * 0.84, 2);
    expect(forte.designCurrent).toBeCloseTo(23.2, 1);
  });

  it('vérifie les courants admissibles corrigés', () => {
    const result = checkThermalCompliance(16, 16, 'copper', 'B1', 30, 'PVC', 1);
    expect(result.izCorrected).toBeCloseTo(57 * 0.85, 2);
    expect(result.isCompliant).toBe(true);
    expect(checkThermalCompliance(80, 16, 'copper', 'B1', 30, 'PVC', 1).isCompliant).toBe(false);
  });

  it('valide les sections normalisées', () => {
    expect(isNormalizedSection(16)).toBe(true);
    expect(isNormalizedSection(3)).toBe(false);
  });

  it('applique le tableau 52V et la majoration au-delà de 100 m', () => {
    expect(getVoltageDropLimit('A', 'lighting', 50)).toBe(VOLTAGE_DROP_LIMITS.A.lighting);
    expect(getVoltageDropLimit('B', 'other', 50)).toBe(VOLTAGE_DROP_LIMITS.B.other);
    expect(getVoltageDropLimit('A', 'lighting', 150)).toBeCloseTo(0.0325, 4);
    expect(getVoltageDropLimit('A', 'lighting', 500)).toBeCloseTo(0.035, 4);
  });
});
