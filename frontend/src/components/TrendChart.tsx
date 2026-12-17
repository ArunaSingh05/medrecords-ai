import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { fmtDate, status, type LabSeries, type Source } from './data'
import { StatusBadge } from './ui'

const niceStep = (x: number) => {
  const p = 10 ** Math.floor(Math.log10(x))
  const f = x / p
  return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p
}
const fmt = (n: number) => String(Number(n.toFixed(2)))

/** Single-series lab trend with the lab's reference range as a band. `compact` = sparkline. */
export function TrendChart({
  series,
  height = 260,
  compact = false,
  onOpen,
}: {
  series: LabSeries
  height?: number
  compact?: boolean
  onOpen?: (s: Source) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(0)
  const [hover, setHover] = useState<number | null>(null)

  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(ref.current!)
    return () => ro.disconnect()
  }, [])

  const pad = compact ? { l: 4, r: 6, t: 6, b: 6 } : { l: 44, r: 64, t: 16, b: 30 }
  const { points, range, unit } = series
  const vals = points.map((p) => p.value)
  // Sparklines scale to the values so the trend reads; full charts include the reference range.
  let min = compact ? Math.min(...vals) : Math.min(...vals, range[0])
  let max = compact ? Math.max(...vals) : Math.max(...vals, range[1])
  const span = max - min || 1
  min = Math.max(0, min - span * 0.12)
  max += span * 0.12

  const times = points.map((p) => +new Date(p.date))
  const t0 = Math.min(...times)
  const t1 = Math.max(...times)
  const iw = Math.max(0, w - pad.l - pad.r)
  const ih = height - pad.t - pad.b
  const x = (t: number) => pad.l + (t1 === t0 ? iw / 2 : ((t - t0) / (t1 - t0)) * iw)
  const y = (v: number) => pad.t + (1 - (v - min) / (max - min)) * ih

  const xy = points.map((p, i) => [x(times[i]), y(p.value)] as const)
  const line = xy.map(([a, b], i) => `${i ? 'L' : 'M'}${a},${b}`).join(' ')
  const area = `${line} L${xy.at(-1)![0]},${pad.t + ih} L${xy[0][0]},${pad.t + ih} Z`

  const step = niceStep((max - min) / 4)
  const ticks: number[] = []
  for (let v = Math.ceil(min / step) * step; v <= max; v += step) ticks.push(v)

  const bandTop = y(Math.min(range[1], max))
  const bandBot = y(Math.max(range[0], min))

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    if (compact) return
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left
    let best = 0
    xy.forEach(([a], i) => Math.abs(a - px) < Math.abs(xy[best][0] - px) && (best = i))
    setHover(best)
  }

  const h = hover !== null ? points[hover] : null
  const gid = `g-${series.memberId}-${series.loinc}-${compact ? 'c' : 'f'}`

  return (
    <div ref={ref} className="relative w-full" style={{ height }}>
      {w > 0 && (
        <svg
          width={w}
          height={height}
          className="overflow-visible select-none"
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
          onClick={() =>
            h &&
            onOpen?.({
              docId: h.docId,
              page: h.page,
              quote: `${series.test}   ${fmt(h.value)}   ${unit}   ${range[0]} - ${range[1]}`,
            })
          }
          role="img"
          aria-label={`${series.test} trend, ${points.length} readings, latest ${fmt(vals.at(-1)!)} ${unit}`}
        >
          <defs>
            <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" className="[stop-color:var(--color-teal-500)]" stopOpacity="0.18" />
              <stop offset="1" className="[stop-color:var(--color-teal-500)]" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* reference range band */}
          {!compact && (
            <rect
              x={pad.l}
              width={iw}
              y={bandTop}
              height={Math.max(0, bandBot - bandTop)}
              className="fill-stone-500/[0.07] dark:fill-stone-300/[0.06]"
            />
          )}
          {!compact && (
            <>
              {[bandTop, bandBot].map((by, i) => (
                <line
                  key={i}
                  x1={pad.l}
                  x2={pad.l + iw}
                  y1={by}
                  y2={by}
                  strokeDasharray="3 4"
                  className="stroke-stone-300 dark:stroke-stone-600"
                />
              ))}
              <text
                x={pad.l + 6}
                y={bandTop + 13}
                className="fill-stone-400 text-[10px] font-medium uppercase tracking-wider dark:fill-stone-500"
              >
                Reference range
              </text>
              {ticks.map((t) => (
                <g key={t}>
                  <line
                    x1={pad.l}
                    x2={pad.l + iw}
                    y1={y(t)}
                    y2={y(t)}
                    className="stroke-stone-100 dark:stroke-stone-800"
                  />
                  <text
                    x={pad.l - 10}
                    y={y(t)}
                    dy="0.32em"
                    textAnchor="end"
                    className="fill-stone-400 text-[11px] tabular-nums dark:fill-stone-500"
                  >
                    {fmt(t)}
                  </text>
                </g>
              ))}
              {points.map((p, i) => (
                <text
                  key={p.date}
                  x={xy[i][0]}
                  y={height - 8}
                  textAnchor="middle"
                  className="fill-stone-400 text-[11px] dark:fill-stone-500"
                >
                  {fmtDate(p.date, { month: 'short', year: '2-digit' })}
                </text>
              ))}
            </>
          )}

          <path d={area} fill={`url(#${gid})`} className="animate-fade-in" />
          <path
            key={series.test + w}
            d={line}
            pathLength={1}
            fill="none"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-draw stroke-teal-600 dark:stroke-teal-400"
          />

          {hover !== null && (
            <line
              x1={xy[hover][0]}
              x2={xy[hover][0]}
              y1={pad.t}
              y2={pad.t + ih}
              className="stroke-stone-300 dark:stroke-stone-600"
            />
          )}

          {xy.map(([a, b], i) =>
            compact && i !== xy.length - 1 ? null : (
              <circle
                key={i}
                cx={a}
                cy={b}
                r={hover === i ? 6 : compact ? 3.5 : 4.5}
                strokeWidth={2}
                className="fill-teal-600 stroke-white transition-[r] dark:fill-teal-400 dark:stroke-stone-900"
              />
            ),
          )}

          {!compact && (
            <text
              x={xy.at(-1)![0] + 12}
              y={xy.at(-1)![1]}
              dy="0.32em"
              className="fill-stone-700 text-xs font-semibold tabular-nums dark:fill-stone-200"
            >
              {fmt(vals.at(-1)!)} <tspan className="fill-stone-400 font-normal">{unit}</tspan>
            </text>
          )}
        </svg>
      )}

      {h && hover !== null && (
        <div
          className="pointer-events-none absolute z-10 min-w-40 -translate-x-1/2 -translate-y-full rounded-xl border border-stone-200 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur animate-fade-in dark:border-stone-700 dark:bg-stone-800/95"
          style={{ left: Math.min(Math.max(xy[hover][0], 80), w - 80), top: xy[hover][1] - 12 }}
        >
          <div className="text-stone-500 dark:text-stone-400">{fmtDate(h.date)}</div>
          <div className="my-1 text-base font-semibold tabular-nums text-stone-900 dark:text-stone-50">
            {fmt(h.value)} <span className="text-xs font-normal text-stone-500">{unit}</span>
          </div>
          <StatusBadge s={status(h.value, range)} />
          {onOpen && (
            <div className="mt-1.5 text-[11px] text-teal-700 dark:text-teal-300">Click to view source page</div>
          )}
        </div>
      )}
    </div>
  )
}
