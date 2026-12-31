import { useMemo, useState } from 'react';
import type { RequirementItem, ScopeDimensionKey } from '../types/brief.ts';

interface ScopeRadarProps {
  requirements: RequirementItem[];
  scopeSummary: string;
}

const DIMENSIONS: ScopeDimensionKey[] = [
  'Objective',
  'Audience',
  'Features',
  'Deliverables',
  'Timeline',
  'Technical',
  'Constraints',
  'Responsibilities',
];

interface DimensionStats {
  key: ScopeDimensionKey;
  confirmed: number;
  unclear: number;
  missing: number;
  total: number;
  status: 'Defined' | 'Partially defined' | 'Needs clarification' | 'Unstated';
}

function getStatus(confirmed: number, unclear: number, missing: number): DimensionStats['status'] {
  if (confirmed === 0 && unclear === 0 && missing === 0) return 'Unstated';
  if (confirmed > 0 && unclear === 0 && missing === 0) return 'Defined';
  if (confirmed > 0) return 'Partially defined';
  return 'Needs clarification';
}

export function ScopeRadar({ requirements, scopeSummary }: ScopeRadarProps) {
  const [selectedDim, setSelectedDim] = useState<ScopeDimensionKey | null>(null);

  const dimensionData = useMemo<DimensionStats[]>(() => {
    return DIMENSIONS.map((key) => {
      const subset = requirements.filter((r) => r.dimension === key);
      const confirmed = subset.filter((r) => r.classification === 'confirmed').length;
      const unclear = subset.filter((r) => r.classification === 'unclear').length;
      const missing = subset.filter((r) => r.classification === 'missing').length;
      return {
        key,
        confirmed,
        unclear,
        missing,
        total: subset.length,
        status: getStatus(confirmed, unclear, missing),
      };
    });
  }, [requirements]);

  const totalConfirmed = requirements.filter((r) => r.classification === 'confirmed').length;
  const totalUnclear = requirements.filter((r) => r.classification === 'unclear').length;
  const totalMissing = requirements.filter((r) => r.classification === 'missing').length;
  const grandTotal = Math.max(1, totalConfirmed + totalUnclear + totalMissing);

  const size = 400;
  const center = size / 2;
  const maxRadius = 132;
  const count = DIMENSIONS.length;

  const getPoint = (index: number, radius: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    return {
      x: center + Math.cos(angle) * radius,
      y: center + Math.sin(angle) * radius,
    };
  };

  const maxCountInAnyDim = Math.max(
    2,
    ...dimensionData.map((d) => Math.max(d.confirmed, d.unclear + d.missing))
  );

  const buildPolygonPath = (values: number[]) =>
    values
      .map((val, idx) => {
        const r =
          val === 0 ? 10 : Math.min(maxRadius, 22 + (val / maxCountInAnyDim) * (maxRadius - 22));
        const pt = getPoint(idx, r);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');

  const confirmedPoints = buildPolygonPath(dimensionData.map((d) => d.confirmed));
  const unresolvedPoints = buildPolygonPath(dimensionData.map((d) => d.unclear));
  const missingPoints = buildPolygonPath(dimensionData.map((d) => d.missing));

  const inspectedDimension = selectedDim
    ? dimensionData.find((d) => d.key === selectedDim)
    : null;
  const inspectedItems = selectedDim
    ? requirements.filter((r) => r.dimension === selectedDim)
    : [];

  return (
    <div className="space-y-6 animate-reveal">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-medium text-navy dark:text-ivory">
            Scope Radar
          </h2>
          <p className="mt-1 text-sm text-navy/70 dark:text-ivory/70">
            Visual balance of confirmed, unclear, and missing requirements across all
            eight scoping dimensions.
          </p>
        </div>
        <span className="text-xs text-muted-grey dark:text-ivory/50">
          Item-count distribution · No synthetic percentages
        </span>
      </div>

      {/* Summary & Visual Scope Balance Bar */}
      <div className="rounded-xl border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-surface p-6 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-2">
            <p className="text-xs font-semibold text-muted-grey dark:text-ivory/55">
              Scope summary
            </p>
            <p className="text-[15px] leading-relaxed text-navy dark:text-ivory">
              {scopeSummary}
            </p>
          </div>
          <div className="lg:col-span-5 grid grid-cols-3 gap-3 border-t lg:border-t-0 lg:border-l border-navy/10 dark:border-ivory/10 pt-4 lg:pt-0 lg:pl-6">
            <div className="p-3 rounded-lg bg-lime-accent/25 dark:bg-lime-accent/10">
              <p className="text-[11px] font-medium text-navy/70 dark:text-lime-accent">
                Confirmed
              </p>
              <p className="mt-1 font-display text-2xl font-medium tabular-nums text-navy dark:text-ivory">
                {totalConfirmed}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-lavender/45 dark:bg-lavender/12">
              <p className="text-[11px] font-medium text-[#493A91] dark:text-lavender">
                Unclear
              </p>
              <p className="mt-1 font-display text-2xl font-medium tabular-nums text-navy dark:text-ivory">
                {totalUnclear}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-coral/18 dark:bg-coral/12">
              <p className="text-[11px] font-medium text-[#A5321C] dark:text-coral">
                Missing
              </p>
              <p className="mt-1 font-display text-2xl font-medium tabular-nums text-navy dark:text-ivory">
                {totalMissing}
              </p>
            </div>
          </div>
        </div>

        {/* Full-width Proportional Scope Composition Bar */}
        <div className="space-y-2 pt-2 border-t border-navy/8 dark:border-ivory/8">
          <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-ivory-deep dark:bg-charcoal">
            {totalConfirmed > 0 && (
              <div
                className="h-full bg-[#92C232] dark:bg-lime-accent transition-all duration-300"
                style={{ width: `${(totalConfirmed / grandTotal) * 100}%` }}
                title={`${totalConfirmed} confirmed`}
              />
            )}
            {totalUnclear > 0 && (
              <div
                className="h-full bg-[#9A8BE2] dark:bg-lavender transition-all duration-300"
                style={{ width: `${(totalUnclear / grandTotal) * 100}%` }}
                title={`${totalUnclear} unclear`}
              />
            )}
            {totalMissing > 0 && (
              <div
                className="h-full bg-coral transition-all duration-300"
                style={{ width: `${(totalMissing / grandTotal) * 100}%` }}
                title={`${totalMissing} missing`}
              />
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-grey dark:text-ivory/50">
            <span className="tabular-nums">
              {totalConfirmed + totalUnclear + totalMissing} total tracked items
            </span>
            <span>Click any axis or row below to inspect its requirements</span>
          </div>
        </div>
      </div>

      {/* Radar Visualization + Dimension Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 rounded-xl border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-surface p-6 flex flex-col items-center justify-between">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="w-full max-w-[380px] h-auto"
            role="img"
            aria-label="Scope radar comparing confirmed, unclear, and missing requirements across eight project dimensions"
          >
            {[0.33, 0.66, 1].map((fraction) => (
              <polygon
                key={fraction}
                points={DIMENSIONS.map((_, i) => {
                  const pt = getPoint(i, maxRadius * fraction);
                  return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
                }).join(' ')}
                fill="none"
                stroke="currentColor"
                className="text-navy/10 dark:text-ivory/12"
                strokeWidth="1"
              />
            ))}

            {DIMENSIONS.map((dim, idx) => {
              const outer = getPoint(idx, maxRadius);
              const isSelected = selectedDim === dim;
              return (
                <line
                  key={dim}
                  x1={center}
                  y1={center}
                  x2={outer.x}
                  y2={outer.y}
                  stroke="currentColor"
                  className={
                    isSelected
                      ? 'text-navy dark:text-lime-accent'
                      : 'text-navy/12 dark:text-ivory/12'
                  }
                  strokeWidth={isSelected ? 1.75 : 1}
                />
              );
            })}

            <polygon
              points={missingPoints}
              fill="rgba(255, 128, 102, 0.18)"
              stroke="#FF8066"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <polygon
              points={unresolvedPoints}
              fill="rgba(154, 139, 226, 0.24)"
              stroke="#8B7CE0"
              strokeWidth="1.5"
            />
            <polygon
              points={confirmedPoints}
              fill="rgba(199, 243, 107, 0.44)"
              stroke="#7AA81F"
              strokeWidth="2"
            />

            {dimensionData.map((dim, idx) => {
              const labelPt = getPoint(idx, maxRadius + 30);
              const isSelected = selectedDim === dim.key;
              return (
                <g
                  key={`label-${dim.key}`}
                  onClick={() => setSelectedDim(isSelected ? null : dim.key)}
                  className="cursor-pointer"
                >
                  <text
                    x={labelPt.x}
                    y={labelPt.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="11"
                    fontWeight={isSelected ? '700' : '500'}
                    className={
                      isSelected
                        ? 'fill-navy dark:fill-lime-accent'
                        : 'fill-navy/70 dark:fill-ivory/75'
                    }
                  >
                    {dim.key}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="mt-4 pt-4 border-t border-navy/10 dark:border-ivory/10 w-full flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-navy/75 dark:text-ivory/75">
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 bg-lime-accent/70 border border-[#7AA81F] rounded-[3px]" />
              Confirmed
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 bg-lavender/80 border border-[#8B7CE0] rounded-[3px]" />
              Unclear
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 bg-coral/25 border border-dashed border-coral rounded-[3px]" />
              Missing
            </span>
          </div>
        </div>

        {/* Dimension Ledger Table with Mini Bars */}
        <div className="lg:col-span-6 rounded-xl border border-navy/10 dark:border-ivory/10 bg-white dark:bg-charcoal-surface studio-surface overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 border-b border-navy/10 dark:border-ivory/10 bg-ivory/65 dark:bg-charcoal/55 grid grid-cols-12 text-xs font-semibold text-muted-grey dark:text-ivory/60">
            <span className="col-span-4">Dimension</span>
            <span className="col-span-5">Balance</span>
            <span className="col-span-3 text-right">C / U / M</span>
          </div>
          <div className="divide-y divide-navy/8 dark:divide-ivory/8 flex-1">
            {dimensionData.map((dim) => {
              const isSelected = selectedDim === dim.key;
              const dimTotal = Math.max(1, dim.total);
              return (
                <button
                  key={dim.key}
                  type="button"
                  onClick={() => setSelectedDim(isSelected ? null : dim.key)}
                  className={`w-full px-5 py-3.5 grid grid-cols-12 items-center gap-3 text-left text-sm transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-lime-accent/25 dark:bg-lime-accent/10'
                      : 'hover:bg-ivory/65 dark:hover:bg-charcoal/45'
                  }`}
                >
                  <div className="col-span-4 min-w-0">
                    <span className="block font-medium text-navy dark:text-ivory truncate">
                      {dim.key}
                    </span>
                    <span className="block text-[11px] text-muted-grey dark:text-ivory/50">
                      {dim.status}
                    </span>
                  </div>
                  <div className="col-span-5">
                    {dim.total === 0 ? (
                      <div className="h-1.5 w-full rounded-full bg-ivory-deep dark:bg-charcoal" />
                    ) : (
                      <div className="h-2 w-full rounded-full overflow-hidden flex bg-ivory-deep dark:bg-charcoal">
                        {dim.confirmed > 0 && (
                          <span
                            className="h-full bg-[#92C232] dark:bg-lime-accent"
                            style={{ width: `${(dim.confirmed / dimTotal) * 100}%` }}
                          />
                        )}
                        {dim.unclear > 0 && (
                          <span
                            className="h-full bg-[#9A8BE2] dark:bg-lavender"
                            style={{ width: `${(dim.unclear / dimTotal) * 100}%` }}
                          />
                        )}
                        {dim.missing > 0 && (
                          <span
                            className="h-full bg-coral"
                            style={{ width: `${(dim.missing / dimTotal) * 100}%` }}
                          />
                        )}
                      </div>
                    )}
                  </div>
                  <span className="col-span-3 text-right font-mono text-xs tabular-nums text-navy/75 dark:text-ivory/75">
                    {dim.confirmed} / {dim.unclear} / {dim.missing}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="px-5 py-3 border-t border-navy/10 dark:border-ivory/10 bg-ivory/45 dark:bg-charcoal/45 text-[11px] text-muted-grey dark:text-ivory/50">
            C = Confirmed · U = Unclear · M = Missing
          </div>
        </div>
      </div>

      {/* Selected Dimension Drawer */}
      {inspectedDimension && (
        <section className="rounded-xl border border-navy/12 dark:border-ivory/12 bg-white dark:bg-charcoal-surface studio-surface p-6 animate-reveal">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-navy/10 dark:border-ivory/10">
            <div>
              <h3 className="font-display text-xl font-medium text-navy dark:text-ivory">
                {inspectedDimension.key}
              </h3>
              <p className="text-xs text-muted-grey dark:text-ivory/55 mt-0.5">
                {inspectedDimension.status} · {inspectedItems.length}{' '}
                {inspectedItems.length === 1 ? 'item' : 'items'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedDim(null)}
              className="text-xs font-medium text-navy/70 dark:text-ivory/70 hover:underline underline-offset-4 cursor-pointer"
            >
              Close
            </button>
          </div>

          {inspectedItems.length === 0 ? (
            <p className="pt-5 text-sm text-navy/70 dark:text-ivory/70">
              No statements or gaps have been recorded under {inspectedDimension.key} yet.
            </p>
          ) : (
            <ul className="divide-y divide-navy/8 dark:divide-ivory/8 mt-2">
              {inspectedItems.map((item) => (
                <li key={item.id} className="py-4 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`px-2 py-0.5 rounded-[4px] font-medium ${
                        item.classification === 'confirmed'
                          ? 'bg-lime-accent/40 dark:bg-lime-accent/20 text-navy dark:text-lime-accent'
                          : item.classification === 'unclear'
                          ? 'bg-lavender/70 dark:bg-lavender/20 text-[#493A91] dark:text-lavender'
                          : 'bg-coral/20 text-[#A5321C] dark:text-coral'
                      }`}
                    >
                      {item.classification.charAt(0).toUpperCase() +
                        item.classification.slice(1)}
                    </span>
                    <span className="text-muted-grey dark:text-ivory/55">
                      {item.priority} priority
                    </span>
                  </div>
                  <p className="text-sm font-medium text-navy dark:text-ivory">
                    {item.description}
                  </p>
                  <p className="text-xs text-navy/70 dark:text-ivory/70">
                    Next step: {item.suggestedAction}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
