import { useRef, useState } from 'react';
import { Bluetooth, ChevronLeft, Hand } from 'lucide-react';
import { drumAudio } from '../../lib/drumAudio';
import { DRUM_PARTS, type DrumPartId } from '../../types/drum';

interface LegendSyncScreenProps {
  syncMs: number;
  onChangeSyncMs: (ms: number) => void;
  onBack: () => void;
}

export function LegendSyncScreen({
  syncMs,
  onChangeSyncMs,
  onBack,
}: LegendSyncScreenProps) {
  const [activePad, setActivePad] = useState<DrumPartId | null>(null);
  const [tapTimestamps, setTapTimestamps] = useState<number[]>([]);
  const [tapStatus, setTapStatus] = useState<string>('4번 탭하면 평균 지연 시간을 계산합니다.');
  const timerRef = useRef<number | null>(null);

  const handleTapPad = (part: DrumPartId) => {
    drumAudio.playPart(part, 0.95);
    setActivePad(part);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setActivePad(null), 180);
  };

  const handleCalibrationTap = () => {
    drumAudio.playMetronome(tapTimestamps.length === 0, 0.8);
    const now = performance.now();
    const next = [...tapTimestamps, now];

    if (next.length < 4) {
      setTapTimestamps(next);
      setTapStatus(`탭 측정 중... (${next.length} / 4회)`);
    } else {
      const intervals = [
        next[1] - next[0],
        next[2] - next[1],
        next[3] - next[2],
      ];
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const estimatedOffset = Math.max(
        -300,
        Math.min(300, Math.round((avgInterval % 500) - 120)),
      );
      onChangeSyncMs(estimatedOffset);
      setTapTimestamps([]);
      setTapStatus(`측정 완료! 보정값이 ${estimatedOffset >= 0 ? `+${estimatedOffset}` : estimatedOffset} ms로 설정되었습니다.`);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          aria-label="뒤로 가기"
          className="w-10 h-10 rounded-xl bg-[#151922] border border-[#232936] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-white">기보법 범례 &amp; 싱크 보정</h1>
        <div className="w-10" />
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white">인터랙티브 드럼 키</h2>
          <span className="text-xs font-semibold text-[#F59E0B]">탭하여 소리 듣기</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {DRUM_PARTS.map((part) => {
            const lit = activePad === part.id;
            return (
              <button
                key={part.id}
                type="button"
                onClick={() => handleTapPad(part.id)}
                className={`p-4 rounded-2xl border flex items-center gap-4 text-left transition-all cursor-pointer ${
                  lit
                    ? 'bg-[#1E2430] border-[#F59E0B] scale-[0.99]'
                    : 'bg-[#151922] border-[#232936] hover:border-[#334155]'
                }`}
              >
                <div className="w-12 h-12 rounded-xl bg-[#1E2430] border border-[#2E3646] flex items-center justify-center shrink-0">
                  {part.symbol === 'x' && (
                    <span className="text-lg font-bold text-[#38BDF8]">×</span>
                  )}
                  {part.symbol === 'openX' && (
                    <span className="text-lg font-bold text-[#38BDF8]">⊗</span>
                  )}
                  {part.symbol === 'circle' && (
                    <span
                      className="w-3.5 h-3.5 rounded-full"
                      style={{ backgroundColor: part.color }}
                    />
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-bold text-white">{part.koLabel}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{part.staffDesc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="bg-[#151922] border border-[#232936] rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bluetooth className="w-4 h-4 text-[#F59E0B]" />
            <h2 className="text-sm sm:text-base font-bold text-white">
              블루투스 오디오 싱크 보정
            </h2>
          </div>
          <span className="font-mono text-sm font-bold text-[#F59E0B] tabular-nums">
            {syncMs >= 0 ? `+${syncMs}` : syncMs} ms
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
          무선 이어폰 사용 시 발생하는 100~250ms 지연을 보정해 플레이헤드와 박자를 정확히
          맞춥니다.
        </p>

        <div className="space-y-2">
          <input
            type="range"
            min={-300}
            max={300}
            step={5}
            value={syncMs}
            onChange={(e) => onChangeSyncMs(Number(e.target.value))}
            aria-label="블루투스 오디오 싱크 지연 밀리초"
            className="w-full accent-[#F59E0B]"
          />
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
            <span>-300ms</span>
            <span>0ms</span>
            <span>+300ms</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCalibrationTap}
          className="w-full min-h-[48px] px-4 py-3 bg-[#F59E0B] text-[#0B0E14] text-sm font-bold rounded-xl hover:bg-[#FBBF24] active:scale-[0.99] transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Hand className="w-4 h-4" />
          비트 맞춰 화면 4번 탭하기 (자동 측정)
        </button>

        <p className="text-xs text-center text-slate-400 tabular-nums">{tapStatus}</p>
      </section>
    </div>
  );
}
