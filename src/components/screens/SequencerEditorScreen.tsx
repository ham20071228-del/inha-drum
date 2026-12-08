import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ClipboardPaste, Copy, Pause, Play, Wand2 } from 'lucide-react';
import { cloneMeasureSteps } from '../../data/drumTracks';
import { drumAudio } from '../../lib/drumAudio';
import {
  DRUM_PARTS,
  type DrumMeasure,
  type DrumPartId,
  type DrumTrack,
  type MeasureSteps,
  STEP_LABELS,
} from '../../types/drum';
import { DrumStaffMeasure } from '../DrumStaffMeasure';

interface SequencerEditorScreenProps {
  track: DrumTrack;
  measureNumber: number;
  onSaveMeasure: (trackId: string, measureNumber: number, steps: MeasureSteps) => void;
  onBack: () => void;
}

export function SequencerEditorScreen({
  track,
  measureNumber,
  onSaveMeasure,
  onBack,
}: SequencerEditorScreenProps) {
  const sourceMeasure =
    track.measures.find((m) => m.number === measureNumber) ?? track.measures[0];

  const [steps, setSteps] = useState<MeasureSteps>(() =>
    cloneMeasureSteps(sourceMeasure.steps),
  );
  const [clipboard, setClipboard] = useState<MeasureSteps | null>(null);
  const [isLooping, setIsLooping] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(0);

  useEffect(() => {
    setSteps(cloneMeasureSteps(sourceMeasure.steps));
  }, [sourceMeasure]);

  const stepsRef = useRef(steps);
  stepsRef.current = steps;

  const stepIndexRef = useRef(currentStep);
  stepIndexRef.current = currentStep;

  useEffect(() => {
    if (!isLooping) return;

    const stepMs = (60 / Math.max(40, track.bpm * 0.75) / 4) * 1000;
    const timer = window.setInterval(() => {
      const s = stepIndexRef.current;
      const previewMeasure: DrumMeasure = {
        number: sourceMeasure.number,
        section: sourceMeasure.section,
        steps: stepsRef.current,
      };
      drumAudio.playMeasureStep(previewMeasure, s, 0.85);
      setCurrentStep((s + 1) % 16);
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [isLooping, sourceMeasure.number, sourceMeasure.section, track.bpm]);

  const toggleCell = (part: DrumPartId, stepIndex: number) => {
    const willActivate = !steps[part][stepIndex];
    if (willActivate) {
      drumAudio.playPart(part, 0.9);
    }
    setSteps((prev) => ({
      ...prev,
      [part]: prev[part].map((val, idx) => (idx === stepIndex ? !val : val)),
    }));
  };

  const handleReanalyze = () => {
    setSteps((prev) => {
      const next = cloneMeasureSteps(prev);
      // Add subtle fill/ghost variation cleanly
      next.hihat = next.hihat.map((_, idx) => idx % 2 === 0);
      next.snare[4] = true;
      next.snare[12] = true;
      next.snare[15] = !next.snare[15];
      next.kick[0] = true;
      next.kick[8] = true;
      return next;
    });
  };

  const previewMeasure: DrumMeasure = {
    number: sourceMeasure.number,
    section: sourceMeasure.section,
    steps,
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            setIsLooping(false);
            onBack();
          }}
          className="w-10 h-10 rounded-xl bg-[#151922] border border-[#232936] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
          aria-label="플레이어로 돌아가기"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="text-center">
          <h1 className="text-base sm:text-lg font-bold text-white">
            m.{sourceMeasure.number} 마디 수정
          </h1>
          <p className="text-xs text-[#F59E0B] font-medium">16분음표 스텝 시퀀서</p>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsLooping(false);
            onSaveMeasure(track.id, sourceMeasure.number, steps);
          }}
          className="min-h-[40px] px-4 py-2 bg-[#F59E0B] text-[#0B0E14] text-sm font-bold rounded-xl hover:bg-[#FBBF24] transition-colors cursor-pointer"
        >
          저장
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-bold text-[#F59E0B] tabular-nums">
            m.{sourceMeasure.number} [{sourceMeasure.section}]
          </span>
          <span className="text-xs text-slate-400">무한 루프</span>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!isLooping) setCurrentStep(0);
            setIsLooping((prev) => !prev);
          }}
          className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            isLooping
              ? 'bg-[#F59E0B] text-[#0B0E14]'
              : 'bg-[#151922] border border-[#232936] text-white hover:border-[#F59E0B]'
          }`}
        >
          {isLooping ? (
            <>
              <Pause className="w-3.5 h-3.5 fill-[#0B0E14]" />
              루프 재생중
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
              루프 미리듣기
            </>
          )}
        </button>
      </div>

      <DrumStaffMeasure
        measures={[previewMeasure]}
        activeMeasureNumber={sourceMeasure.number}
        playheadStep={isLooping ? currentStep : null}
        compact
      />

      <div className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => setClipboard(cloneMeasureSteps(steps))}
          className="min-h-[42px] px-3 py-2 bg-[#151922] border border-[#232936] rounded-xl text-xs font-semibold text-slate-200 hover:border-slate-500 inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Copy className="w-3.5 h-3.5" />
          마디 복사
        </button>

        <button
          type="button"
          disabled={!clipboard}
          onClick={() => {
            if (clipboard) setSteps(cloneMeasureSteps(clipboard));
          }}
          className="min-h-[42px] px-3 py-2 bg-[#151922] border border-[#232936] rounded-xl text-xs font-semibold text-slate-200 hover:border-slate-500 disabled:opacity-40 inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <ClipboardPaste className="w-3.5 h-3.5" />
          붙여넣기
        </button>

        <button
          type="button"
          onClick={handleReanalyze}
          className="min-h-[42px] px-3 py-2 bg-[#151922] border border-[#232936] rounded-xl text-xs font-semibold text-[#FBBF24] hover:border-[#F59E0B] inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Wand2 className="w-3.5 h-3.5" />
          패턴 보정
        </button>
      </div>

      <section className="bg-[#151922] border border-[#232936] rounded-2xl p-4 sm:p-5 space-y-3 overflow-x-auto">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-300 font-medium">
            셀을 탭해 노트 추가/삭제 (즉시 미리듣기)
          </span>
          <span className="font-mono text-slate-400 tabular-nums">16 steps</span>
        </div>

        <div className="min-w-[540px] space-y-2.5">
          <div className="grid grid-cols-[110px_repeat(16,minmax(0,1fr))] gap-1 items-center text-[11px] font-mono">
            <span className="text-slate-400 font-semibold">PART</span>
            {STEP_LABELS.map((lbl, idx) => (
              <span
                key={idx}
                className={`text-center tabular-nums ${
                  idx % 4 === 0 ? 'text-[#F59E0B] font-bold' : 'text-slate-500'
                }`}
              >
                {lbl}
              </span>
            ))}
          </div>

          {DRUM_PARTS.map((part) => (
            <div
              key={part.id}
              className="grid grid-cols-[110px_repeat(16,minmax(0,1fr))] gap-1 items-center"
            >
              <span className="text-xs font-medium text-slate-200 truncate pr-2">
                {part.label}
              </span>

              {steps[part.id].map((active, stepIdx) => {
                const isPlayhead = isLooping && currentStep === stepIdx;
                return (
                  <button
                    key={stepIdx}
                    type="button"
                    onClick={() => toggleCell(part.id, stepIdx)}
                    aria-label={`${part.label} 스텝 ${stepIdx + 1}`}
                    aria-pressed={active}
                    style={{
                      backgroundColor: active ? part.color : undefined,
                    }}
                    className={`h-11 rounded-md border transition-transform active:scale-95 cursor-pointer ${
                      active
                        ? 'border-transparent shadow-xs'
                        : stepIdx % 4 === 0
                          ? 'bg-[#1E2430] border-[#2E3646] hover:border-slate-500'
                          : 'bg-[#171C26] border-[#232936] hover:border-slate-500'
                    } ${isPlayhead ? 'ring-2 ring-white/80' : ''}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
