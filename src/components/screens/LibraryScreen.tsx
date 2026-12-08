import { useMemo, useState } from 'react';
import { CheckCircle2, ListMusic, Play, Search, Share2, SlidersHorizontal } from 'lucide-react';
import { type DrumTrack } from '../../types/drum';

interface LibraryScreenProps {
  tracks: DrumTrack[];
  onOpenPlayer: (trackId: string, measureNumber?: number) => void;
  onOpenExport: (trackId: string) => void;
  onToggleSetlist: (trackId: string) => void;
}

export function LibraryScreen({
  tracks,
  onOpenPlayer,
  onOpenExport,
  onToggleSetlist,
}: LibraryScreenProps) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'all' | 'setlist'>('all');
  const [sortByBpm, setSortByBpm] = useState(false);

  const setlistCount = tracks.filter((t) => t.inSetlist).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = tracks.filter((t) => {
      if (tab === 'setlist' && !t.inSetlist) return false;
      if (!q) return true;
      return `${t.artist} ${t.title} ${t.bpm} ${t.genre}`.toLowerCase().includes(q);
    });

    if (!sortByBpm) return base;
    return [...base].sort((a, b) => a.bpm - b.bpm);
  }, [tracks, tab, query, sortByBpm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">내 악보함</h1>
          <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
            오프라인 저장 {tracks.filter((t) => t.offline).length}곡 · 총 {tracks.length}곡
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSortByBpm((prev) => !prev)}
          className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
            sortByBpm
              ? 'bg-[#F59E0B] text-[#0B0E14] border-[#F59E0B]'
              : 'bg-[#151922] text-slate-300 border-[#232936] hover:border-[#334155]'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          {sortByBpm ? 'BPM 오름차순' : '최신순 정렬'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-7 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="곡명, 아티스트, BPM 검색..."
            className="w-full min-h-[46px] pl-10 pr-4 text-sm bg-[#151922] border border-[#232936] rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-[#F59E0B]"
          />
        </div>

        <div className="md:col-span-5 grid grid-cols-2 gap-1.5 p-1 bg-[#151922] border border-[#232936] rounded-xl">
          <button
            type="button"
            onClick={() => setTab('all')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              tab === 'all' ? 'bg-[#F59E0B] text-[#0B0E14]' : 'text-slate-400 hover:text-white'
            }`}
          >
            모든 악보 ({tracks.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('setlist')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              tab === 'setlist' ? 'bg-[#F59E0B] text-[#0B0E14]' : 'text-slate-400 hover:text-white'
            }`}
          >
            합주 세트 리스트 ({setlistCount})
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#151922] border border-[#232936] rounded-2xl p-12 text-center space-y-3">
          <p className="text-base font-bold text-white">조건에 맞는 악보가 없습니다.</p>
          <p className="text-sm text-slate-400">검색어를 비우거나 새 유튜브 악보를 생성해 보세요.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((track, index) => {
            const pct = Math.min(100, Math.round((track.bestBpm / Math.max(1, track.bpm)) * 100));
            const isPrimary = index === 0;
            const barColor = pct >= 85 ? 'bg-[#10B981]' : 'bg-[#F59E0B]';

            return (
              <article
                key={track.id}
                className="bg-[#151922] border border-[#232936] rounded-2xl p-5 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-white truncate">
                        {track.artist} — {track.title}
                      </h2>
                      <p className="text-xs text-slate-400 mt-1 tabular-nums">
                        원곡 {track.bpm} BPM · 최고 달성 {track.bestBpm} BPM ({pct}%)
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {track.offline && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#34D399]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          오프라인
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="w-full h-1.5 bg-[#232936] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenPlayer(track.id, track.lastMeasure)}
                    className={`flex-1 min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                      isPrimary
                        ? 'bg-[#F59E0B] text-[#0B0E14] hover:bg-[#FBBF24]'
                        : 'bg-[#1E2430] border border-[#2E3646] text-white hover:border-[#F59E0B]'
                    }`}
                  >
                    <Play
                      className={`w-4 h-4 ${
                        isPrimary ? 'fill-[#0B0E14]' : 'fill-[#F59E0B] text-[#F59E0B]'
                      }`}
                    />
                    연습 열기
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleSetlist(track.id)}
                    title={track.inSetlist ? '합주 세트에서 제외' : '합주 세트에 추가'}
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                      track.inSetlist
                        ? 'bg-[#F59E0B]/15 border-[#F59E0B] text-[#F59E0B]'
                        : 'bg-[#1E2430] border-[#2E3646] text-slate-300 hover:text-white'
                    }`}
                  >
                    <ListMusic className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenExport(track.id)}
                    aria-label={`${track.title} 내보내기`}
                    className="w-11 h-11 rounded-xl bg-[#1E2430] border border-[#2E3646] flex items-center justify-center text-slate-300 hover:text-white hover:border-[#3B4459] transition-colors cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
