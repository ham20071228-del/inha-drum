import { type DrumMeasure } from '../types/drum';

interface DrumStaffMeasureProps {
  measures: DrumMeasure[];
  activeMeasureNumber?: number;
  playheadStep?: number | null;
  paperMode?: boolean;
  onSelectMeasure?: (measureNumber: number) => void;
  onEditMeasure?: (measureNumber: number) => void;
  compact?: boolean;
}

export function DrumStaffMeasure({
  measures,
  activeMeasureNumber,
  playheadStep = null,
  paperMode = false,
  onSelectMeasure,
  onEditMeasure,
  compact = false,
}: DrumStaffMeasureProps) {
  const isPair = measures.length === 2;
  const hasActive = measures.some((m) => m.number === activeMeasureNumber);

  const staffLines = [26, 38, 50, 62, 74];

  const containerClass = paperMode
    ? 'bg-white border border-slate-300 text-slate-900'
    : hasActive
      ? 'bg-[#131722] border-2 border-[#F59E0B]'
      : 'bg-[#131722] border border-[#232936] hover:border-[#334155]';

  const lineColor = paperMode ? '#CBD5E1' : '#334155';
  const barlineColor = paperMode ? '#64748B' : '#475569';

  return (
    <div className={`rounded-xl p-3.5 transition-colors ${containerClass}`}>
      <div className="flex items-center justify-between text-xs mb-1.5">
        <div className="flex items-center gap-2">
          <span
            className={`font-mono font-semibold tabular-nums ${
              hasActive && !paperMode
                ? 'text-[#F59E0B]'
                : paperMode
                  ? 'text-slate-800'
                  : 'text-slate-400'
            }`}
          >
            m.{measures[0]?.number}
          </span>
          {measures[0] && (
            <span className={paperMode ? 'text-slate-500 text-[11px]' : 'text-slate-500 text-[11px]'}>
              [{measures[0].section}]
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {onEditMeasure && measures[0] && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEditMeasure(measures[0].number);
              }}
              className={`text-[11px] font-medium hover:underline cursor-pointer ${
                paperMode ? 'text-blue-700' : 'text-[#F59E0B]'
              }`}
            >
              마디 편집
            </button>
          )}
          {isPair && measures[1] && (
            <span
              className={`font-mono tabular-nums ${
                paperMode ? 'text-slate-600' : 'text-slate-400'
              }`}
            >
              m.{measures[1].number}
            </span>
          )}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${isPair ? 640 : 320} ${compact ? 86 : 96}`}
        className="w-full h-auto block select-none"
        role="img"
        aria-label={`드럼 악보 ${measures.map((m) => `m.${m.number}`).join(' - ')}`}
      >
        {staffLines.map((y) => (
          <line
            key={y}
            x1={10}
            x2={isPair ? 630 : 310}
            y1={y}
            y2={y}
            stroke={lineColor}
            strokeWidth={1.1}
          />
        ))}

        <line x1={10} x2={10} y1={26} y2={74} stroke={barlineColor} strokeWidth={1.8} />
        {isPair && (
          <line x1={320} x2={320} y1={26} y2={74} stroke={barlineColor} strokeWidth={1.6} />
        )}
        <line
          x1={isPair ? 630 : 310}
          x2={isPair ? 630 : 310}
          y1={26}
          y2={74}
          stroke={barlineColor}
          strokeWidth={1.8}
        />

        {measures.map((measure, mIdx) => {
          const offsetX = mIdx * 310 + 24;
          const stepWidth = 282 / 16;
          const isMeasurePlaying =
            measure.number === activeMeasureNumber &&
            playheadStep !== null &&
            playheadStep >= 0 &&
            playheadStep < 16;

          return (
            <g
              key={measure.number}
              onClick={() => onSelectMeasure?.(measure.number)}
              className={onSelectMeasure ? 'cursor-pointer' : undefined}
            >
              <rect
                x={mIdx * 310 + 10}
                y={4}
                width={310}
                height={84}
                fill="transparent"
              />

              {Array.from({ length: 16 }).map((_, step) => {
                const x = offsetX + step * stepWidth + stepWidth / 2;
                const s = measure.steps;

                return (
                  <g key={step}>
                    {s.crash[step] && (
                      <g transform={`translate(${x}, 14)`}>
                        <line x1={-3.5} y1={-3.5} x2={3.5} y2={3.5} stroke="#38BDF8" strokeWidth={1.8} />
                        <line x1={3.5} y1={-3.5} x2={-3.5} y2={3.5} stroke="#38BDF8" strokeWidth={1.8} />
                      </g>
                    )}

                    {s.hihat[step] && (
                      <g transform={`translate(${x}, 22)`}>
                        <line x1={-3} y1={-3} x2={3} y2={3} stroke="#38BDF8" strokeWidth={1.6} />
                        <line x1={3} y1={-3} x2={-3} y2={3} stroke="#38BDF8" strokeWidth={1.6} />
                      </g>
                    )}

                    {s.hiTom[step] && (
                      <circle cx={x} cy={38} r={4.5} fill="#FBBF24" />
                    )}

                    {s.snare[step] && (
                      <circle cx={x} cy={50} r={4.8} fill="#FB7185" />
                    )}

                    {s.floorTom[step] && (
                      <circle cx={x} cy={60} r={4.5} fill="#FBBF24" />
                    )}

                    {s.kick[step] && (
                      <circle cx={x} cy={72} r={5} fill="#34D399" />
                    )}
                  </g>
                );
              })}

              {isMeasurePlaying && playheadStep !== null && (
                <g>
                  <line
                    x1={offsetX + playheadStep * stepWidth + stepWidth / 2}
                    x2={offsetX + playheadStep * stepWidth + stepWidth / 2}
                    y1={8}
                    y2={86}
                    stroke="#F59E0B"
                    strokeWidth={2.2}
                  />
                  <circle
                    cx={offsetX + playheadStep * stepWidth + stepWidth / 2}
                    cy={8}
                    r={4}
                    fill="#F59E0B"
                  />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
