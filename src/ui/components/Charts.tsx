import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { fmt } from '../../i18n';

export interface ColumnItem {
  /** Full label shown in the tooltip ("mars 2024"). */
  label: string;
  value: number;
  /** Short axis label; most columns leave it empty. */
  tick?: string;
}

/** Rounds up to a clean axis maximum: 1, 2, 2.5, 5 × 10^n. */
export function niceCeil(n: number): number {
  if (n <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(n));
  const step = [1, 2, 2.5, 5, 10].find(s => s * pow >= n)!;
  return step * pow;
}

/**
 * Single-series column chart: thin columns (≤ 24px) on one baseline, 2px gaps,
 * only the peak labelled, a tooltip on hover and keyboard focus.
 */
export function ColumnChart(props: { items: ColumnItem[]; title: string; height?: number; unit: (n: number) => string }) {
  const { items } = props;
  const [active, setActive] = useState<number | null>(null);
  const top = niceCeil(Math.max(0, ...items.map(i => i.value)));
  const peak = items.reduce((best, it, i) => (it.value > items[best].value ? i : best), 0);
  const pct = (v: number) => (v / top) * 100;
  const tipLeft = active === null ? 0 : Math.min(90, Math.max(10, ((active + 0.5) / items.length) * 100));

  return (
    <figure class="chart" aria-label={props.title}>
      <div class="chart-plot" style={{ height: `${props.height ?? 150}px` }} onPointerLeave={() => setActive(null)}>
        {[1, 0.5, 0].map(f => (
          <div class="chart-grid" style={{ bottom: `${f * 100}%` }} key={f}>
            <span>{fmt(top * f)}</span>
          </div>
        ))}
        <div class="chart-cols">
          {items.map((it, i) => (
            <button
              type="button"
              class={`col${active === i ? ' on' : ''}`}
              key={it.label}
              aria-label={`${it.label} : ${props.unit(it.value)}`}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            >
              <i style={{ height: `${pct(it.value)}%` }} />
              {i === peak && it.value > 0 && <em style={{ bottom: `calc(${pct(it.value)}% + 4px)` }}>{fmt(it.value)}</em>}
            </button>
          ))}
        </div>
        {active !== null && (
          <div class="chart-tip" style={{ left: `${tipLeft}%` }} role="status">
            <b>{props.unit(items[active].value)}</b>
            <span>{items[active].label}</span>
          </div>
        )}
      </div>
      <div class="chart-x" aria-hidden="true">
        {items.map(it => <span key={it.label}>{it.tick ?? ''}</span>)}
      </div>
    </figure>
  );
}

export interface RankItem {
  key: string;
  label: ComponentChildren;
  sub?: ComponentChildren;
  value: number;
  action?: ComponentChildren;
}

/** Horizontal bars for a top-N list, value at the bar's tip. */
export function RankList({ items }: { items: RankItem[] }) {
  const max = Math.max(1, ...items.map(i => i.value));
  return (
    <div class="rank">
      {items.map(it => (
        <div class="rank-row" key={it.key}>
          <div class="rank-label">
            <span class="ellipsis priv">{it.label}</span>
            {it.sub && <span class="muted small ellipsis">{it.sub}</span>}
          </div>
          <div class="rank-bar">
            {/* Bar length leaves room for the value printed at its tip. */}
            <i style={{ width: `calc((100% - 64px) * ${it.value / max})` }} />
            <span>{fmt(it.value)}</span>
          </div>
          {it.action}
        </div>
      ))}
    </div>
  );
}
