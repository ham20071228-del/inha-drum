import { useState } from 'react';
import { CheckCircle2, Link2, Play, Scissors, Search, Sparkles, X } from 'lucide-react';
import { YOUTUBE_SEARCH_CATALOG } from '../../data/drumTracks';
import {
  type KitPreset,
  type TrackGenre,
  type TranscriptionDensity,
} from '../../types/drum';

interface CreateSheetScreenProps {
  initialUrl: string;
  onGenerateTrack: (params: {
    artist: string;
    title: string;
    bpm: number;
    durationSec: number;
    genre: TrackGenre;
    youtubeUrl: string;
    kitPreset: KitPreset;
    density: TranscriptionDensity;
  }) => void;
  onClose: () => void;
}

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function CreateSheetScreen({
  initialUrl,
  onGenerateTrack,
  onClose,
}: CreateSheetScreenProps) {
  const [mode, setMode] = useState<'url' | 'search'>('url');
  const [youtubeUrl, setYoutubeUrl] = useState(
    initialUrl || 'https://youtu.be/BBdC1rl5sKY',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCatalogIndex, setSelectedCatalogIndex] = useState(0);

  const [customArtist, setCustomArtist] = useState('윤하 (YOUNHA)');
  const [customTitle, setCustomTitle] = useState('사건의 지평선 (Live Band Ver.)');
  const [customBpm, setCustomBpm] = useState(142);
  const [durationSec, setDurationSec] = useState(298);
  const [genre, setGenre] = useState<TrackGenre>('밴드/록');

  const [trimStart, setTrimStart] = useState(18);
  const [trimEnd, setTrimEnd] = useState(282);

  const [density, setDensity] = useState<TranscriptionDensity>('원곡 정밀');
  const [kitPreset, setKitPreset] = useState<KitPreset>('표준 5기통');
  const [generating, setGenerating] = useState(false);

  const filteredCatalog = YOUTUBE_SEARCH_CATALOG.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return `${item.artist} ${item.title}`.toLowerCase().includes(q);
  });

  const handleSelectCatalog = (idx: number, item: (typeof YOUTUBE_SEARCH_CATALOG)[number]) => {
    setSelectedCatalogIndex(idx);
    setYoutubeUrl(item.youtubeUrl);
    setCustomArtist(item.artist);
    setCustomTitle(item.title);
    setCustomBpm(item.bpm);
    setDurationSec(item.durationSec);
    setGenre(item.genre);
    setTrimStart(12);
    setTrimEnd(Math.max(45, item.durationSec - 12));
  };

  const handleSubmit = () => {
    setGenerating(true);
    window.setTimeout(() => {
      onGenerateTrack({
        artist: customArtist,
        title: customTitle,
        bpm: customBpm,
        durationSec: Math.max(30, trimEnd - trimStart),
        genre,
        youtubeUrl,
        kitPreset,
        density,
      });
      setGenerating(false);
    }, 650);
  };

  const trimLen = Math.max(10, trimEnd - trimStart);
  const trimMinutes = Math.floor(trimLen / 60);
  const trimRemain = trimLen % 60;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onClose}
          aria-label="유튜브 악보 생성 닫기"
          className="w-10 h-10 rounded-xl bg-[#151922] border border-[#232936] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-white">유튜브 악보 생성</h1>
        <div className="w-10" />
      </div>

      <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#151922] border border-[#232936] rounded-xl">
        <button
          type="button"
          onClick={() => setMode('url')}
          className={`min-h-[42px] rounded-lg text-sm font-bold transition-colors cursor-pointer ${
            mode === 'url' ? 'bg-[#F59E0B] text-[#0B0E14]' : 'text-slate-400 hover:text-white'
          }`}
        >
          링크 입력
        </button>
        <button
          type="button"
          onClick={() => setMode('search')}
          className={`min-h-[42px] rounded-lg text-sm font-bold transition-colors cursor-pointer ${
            mode === 'search' ? 'bg-[#F59E0B] text-[#0B0E14]' : 'text-slate-400 hover:text-white'
          }`}
        >
          인앱 유튜브 검색
        </button>
      </div>

      {mode === 'url' ? (
        <div className="space-y-4">
          <div className="relative">
            <Link2 className="w-4 h-4 text-[#F59E0B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://youtu.be/..."
              className="w-full min-h-[48px] pl-11 pr-10 text-sm font-mono bg-[#151922] border border-[#F59E0B]/70 rounded-xl text-white focus:outline-none focus:border-[#F59E0B]"
            />
            {youtubeUrl && (
              <button
                type="button"
                onClick={() => setYoutubeUrl('')}
                aria-label="링크 지우기"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={customArtist}
              onChange={(e) => setCustomArtist(e.target.value)}
              placeholder="아티스트명"
              className="min-h-[42px] px-3.5 text-sm bg-[#151922] border border-[#232936] rounded-xl text-white focus:outline-none focus:border-[#F59E0B]"
            />
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="곡명"
              className="min-h-[42px] px-3.5 text-sm bg-[#151922] border border-[#232936] rounded-xl text-white focus:outline-none focus:border-[#F59E0B]"
            />
            <input
              type="number"
              min={50}
              max={240}
              value={customBpm}
              onChange={(e) => setCustomBpm(Number(e.target.value))}
              placeholder="BPM"
              className="min-h-[42px] px-3.5 text-sm font-mono tabular-nums bg-[#151922] border border-[#232936] rounded-xl text-white focus:outline-none focus:border-[#F59E0B]"
            />
          </div>
        </div>
      ) : (
        <div className="bg-[#151922] border border-[#232936] rounded-2xl p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="유튜브 트랙 검색 (예: 윤하, 실리카겔, aespa)"
              className="w-full min-h-[44px] pl-10 pr-4 text-sm bg-[#1E2430] border border-[#2E3646] rounded-xl text-white focus:outline-none focus:border-[#F59E0B]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {filteredCatalog.map((item, idx) => {
              const active = idx === selectedCatalogIndex && item.title === customTitle;
              return (
                <button
                  key={item.youtubeUrl}
                  type="button"
                  onClick={() => handleSelectCatalog(idx, item)}
                  className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#291E0B] border-[#F59E0B]'
                      : 'bg-[#1E2430] border-[#2E3646] hover:border-slate-500'
                  }`}
                >
                  <p className="text-sm font-bold text-white truncate">
                    {item.artist} — {item.title}
                  </p>
                  <p className="text-xs text-slate-400 mt-1 tabular-nums">
                    {item.bpm} BPM · {formatSeconds(item.durationSec)} · {item.genre}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="bg-[#151922] border border-[#232936] rounded-2xl p-4 flex items-center gap-4">
        <div className="w-28 h-20 rounded-xl bg-[#1E2430] border border-[#2E3646] relative flex items-center justify-center shrink-0">
          <div className="w-10 h-7 rounded-lg bg-[#F59E0B] flex items-center justify-center text-[#0B0E14]">
            <Play className="w-4 h-4 fill-[#0B0E14]" />
          </div>
          <span className="absolute bottom-1.5 right-2 text-[10px] font-mono font-semibold text-white bg-black/70 px-1.5 py-0.5 rounded tabular-nums">
            {formatSeconds(durationSec)}
          </span>
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-sm sm:text-base font-bold text-white truncate">
            {customArtist} — {customTitle}
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#34D399]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            오디오 정상 (스테레오) · {customBpm} BPM
          </p>
        </div>
      </div>

      <section className="bg-[#151922] border border-[#232936] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
            <Scissors className="w-4 h-4 text-[#F59E0B]" />
            분석 구간 자르기
          </span>
          <span className="text-xs font-mono font-semibold text-[#FBBF24] tabular-nums">
            {formatSeconds(trimStart)} ~ {formatSeconds(trimEnd)} ({trimMinutes}분 {trimRemain}초)
          </span>
        </div>

        <div className="h-14 bg-[#1E2430] border border-[#2E3646] rounded-xl px-4 flex items-center justify-between gap-2">
          {Array.from({ length: 24 }).map((_, i) => {
            const heights = [20, 34, 16, 42, 28, 38, 18, 44, 30, 22, 40, 26];
            const h = heights[i % heights.length];
            const ratio = i / 23;
            const startRatio = trimStart / Math.max(1, durationSec);
            const endRatio = trimEnd / Math.max(1, durationSec);
            const inRange = ratio >= startRatio && ratio <= endRatio;
            return (
              <div
                key={i}
                style={{ height: `${h}px` }}
                className={`w-1.5 rounded-full transition-colors ${
                  inRange ? 'bg-[#F59E0B]' : 'bg-slate-700'
                }`}
              />
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="trim-start" className="block text-[11px] text-slate-400 mb-1 tabular-nums">
              시작 지점 ({formatSeconds(trimStart)})
            </label>
            <input
              id="trim-start"
              type="range"
              min={0}
              max={Math.max(10, trimEnd - 15)}
              value={trimStart}
              onChange={(e) => setTrimStart(Number(e.target.value))}
              className="w-full accent-[#F59E0B]"
            />
          </div>
          <div>
            <label htmlFor="trim-end" className="block text-[11px] text-slate-400 mb-1 tabular-nums">
              종료 지점 ({formatSeconds(trimEnd)})
            </label>
            <input
              id="trim-end"
              type="range"
              min={trimStart + 15}
              max={durationSec}
              value={trimEnd}
              onChange={(e) => setTrimEnd(Number(e.target.value))}
              className="w-full accent-[#F59E0B]"
            />
          </div>
        </div>
        <p className="text-xs text-slate-400">
          앞부분 인트로 토크({trimStart}초)를 제외해 분석 속도를 높입니다.
        </p>
      </section>

      <section className="bg-[#151922] border border-[#232936] rounded-2xl p-5 space-y-5">
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-slate-300">채보 밀도</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setDensity('원곡 정밀')}
              className={`p-3.5 rounded-xl border text-center transition-colors cursor-pointer ${
                density === '원곡 정밀'
                  ? 'bg-[#291E0B] border-[#F59E0B] text-white'
                  : 'bg-[#1E2430] border-[#2E3646] text-slate-300 hover:border-slate-500'
              }`}
            >
              <p className="text-sm font-bold text-[#FBBF24]">원곡 정밀</p>
              <p className="text-[11px] text-slate-300 mt-0.5">고스트노트 포함</p>
            </button>
            <button
              type="button"
              onClick={() => setDensity('연습용 간소화')}
              className={`p-3.5 rounded-xl border text-center transition-colors cursor-pointer ${
                density === '연습용 간소화'
                  ? 'bg-[#291E0B] border-[#F59E0B] text-white'
                  : 'bg-[#1E2430] border-[#2E3646] text-slate-300 hover:border-slate-500'
              }`}
            >
              <p className="text-sm font-bold">연습용 간소화</p>
              <p className="text-[11px] text-slate-400 mt-0.5">핵심 그루브 중심</p>
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-slate-300">드럼 킷 프리셋</p>
          <div className="grid grid-cols-3 gap-2.5">
            {(['표준 5기통', '확장 킷', '전자드럼'] as KitPreset[]).map((preset) => {
              const active = kitPreset === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setKitPreset(preset)}
                  className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F59E0B] text-[#0B0E14] border-[#F59E0B]'
                      : 'bg-[#1E2430] text-slate-300 border-[#2E3646] hover:border-slate-500'
                  }`}
                >
                  {preset}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <button
        type="button"
        disabled={generating}
        onClick={handleSubmit}
        className="w-full min-h-[52px] px-6 py-3.5 bg-[#F59E0B] text-[#0B0E14] text-base font-bold rounded-2xl hover:bg-[#FBBF24] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        <Sparkles className="w-5 h-5" />
        {generating ? '드럼 마디 패턴 생성 중...' : '드럼 악보 생성하기 (예상 약 25초)'}
      </button>
    </div>
  );
}
