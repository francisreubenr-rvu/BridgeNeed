import type { SocioeconomicMetric } from '@/types/database';

export type SeverityBand = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'NO_NEED';

interface ScoringWeights {
  poverty_index: number;
  literacy_rate: number;
  health_access: number;
  employment_rate: number;
  housing_quality: number;
  water_sanitation_access: number;
}

// Default ML weights (can be tuned based on impact data)
const DEFAULT_WEIGHTS: ScoringWeights = {
  poverty_index: 0.28,
  literacy_rate: 0.18,
  health_access: 0.23,
  employment_rate: 0.14,
  housing_quality: 0.09,
  water_sanitation_access: 0.08,
};

/**
 * Calculate ML severity score from socioeconomic metrics.
 * Normalizes all metrics to 0-1 scale, applies weighted sum.
 * Higher score = more severe need.
 */
export function calculateSeverityScore(
  metrics: SocioeconomicMetric,
  weights: Partial<ScoringWeights> = {}
): { score: number; reasoning: string } {
  const finalWeights = { ...DEFAULT_WEIGHTS, ...weights };

  // Normalize metrics to 0-1 inverse scale (lower is worse)
  const normalizedMetrics = {
    poverty_index: metrics.poverty_index, // Already 0-1
    literacy_gap: 1 - metrics.literacy_rate / 100,
    health_gap: 1 - metrics.health_access / 100,
    employment_gap: 1 - metrics.employment_rate / 100,
    housing_deficit: 1 - metrics.housing_quality / 100,
    water_sanitation_gap: 1 - metrics.water_sanitation_access / 100,
  };

  // Weighted sum
  const score =
    normalizedMetrics.poverty_index * finalWeights.poverty_index +
    normalizedMetrics.literacy_gap * finalWeights.literacy_rate +
    normalizedMetrics.health_gap * finalWeights.health_access +
    normalizedMetrics.employment_gap * finalWeights.employment_rate +
    normalizedMetrics.housing_deficit * finalWeights.housing_quality +
    normalizedMetrics.water_sanitation_gap * finalWeights.water_sanitation_access;

  // Generate reasoning based on top factors
  const factors = [
    { name: 'Poverty', value: normalizedMetrics.poverty_index },
    { name: 'Literacy gap', value: normalizedMetrics.literacy_gap },
    { name: 'Health access gap', value: normalizedMetrics.health_gap },
    { name: 'Employment gap', value: normalizedMetrics.employment_gap },
    { name: 'Housing deficit', value: normalizedMetrics.housing_deficit },
    { name: 'Water/Sanitation gap', value: normalizedMetrics.water_sanitation_gap },
  ]
    .sort((a, b) => b.value - a.value)
    .slice(0, 3);

  const reasoning = `Severity driven by: ${factors.map((f) => `${f.name} (${(f.value * 100).toFixed(1)}%)`).join(', ')}`;

  return { score: Math.min(1, Math.max(0, score)), reasoning };
}

/**
 * Convert numeric score to severity band.
 */
export function scoreToBand(score: number): SeverityBand {
  if (score >= 0.8) return 'CRITICAL';
  if (score >= 0.6) return 'HIGH';
  if (score >= 0.4) return 'MEDIUM';
  if (score >= 0.2) return 'LOW';
  return 'NO_NEED';
}

/**
 * Get band color for UI.
 */
export function getBandColor(band: SeverityBand): string {
  switch (band) {
    case 'CRITICAL':
      return 'bg-red-600';
    case 'HIGH':
      return 'bg-orange-600';
    case 'MEDIUM':
      return 'bg-yellow-600';
    case 'LOW':
      return 'bg-green-600';
    case 'NO_NEED':
      return 'bg-blue-600';
    default:
      return 'bg-gray-600';
  }
}

/**
 * Get band label.
 */
export function getBandLabel(band: SeverityBand): string {
  return band.replace('_', ' ');
}
