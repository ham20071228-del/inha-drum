import { useState } from 'react';
import { ArrowRight, ClipboardCheck, Link2, Play, Sparkles } from 'lucide-react';
import { type DrumTrack, type ScreenId, type TrackGenre } from '../../types/drum';

interface HomeScreenProps {
  tracks: DrumTrack[];
  activeTrackId: string;
  onOpenPlayer: (trackId: string, measureNumber?: number) => void;
  onQuickCreateFromUrl: (urlOrQuery: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

const GENRE_FILTERS: ('전체' | TrackGenre)[] = [
  '전체',
  '입문 8비트',
  'K-POP',
  '밴드/록',
  '재즈/펑크',
];

export function HomeScreen({
  tracks,
  activeTrackId,
  onOpenPlayer,
  onQuickCreateFromUrl,
  onNavigate,
}: HomeScreenProps) {
  const [urlInput, setUrlInput] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<'전체' | TrackGenre>('전체');
  const [dismissClipboard, setDismissClipboard] = useState(false);

  const recentTrack = tracks.find((t) => t.id === activeTrackId) ?? tracks[0];
  const recommendedTracks = tracks.filter((t) =>
    selectedGenre === '전체' ? true : t.genre === selectedGenre,
  );

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickCreateFromUrl(urlInput.trim() || 'https://youtu.be/BBdC1rl5sKY');
  };

  return (
    <div className="space-y-6">
      {!dismissClipboard && (
        <div className="bg-[#291E0B] border border-[#F59E0B]/40 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#F59E0B]/15 text-[#F59E0B] flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#FBBF24]">복사한 유튜브 링크 발견</p>
              <p className="text-sm font-semibold text-white truncate">
                윤하 — 사건의 지평선 (Live)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onQuickCreateFromUrl('https://youtu.be/BBdC1rl5sKY')}
              className="min-h-[40px] px-4 py-2 bg-[#F59E0B] text-[#0B0E14] text-xs font-bold rounded-xl hover:bg-[#FBBF24] transition-colors whitespace-nowrap cursor-pointer"
            >
              바로 악보 만들기
            </button>
            <button
              type="button"
              onClick={() => setDismissClipboard(true)}
              className="min-h-[40px] px-2.5 text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              닫기
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-[#151922] border border-[#232936] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-white">유튜브 곡 바로 채보하기</h2>
              <span className="text-xs text-slate-400 tabular-nums">약 25초 소요</span>
            </div>

            <form onSubmit={handleQuickSubmit} className="flex items-center gap-2">
              <div className="relative flex-1">
                <Link2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="유튜브 URL 붙여넣기 또는 곡명 검색..."
                  className="w-full min-h-[46px] pl-10 pr-3 text-sm bg-[#1E2430] border border-[#2E3646] rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-[#F59E0B]"
                />
              </div>
              <button
                type="submit"
                aria-label="유튜브 악보 생성으로 이동"
                className="w-12 h-[46px] flex items-center justify-center bg-[#F59E0B] text-[#0B0E14] rounded-xl hover:bg-[#FBBF24] transition-colors shrink-0 cursor-pointer"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>

            <div className="flex items-center justify-between pt-1 text-xs text-slate-400">
              <span>표준 5기통 · 확장 킷 · 전자드럼 지원</span>
              <button
                type="button"
                onClick={() => onNavigate('onboarding')}
                className="inline-flex items-center gap-1 text-[#FBBF24] hover:underline cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                사용 가이드
              </button>
            </div>
          </section>

          {recentTrack && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white">최근 연습 이어하기</h2>
                <span className="text-xs font-mono font-semibold text-[#38BDF8] tabular-nums">
                  {recentTrack.lastMeasure} / {recentTrack.measures.length} 마디
                </span>
              </div>

              <div className="bg-[#151922] border border-[#232936] rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => onOpenPlayer(recentTrack.id, recentTrack.lastMeasure)}
                    aria-label={`${recentTrack.title} 재생`}
                    className="w-14 h-12 rounded-xl bg-[#1E2430] border border-[#2E3646] flex flex-col items-center justify-center shrink-0 hover:border-[#F59E0B] transition-colors cursor-pointer"
                  >
                    <Play className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B]" />
                    <span className="text-[10px] font-mono text-slate-400 mt-0.5 tabular-nums">
                      03:42
                    </span>
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-white truncate">
                        {recentTrack.artist} — {recentTrack.title}
                      </h3>
                      {recentTrack.offline && (
                        <span className="text-[11px] font-semibold text-[#34D399] shrink-0">
                          오프라인
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1 tabular-nums">
                      원곡 {recentTrack.bpm} BPM ·{' '}
                      <span className="text-[#FBBF24]">
                        내 연습 {recentTrack.bestBpm} BPM ({recentTrack.lastSpeed}x)
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenPlayer(recentTrack.id, recentTrack.lastMeasure)}
                  className="w-full min-h-[48px] px-4 py-3 bg-[#F59E0B] text-[#0B0E14] text-sm font-bold rounded-xl hover:bg-[#FBBF24] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-[#0B0E14]" />
                  {recentTrack.lastMeasure}마디부터 이어치기
                </button>
              </div>
            </section>
          )}
        </div>

        <section className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-white">연습 추천 트랙</h2>
            <span className="text-xs text-slate-400">입문 컬러 기보 지원</span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {GENRE_FILTERS.map((genre) => {
              const active = selectedGenre === genre;
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => setSelectedGenre(genre)}
                  className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#F59E0B] text-[#0B0E14]'
                      : 'bg-[#151922] border border-[#232936] text-slate-300 hover:border-[#3B4459]'
                  }`}
                >
                  {genre}
                </button>
              );
            })}
          </div>

          <div className="space-y-3">
            {recommendedTracks.map((track) => (
              <div
                key={track.id}
                className="bg-[#151922] border border-[#232936] rounded-2xl p-4 flex items-center justify-between gap-4 hover:border-[#334155] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onOpenPlayer(track.id, track.lastMeasure)}
                  className="min-w-0 flex-1 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 mb-1">
                    <span className="text-[11px] font-semibold text-[#38BDF8] shrink-0">
                      {track.genre}
                    </span>
                    <span className="text-slate-600 text-xs" aria-hidden="true">·</span>
                    <h3 className="text-sm sm:text-base font-bold text-white truncate">
                      {track.artist} — {track.title}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 tabular-nums">
                    {track.bpm} BPM · {track.timeSignature} · {track.subtitle}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenPlayer(track.id, track.lastMeasure)}
                  aria-label={`${track.title} 연습 시작`}
                  className="w-11 h-11 rounded-xl bg-[#1E2430] border border-[#2E3646] flex items-center justify-center text-[#F59E0B] hover:bg-[#F59E0B] hover:text-[#0B0E14] transition-colors shrink-0 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
