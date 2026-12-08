import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronUp,
  HelpCircle,
  Maximize2,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Share2,
  SkipBack,
  Sliders,
  Sun,
  Video,
} from 'lucide-react';
import { drumAudio } from '../../lib/drumAudio';
import { type DrumTrack, type SectionName } from '../../types/drum';
import { DrumStaffMeasure } from '../DrumStaffMeasure';

interface PlayerScreenProps {
  track: DrumTrack;
  activeMeasureNumber: number;
  audioSyncMs: number;
  onChangeMeasure: (measureNumber: number) => void;
  onUpdateProgress: (trackId: string, measureNumber: number, speed: number) => void;
  onOpenEditor: (measureNumber: number) => void;
  onOpenLegend: () => void;
  onOpenExport: () => void;
  onBack: () => void;
}

const SECTIONS: SectionName[] = ['Intro', 'V1', 'Chorus', 'Bridge'];
const SPEEDS = [0.5, 0.75, 1.0];

export function PlayerScreen({
  track,
  activeMeasureNumber,
  audioSyncMs,
  onChangeMeasure,
  onUpdateProgress,
  onOpenEditor,
  onOpenLegend,
  onOpenExport,
  onBack,
}: PlayerScreenProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playheadStep, setPlayheadStep] = useState<number>(0);
  const [speedIndex, setSpeedIndex] = useState<number>(() => {
    const idx = SPEEDS.indexOf(track.lastSpeed);
    return idx >= 0 ? idx : 1;
  });
  const [abLoop, setAbLoop] = useState(false);
  const [fourCount, setFourCount] = useState(true);
  const [countInLeft, setCountInLeft] = useState<number>(0);
  const [drumSoundOn, setDrumSoundOn] = useState(true);
  const [paperMode, setPaperMode] = useState(false);
  const [collapseVideo, setCollapseVideo] = useState(false);
  const [landscapeMode, setLandscapeMode] = useState(false);
  const [showMixer, setShowMixer] = useState(false);

  const [drumVol, setDrumVol] = useState(85);
  const [clickVol, setClickVol] = useState(55);

  const speed = SPEEDS[speedIndex] ?? 0.75;
  const activeMeasure =
    track.measures.find((m) => m.number === activeMeasureNumber) ?? track.measures[0];
  const currentSection = activeMeasure?.section ?? 'Intro';

  const measureRef = useRef(activeMeasureNumber);
  measureRef.current = activeMeasureNumber;

  const stepRef = useRef(playheadStep);
  stepRef.current = playheadStep;

  const drumOnRef = useRef(drumSoundOn);
  drumOnRef.current = drumSoundOn;

  const drumVolRef = useRef(drumVol);
  drumVolRef.current = drumVol;

  const clickVolRef = useRef(clickVol);
  clickVolRef.current = clickVol;

  const abLoopRef = useRef(abLoop);
  abLoopRef.current = abLoop;

  const countInRef = useRef(countInLeft);
  countInRef.current = countInLeft;

  const pairStart = useMemo(() => {
    const idx = track.measures.findIndex((m) => m.number === activeMeasureNumber);
    const safeIdx = idx >= 0 ? idx : 0;
    return safeIdx % 2 === 0 ? safeIdx : safeIdx - 1;
  }, [track.measures, activeMeasureNumber]);

  const visiblePairs = useMemo(() => {
    const pairs = [];
    const startIdx = Math.max(0, pairStart);
    for (let i = startIdx; i < Math.min(track.measures.length, startIdx + 6); i += 2) {
      pairs.push(track.measures.slice(i, i + 2));
    }
    if (pairs.length === 0 && track.measures.length > 0) {
      pairs.push(track.measures.slice(0, 2));
    }
    return pairs;
  }, [track.measures, pairStart]);

  useEffect(() => {
    if (!isPlaying) return;

    const effectiveBpm = Math.max(30, track.bpm * speed);
    const stepMs = (60 / effectiveBpm / 4) * 1000;

    const timer = window.setInterval(() => {
      if (countInRef.current > 0) {
        drumAudio.playMetronome(countInRef.current === 4, clickVolRef.current / 100);
        setCountInLeft((prev) => prev - 1);
        return;
      }

      const m = track.measures.find((item) => item.number === measureRef.current) ?? track.measures[0];
      if (!m) return;

      const s = stepRef.current;

      if (s % 4 === 0 && clickVolRef.current > 0) {
        drumAudio.playMetronome(s === 0, (clickVolRef.current / 100) * 0.65);
      }

      if (drumOnRef.current) {
        drumAudio.playMeasureStep(m, s, drumVolRef.current / 100);
      }

      if (s < 15) {
        setPlayheadStep(s + 1);
      } else {
        setPlayheadStep(0);
        if (abLoopRef.current) {
          const idx = track.measures.findIndex((item) => item.number === m.number);
          const loopPartner = idx % 2 === 0 ? track.measures[idx + 1] : track.measures[idx - 1];
          const nextNum = loopPartner ? loopPartner.number : m.number;
          onChangeMeasure(nextNum);
        } else {
          const idx = track.measures.findIndex((item) => item.number === m.number);
          const next = track.measures[idx + 1] ?? track.measures[0];
          if (next) {
            onChangeMeasure(next.number);
            onUpdateProgress(track.id, next.number, speed);
          }
        }
      }
    }, stepMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, speed, track.bpm, track.id, track.measures, onChangeMeasure, onUpdateProgress]);

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      setCountInLeft(0);
    } else {
      if (fourCount) {
        setCountInLeft(4);
      }
      setIsPlaying(true);
    }
  };

  const jumpSection = (sec: SectionName) => {
    const found = track.measures.find((m) => m.section === sec);
    if (found) {
      setPlayheadStep(0);
      onChangeMeasure(found.number);
      onUpdateProgress(track.id, found.number, speed);
    }
  };

  const stepMeasures = (delta: number) => {
    const idx = track.measures.findIndex((m) => m.number === activeMeasureNumber);
    const nextIdx = Math.max(0, Math.min(track.measures.length - 1, (idx >= 0 ? idx : 0) + delta));
    const target = track.measures[nextIdx];
    if (target) {
      setPlayheadStep(0);
      onChangeMeasure(target.number);
    }
  };

  const progressPct = Math.round((activeMeasureNumber / Math.max(1, track.measures.length)) * 100);
  const elapsedSec = Math.round((activeMeasureNumber / Math.max(1, track.measures.length)) * track.durationSec);
  const formatTime = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <div className={`space-y-4 ${landscapeMode ? 'max-w-full' : ''}`}>
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            setIsPlaying(false);
            onBack();
          }}
          className="w-10 h-10 rounded-xl bg-[#151922] border border-[#232936] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
          aria-label="뒤로 가기"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="text-center min-w-0">
          <h1 className="text-base sm:text-lg font-bold text-white truncate">
            {track.artist} — {track.title}
          </h1>
          <p className="text-xs text-slate-400 tabular-nums">
            {track.bpm} BPM · {track.timeSignature} · 싱크 {audioSyncMs >= 0 ? `+${audioSyncMs}` : audioSyncMs}ms
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              onOpenEditor(activeMeasureNumber);
            }}
            aria-label="현재 마디 수정"
            className="w-10 h-10 rounded-xl bg-[#151922] border border-[#232936] flex items-center justify-center text-slate-300 hover:text-[#F59E0B] cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              onOpenExport();
            }}
            aria-label="악보 내보내기"
            className="w-10 h-10 rounded-xl bg-[#151922] border border-[#232936] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!collapseVideo && (
        <div className="bg-[#151922] border border-[#232936] rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-4 bg-[#10131B] border border-[#232936] rounded-xl p-3 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="font-semibold text-[#F59E0B]">YT 싱크</span>
              <Video className="w-3.5 h-3.5 text-slate-500" />
            </div>
            <div className="flex items-end justify-center gap-1.5 h-8">
              {[18, 28, 22, 32, 24, 16, 26].map((h, i) => (
                <div
                  key={i}
                  style={{ height: isPlaying ? `${h}px` : `${Math.max(8, h * 0.6)}px` }}
                  className={`w-1.5 rounded-full transition-all ${
                    i % 3 === 0
                      ? 'bg-[#38BDF8]'
                      : i % 3 === 1
                        ? 'bg-[#FB7185]'
                        : 'bg-[#34D399]'
                  }`}
                />
              ))}
            </div>
            <div className="text-center font-mono text-[11px] text-slate-400 tabular-nums">
              {formatTime(elapsedSec)} / {formatTime(track.durationSec)}
            </div>
          </div>

          <div className="md:col-span-8 space-y-3">
            <div className="grid grid-cols-4 gap-1.5">
              {SECTIONS.map((sec) => {
                const active = currentSection === sec;
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => jumpSection(sec)}
                    className={`min-h-[38px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F59E0B] text-[#0B0E14]'
                        : 'bg-[#1E2430] text-slate-300 hover:text-white'
                    }`}
                  >
                    {sec}
                  </button>
                );
              })}
            </div>

            <div className="w-full h-1.5 bg-[#232936] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#F59E0B] transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400">
              <button
                type="button"
                onClick={() => setCollapseVideo(true)}
                className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
              >
                <ChevronUp className="w-3.5 h-3.5" />
                영상 접기
              </button>
              <button
                type="button"
                onClick={() => setLandscapeMode((prev) => !prev)}
                className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                {landscapeMode ? '기본 보기' : '가로모드'}
              </button>
            </div>
          </div>
        </div>
      )}

      {collapseVideo && (
        <div className="flex items-center justify-between bg-[#151922] border border-[#232936] rounded-xl px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2">
            {SECTIONS.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => jumpSection(sec)}
                className={`px-2.5 py-1 rounded-md font-bold cursor-pointer ${
                  currentSection === sec
                    ? 'bg-[#F59E0B] text-[#0B0E14]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {sec}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setCollapseVideo(false)}
            className="text-[#F59E0B] font-semibold cursor-pointer"
          >
            영상 펼치기
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <span className="font-mono text-sm font-bold text-[#F59E0B] tabular-nums">
            m.{activeMeasureNumber} [{currentSection}]
          </span>
          <span className="text-xs text-slate-400">2마디/줄</span>
          {countInLeft > 0 && (
            <span className="text-xs font-bold text-[#34D399] tabular-nums">
              카운트 인: {countInLeft}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaperMode((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
              paperMode
                ? 'bg-white text-slate-900 border-white'
                : 'bg-[#151922] text-slate-300 border-[#232936] hover:border-slate-500'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            백지 모드
          </button>
          <button
            type="button"
            onClick={onOpenLegend}
            aria-label="기보법 범례 열기"
            className="w-9 h-9 rounded-xl bg-[#151922] border border-[#232936] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-[#151922] border border-[#232936] rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="inline-flex items-center gap-1.5 text-slate-300">
          <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8]" />
          심벌/HH
        </span>
        <span className="inline-flex items-center gap-1.5 text-slate-300">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FB7185]" />
          스네어
        </span>
        <span className="inline-flex items-center gap-1.5 text-slate-300">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FBBF24]" />
          탐
        </span>
        <span className="inline-flex items-center gap-1.5 text-slate-300">
          <span className="w-2.5 h-2.5 rounded-full bg-[#34D399]" />
          킥
        </span>
      </div>

      <div
        className={`grid gap-3 ${
          landscapeMode ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {visiblePairs.map((pair, idx) => (
          <DrumStaffMeasure
            key={idx}
            measures={pair}
            activeMeasureNumber={activeMeasureNumber}
            playheadStep={isPlaying || playheadStep > 0 ? playheadStep : 3}
            paperMode={paperMode}
            onSelectMeasure={(num) => {
              setPlayheadStep(0);
              onChangeMeasure(num);
            }}
            onEditMeasure={(num) => {
              setIsPlaying(false);
              onOpenEditor(num);
            }}
          />
        ))}
      </div>

      {showMixer && (
        <div className="bg-[#151922] border border-[#232936] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-300 font-semibold">드럼 가이드 음량</span>
              <span className="font-mono text-[#F59E0B] tabular-nums">{drumVol}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={drumVol}
              onChange={(e) => setDrumVol(Number(e.target.value))}
              className="w-full accent-[#F59E0B]"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-300 font-semibold">메트로놈 클릭 음량</span>
              <span className="font-mono text-[#38BDF8] tabular-nums">{clickVol}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={clickVol}
              onChange={(e) => setClickVol(Number(e.target.value))}
              className="w-full accent-[#38BDF8]"
            />
          </div>
        </div>
      )}

      <div className="bg-[#11151E] border border-[#232936] rounded-2xl p-4 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => setSpeedIndex((prev) => (prev + 1) % SPEEDS.length)}
            className="min-h-[40px] px-3 py-2 rounded-xl bg-[#151922] border border-[#232936] text-xs font-bold text-[#FBBF24] hover:border-[#F59E0B] tabular-nums cursor-pointer"
          >
            {speed}x 속도
          </button>

          <button
            type="button"
            onClick={() => setAbLoop((prev) => !prev)}
            className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
              abLoop
                ? 'bg-[#291E0B] border-[#F59E0B] text-[#FBBF24]'
                : 'bg-[#151922] border-[#232936] text-slate-300'
            }`}
          >
            A—B 루프
          </button>

          <button
            type="button"
            onClick={() => setFourCount((prev) => !prev)}
            className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
              fourCount
                ? 'bg-[#291E0B] border-[#F59E0B] text-[#FBBF24]'
                : 'bg-[#151922] border-[#232936] text-slate-300'
            }`}
          >
            4박 카운트
          </button>

          <button
            type="button"
            onClick={() => setDrumSoundOn((prev) => !prev)}
            className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
              drumSoundOn
                ? 'bg-[#151922] border-[#34D399]/60 text-[#34D399]'
                : 'bg-[#151922] border-[#232936] text-slate-400'
            }`}
          >
            {drumSoundOn ? '드럼 ON' : '드럼 OFF'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 max-w-md mx-auto">
          <button
            type="button"
            onClick={() => {
              setPlayheadStep(0);
              onChangeMeasure(1);
            }}
            aria-label="처음 마디로"
            className="w-12 h-12 rounded-xl bg-[#151922] border border-[#232936] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => stepMeasures(-4)}
            className="min-w-[56px] h-12 px-3 rounded-xl bg-[#151922] border border-[#232936] flex flex-col items-center justify-center text-slate-300 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="text-[10px] mt-0.5 tabular-nums">-4마디</span>
          </button>

          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? '일시 정지' : '재생'}
            className="w-16 h-16 rounded-full bg-[#F59E0B] text-[#0B0E14] flex items-center justify-center shadow-lg hover:bg-[#FBBF24] transition-transform active:scale-95 cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-7 h-7 fill-[#0B0E14]" />
            ) : (
              <Play className="w-7 h-7 fill-[#0B0E14] ml-0.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => stepMeasures(4)}
            className="min-w-[56px] h-12 px-3 rounded-xl bg-[#151922] border border-[#232936] flex flex-col items-center justify-center text-slate-300 hover:text-white cursor-pointer"
          >
            <span className="text-xs font-bold leading-none">»</span>
            <span className="text-[10px] mt-1 tabular-nums">+4마디</span>
          </button>

          <button
            type="button"
            onClick={() => setShowMixer((prev) => !prev)}
            className={`min-w-[56px] h-12 px-3 rounded-xl border flex flex-col items-center justify-center transition-colors cursor-pointer ${
              showMixer
                ? 'bg-[#291E0B] border-[#F59E0B] text-[#F59E0B]'
                : 'bg-[#151922] border-[#232936] text-slate-300 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span className="text-[10px] mt-0.5">믹서</span>
          </button>
        </div>
      </div>
    </div>
  );
}
